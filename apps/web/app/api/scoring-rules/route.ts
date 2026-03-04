import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, scoringRules } from "@leadkit/db";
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
  const rules = await db
    .select()
    .from(scoringRules)
    .where(eq(scoringRules.workspaceId, session.user.workspaceId));

  return NextResponse.json({ status: "success", data: rules });
}

const createSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  conditionType: z.enum([
    "has_property",
    "event_count_above",
    "has_event",
    "property_equals",
  ]),
  conditionConfig: z.record(z.unknown()),
  scoreModifier: z.number().int().min(-100).max(100),
  enabled: z.boolean().default(true),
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
  const [rule] = await db
    .insert(scoringRules)
    .values({
      workspaceId: session.user.workspaceId,
      ...parsed.data,
    })
    .returning();

  return NextResponse.json({ status: "success", data: rule }, { status: 201 });
}
