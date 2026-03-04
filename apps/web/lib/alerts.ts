import { eq, and } from "drizzle-orm";
import { getDb, alerts, leads } from "@leadkit/db";
import crypto from "crypto";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isAllowedWebhookUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    // Only allow HTTPS URLs for webhook delivery (block internal networks)
    if (parsed.protocol !== "https:") return false;
    // Block internal/private IPs
    const hostname = parsed.hostname;
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("172.") ||
      hostname === "169.254.169.254" ||
      hostname.endsWith(".local") ||
      hostname === "[::1]"
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function checkAndFireAlerts(
  workspaceId: string,
  leadId: string,
  score: number,
  tier: string,
  previousTier: string
): Promise<void> {
  const db = getDb();

  const workspaceAlerts = await db
    .select()
    .from(alerts)
    .where(
      and(eq(alerts.workspaceId, workspaceId), eq(alerts.enabled, true))
    );

  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1);

  if (!lead) return;

  for (const alert of workspaceAlerts) {
    let shouldFire = false;
    const config = alert.triggerConfig as Record<string, unknown>;

    if (alert.triggerType === "score_threshold") {
      const threshold = config.threshold as number;
      const direction = config.direction as string;
      if (direction === "above" && score >= threshold) {
        shouldFire = true;
      } else if (direction === "below" && score <= threshold) {
        shouldFire = true;
      }
    } else if (alert.triggerType === "tier_change") {
      const toTier = config.toTier as string;
      if (previousTier !== tier && tier === toTier) {
        shouldFire = true;
      }
    }

    if (shouldFire) {
      await deliverAlert(alert, lead);
    }
  }
}

async function deliverAlert(
  alert: { deliveryMethod: string; deliveryConfig: Record<string, unknown> | null; triggerType: string },
  lead: { id: string; email: string | null; name: string | null; score: number; tier: string; externalId: string }
): Promise<void> {
  const payload = {
    event: alert.triggerType,
    lead: {
      id: lead.id,
      externalId: lead.externalId,
      email: lead.email,
      name: lead.name,
      score: lead.score,
      tier: lead.tier,
    },
    firedAt: new Date().toISOString(),
  };

  const deliveryConfig = alert.deliveryConfig as Record<string, unknown> | null;

  if (alert.deliveryMethod === "webhook" && deliveryConfig?.url) {
    const webhookUrl = deliveryConfig.url as string;
    if (!isAllowedWebhookUrl(webhookUrl)) return;
    await deliverWebhook(
      webhookUrl,
      payload,
      (deliveryConfig.secret as string) ?? ""
    );
  } else if (alert.deliveryMethod === "email" && deliveryConfig?.email) {
    await deliverEmail(
      deliveryConfig.email as string,
      payload
    );
  }
}

async function deliverWebhook(
  url: string,
  payload: Record<string, unknown>,
  secret: string,
  attempt = 1
): Promise<void> {
  const body = JSON.stringify(payload);
  const signature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-LeadKit-Signature": signature,
      },
      body,
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok && attempt < 3) {
      const delays = [5000, 15000, 60000];
      await new Promise((r) => setTimeout(r, delays[attempt - 1]));
      return deliverWebhook(url, payload, secret, attempt + 1);
    }
  } catch {
    if (attempt < 3) {
      const delays = [5000, 15000, 60000];
      await new Promise((r) => setTimeout(r, delays[attempt - 1]));
      return deliverWebhook(url, payload, secret, attempt + 1);
    }
  }
}

async function deliverEmail(
  email: string,
  payload: Record<string, unknown>
): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) return;

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(resendKey);

    const leadData = payload.lead as Record<string, unknown>;

    const safeEvent = escapeHtml(String(payload.event ?? ""));
    const safeLead = escapeHtml(String(leadData.name ?? leadData.email ?? leadData.externalId ?? ""));
    const safeScore = escapeHtml(String(leadData.score ?? 0));
    const safeTier = escapeHtml(String(leadData.tier ?? ""));
    const safeTime = escapeHtml(String(payload.firedAt ?? ""));

    await resend.emails.send({
      from: "LeadKit <notifications@leadkit.dev>",
      to: email,
      subject: `LeadKit Alert: ${safeEvent}`,
      html: `
        <h2>LeadKit Alert</h2>
        <p><strong>Event:</strong> ${safeEvent}</p>
        <p><strong>Lead:</strong> ${safeLead}</p>
        <p><strong>Score:</strong> ${safeScore}</p>
        <p><strong>Tier:</strong> ${safeTier}</p>
        <p><strong>Time:</strong> ${safeTime}</p>
      `,
    });
  } catch {
    // Email delivery failure is non-critical
  }
}
