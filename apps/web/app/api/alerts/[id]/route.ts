import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, alerts } from "@leadkit/db";
import { auth } from "@/auth";

const updateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  enabled: z.boolean().optional(),
  triggerType: z.enum(["score_threshold", "tier_change"]).optional(),
  triggerConfig: z.record(z.unknown()).optional(),
  deliveryMethod: z.enum(["webhook", "email"]).optional(),
  deliveryConfig: z.record(z.unknown()).optional(),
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
    .update(alerts)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(
      and(
        eq(alerts.id, params.id),
        eq(alerts.workspaceId, session.user.workspaceId)
      )
    )
    .returning();

  if (!updated) {
    return NextResponse.json(
      { status: "fail", message: "Alert not found" },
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
    .delete(alerts)
    .where(
      and(
        eq(alerts.id, params.id),
        eq(alerts.workspaceId, session.user.workspaceId)
      )
    )
    .returning({ id: alerts.id });

  if (!deleted) {
    return NextResponse.json(
      { status: "fail", message: "Alert not found" },
      { status: 404 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
