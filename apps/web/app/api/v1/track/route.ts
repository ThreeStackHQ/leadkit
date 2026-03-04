import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, leads, leadEvents } from "@leadkit/db";
import { validateApiKey } from "@/lib/api-key";
import { scoreLead } from "@/lib/scoring";
import { checkRateLimit } from "@/lib/rate-limit";
import { corsHeaders } from "@/lib/cors";

const trackSchema = z.object({
  externalId: z.string().min(1).max(255),
  event: z.string().min(1).max(255),
  properties: z.record(z.unknown()).optional(),
  url: z.string().url().max(2048).optional(),
});

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: Request) {
  const apiKey = await validateApiKey(req);
  if (!apiKey) {
    return NextResponse.json(
      { status: "fail", message: "Invalid or missing API key" },
      { status: 401, headers: corsHeaders }
    );
  }

  // Rate limit: 120 requests per minute per workspace
  const rl = checkRateLimit(`track:${apiKey.workspaceId}`, {
    windowMs: 60_000,
    maxRequests: 120,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { status: "fail", message: "Rate limit exceeded" },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { status: "fail", message: "Invalid JSON body" },
      { status: 400, headers: corsHeaders }
    );
  }

  const parsed = trackSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422, headers: corsHeaders }
    );
  }

  const { externalId, event, properties, url } = parsed.data;
  const db = getDb();

  // Find or create lead
  let [lead] = await db
    .select()
    .from(leads)
    .where(
      and(
        eq(leads.workspaceId, apiKey.workspaceId),
        eq(leads.externalId, externalId)
      )
    )
    .limit(1);

  if (!lead) {
    const leadId = crypto.randomUUID();
    const [newLead] = await db
      .insert(leads)
      .values({
        id: leadId,
        workspaceId: apiKey.workspaceId,
        externalId,
      })
      .returning();
    lead = newLead;
  } else {
    // Update lastSeenAt
    await db
      .update(leads)
      .set({ lastSeenAt: new Date(), updatedAt: new Date() })
      .where(eq(leads.id, lead.id));
  }

  // Insert event
  const eventId = crypto.randomUUID();
  await db.insert(leadEvents).values({
    id: eventId,
    leadId: lead.id,
    workspaceId: apiKey.workspaceId,
    event,
    properties: properties ?? null,
    url: url ?? null,
  });

  // Score async
  scoreLead(lead.id, apiKey.workspaceId).catch(() => {});

  return NextResponse.json(
    {
      status: "success",
      data: {
        eventId,
        leadId: lead.id,
      },
    },
    { headers: corsHeaders }
  );
}
