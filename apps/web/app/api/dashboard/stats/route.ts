import { NextResponse } from "next/server";
import { eq, and, gte, count, sql } from "drizzle-orm";
import { getDb, leads, leadEvents } from "@leadkit/db";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 }
    );
  }

  const db = getDb();
  const workspaceId = session.user.workspaceId;

  // Total leads
  const [totalLeads] = await db
    .select({ total: count() })
    .from(leads)
    .where(eq(leads.workspaceId, workspaceId));

  // Hot leads
  const [hotLeads] = await db
    .select({ total: count() })
    .from(leads)
    .where(
      and(eq(leads.workspaceId, workspaceId), eq(leads.tier, "hot"))
    );

  // This month's events
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [monthEvents] = await db
    .select({ total: count() })
    .from(leadEvents)
    .where(
      and(
        eq(leadEvents.workspaceId, workspaceId),
        gte(leadEvents.createdAt, startOfMonth)
      )
    );

  // Score distribution
  const distribution = await db
    .select({
      tier: leads.tier,
      total: count(),
    })
    .from(leads)
    .where(eq(leads.workspaceId, workspaceId))
    .groupBy(leads.tier);

  return NextResponse.json({
    status: "success",
    data: {
      totalLeads: totalLeads?.total ?? 0,
      hotLeads: hotLeads?.total ?? 0,
      monthlyEvents: monthEvents?.total ?? 0,
      scoreDistribution: Object.fromEntries(
        distribution.map((d) => [d.tier, d.total])
      ),
    },
  });
}
