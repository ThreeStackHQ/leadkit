import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, scoringRules } from "@leadkit/db";
import { auth } from "@/auth";

const updateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).optional(),
  conditionType: z
    .enum(["has_property", "event_count_above", "has_event", "property_equals"])
    .optional(),
  conditionConfig: z.record(z.unknown()).optional(),
  scoreModifier: z.number().int().min(-100).max(100).optional(),
  enabled: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 }
    );
  }

  const body: unknown = await req.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const db = getDb();
  const [updated] = await db
    .update(scoringRules)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(
      and(
        eq(scoringRules.id, params.id),
        eq(scoringRules.workspaceId, session.user.workspaceId)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json(
      { status: "fail", message: "Rule not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ status: "success", data: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 }
    );
  }

  const db = getDb();
  const [deleted] = await db
    .delete(scoringRules)
    .where(
      and(
        eq(scoringRules.id, params.id),
        eq(scoringRules.workspaceId, session.user.workspaceId)
      )
    )
    .returning({ id: scoringRules.id });

  if (!deleted) {
    return NextResponse.json(
      { status: "fail", message: "Rule not found" },
      { status: 404 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
