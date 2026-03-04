import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, ilike, count, desc, asc, sql } from "drizzle-orm";
import { getDb, leads, leadEvents } from "@leadkit/db";
import { validateApiKey } from "@/lib/api-key";
import { checkRateLimit } from "@/lib/rate-limit";
import { corsHeaders } from "@/lib/cors";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  tier: z.enum(["hot", "warm", "cold"]).optional(),
  search: z.string().max(255).optional(),
  sortBy: z.enum(["score", "lastSeenAt", "createdAt"]).default("score"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export async function GET(req: Request) {
  const apiKey = await validateApiKey(req);
  if (!apiKey) {
    return NextResponse.json(
      { status: "fail", message: "Invalid or missing API key" },
      { status: 401, headers: corsHeaders }
    );
  }

  // Rate limit: 60 requests per minute per workspace
  const rl = checkRateLimit(`leads:${apiKey.workspaceId}`, {
    windowMs: 60_000,
    maxRequests: 60,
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

  const url = new URL(req.url);
  const params = Object.fromEntries(url.searchParams);
  const parsed = querySchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Invalid query parameters", errors: parsed.error.flatten().fieldErrors },
      { status: 422, headers: corsHeaders }
    );
  }

  const { page, limit, tier, search, sortBy, sortOrder } = parsed.data;
  const db = getDb();
  const offset = (page - 1) * limit;

  // Build conditions
  const conditions = [eq(leads.workspaceId, apiKey.workspaceId)];
  if (tier) conditions.push(eq(leads.tier, tier));
  if (search) {
    conditions.push(
      sql`(${leads.email} ILIKE ${`%${search}%`} OR ${leads.name} ILIKE ${`%${search}%`} OR ${leads.company} ILIKE ${`%${search}%`} OR ${leads.externalId} ILIKE ${`%${search}%`})`
    );
  }

  const whereClause = and(...conditions);

  const sortColumn = {
    score: leads.score,
    lastSeenAt: leads.lastSeenAt,
    createdAt: leads.createdAt,
  }[sortBy];
  const orderFn = sortOrder === "asc" ? asc : desc;

  // Get leads with event counts using subquery
  const results = await db
    .select({
      id: leads.id,
      externalId: leads.externalId,
      email: leads.email,
      name: leads.name,
      company: leads.company,
      title: leads.title,
      phone: leads.phone,
      country: leads.country,
      score: leads.score,
      tier: leads.tier,
      customProps: leads.customProps,
      firstSeenAt: leads.firstSeenAt,
      lastSeenAt: leads.lastSeenAt,
      createdAt: leads.createdAt,
    })
    .from(leads)
    .where(whereClause)
    .orderBy(orderFn(sortColumn))
    .limit(limit)
    .offset(offset);

  // Get total count
  const [totalResult] = await db
    .select({ total: count() })
    .from(leads)
    .where(whereClause);

  // Get event counts for these leads
  const leadIds = results.map((l) => l.id);
  let eventCounts: Record<string, number> = {};
  if (leadIds.length > 0) {
    const counts = await db
      .select({
        leadId: leadEvents.leadId,
        total: count(),
      })
      .from(leadEvents)
      .where(sql`${leadEvents.leadId} IN ${leadIds}`)
      .groupBy(leadEvents.leadId);

    eventCounts = Object.fromEntries(
      counts.map((c) => [c.leadId, c.total])
    );
  }

  const data = results.map((lead) => ({
    ...lead,
    eventCount: eventCounts[lead.id] ?? 0,
  }));

  return NextResponse.json(
    {
      status: "success",
      data,
      meta: {
        page,
        limit,
        total: totalResult?.total ?? 0,
        totalPages: Math.ceil((totalResult?.total ?? 0) / limit),
      },
    },
    { headers: corsHeaders }
  );
}
