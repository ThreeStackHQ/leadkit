import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, alerts } from "@leadkit/db";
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
  const result = await db
    .select()
    .from(alerts)
    .where(eq(alerts.workspaceId, session.user.workspaceId));

  return NextResponse.json({ status: "success", data: result });
}

const createSchema = z.object({
  name: z.string().min(1).max(255),
  enabled: z.boolean().default(true),
  triggerType: z.enum(["score_threshold", "tier_change"]),
  triggerConfig: z.record(z.unknown()),
  deliveryMethod: z.enum(["webhook", "email"]),
  deliveryConfig: z.record(z.unknown()),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 }
    );
  }

  const body: unknown = await req.json();
  const parsed = createSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const db = getDb();
  const [alert] = await db
    .insert(alerts)
    .values({
      workspaceId: session.user.workspaceId,
      ...parsed.data,
    })
    .returning();

  return NextResponse.json(
    { status: "success", data: alert },
    { status: 201 }
  );
}
