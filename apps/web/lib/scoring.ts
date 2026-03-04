import { eq, and, count } from "drizzle-orm";
import { getDb, leads, leadEvents, scoringRules } from "@leadkit/db";

interface ScoreResult {
  score: number;
  tier: string;
}

function computeTier(score: number): string {
  if (score >= 80) return "hot";
  if (score >= 50) return "warm";
  return "cold";
}

export async function scoreLead(
  leadId: string,
  workspaceId: string
): Promise<ScoreResult> {
  const db = getDb();

  // Get the lead
  const [lead] = await db
    .select()
    .from(leads)
    .where(and(eq(leads.id, leadId), eq(leads.workspaceId, workspaceId)))
    .limit(1);

  if (!lead) return { score: 0, tier: "cold" };

  // Get workspace scoring rules
  const rules = await db
    .select()
    .from(scoringRules)
    .where(
      and(
        eq(scoringRules.workspaceId, workspaceId),
        eq(scoringRules.enabled, true)
      )
    );

  // Get event count
  const [eventResult] = await db
    .select({ total: count() })
    .from(leadEvents)
    .where(eq(leadEvents.leadId, leadId));

  const eventCount = eventResult?.total ?? 0;

  // Get distinct event types
  const events = await db
    .select({ event: leadEvents.event })
    .from(leadEvents)
    .where(eq(leadEvents.leadId, leadId));

  const eventTypes = new Set(events.map((e) => e.event));

  // Base score: profile completeness
  let score = 0;
  if (lead.email) score += 10;
  if (lead.name) score += 5;
  if (lead.company) score += 10;
  if (lead.title) score += 5;
  if (lead.phone) score += 5;
  if (lead.country) score += 5;

  // Activity score
  score += Math.min(eventCount * 2, 30);

  // Apply custom rules
  for (const rule of rules) {
    const config = rule.conditionConfig as Record<string, unknown>;

    switch (rule.conditionType) {
      case "has_property": {
        const prop = config.property as string;
        if (prop && lead.customProps && prop in lead.customProps) {
          score += rule.scoreModifier;
        }
        break;
      }
      case "event_count_above": {
        const threshold = config.threshold as number;
        if (typeof threshold === "number" && eventCount > threshold) {
          score += rule.scoreModifier;
        }
        break;
      }
      case "has_event": {
        const eventName = config.event as string;
        if (eventName && eventTypes.has(eventName)) {
          score += rule.scoreModifier;
        }
        break;
      }
      case "property_equals": {
        const prop = config.property as string;
        const value = config.value;
        if (prop) {
          const leadValue =
            lead[prop as keyof typeof lead] ??
            (lead.customProps ? lead.customProps[prop] : undefined);
          if (leadValue === value) {
            score += rule.scoreModifier;
          }
        }
        break;
      }
    }
  }

  // Clamp to 0-100
  score = Math.max(0, Math.min(100, score));
  const tier = computeTier(score);
  const previousTier = lead.tier;

  // Update lead
  await db
    .update(leads)
    .set({ score, tier, updatedAt: new Date() })
    .where(eq(leads.id, leadId));

  // Fire alerts asynchronously
  if (previousTier !== tier || score !== lead.score) {
    fireAlerts(workspaceId, leadId, score, tier, previousTier).catch(() => {});
  }

  return { score, tier };
}

async function fireAlerts(
  workspaceId: string,
  leadId: string,
  score: number,
  tier: string,
  previousTier: string
): Promise<void> {
  const { checkAndFireAlerts } = await import("./alerts");
  await checkAndFireAlerts(workspaceId, leadId, score, tier, previousTier);
}
