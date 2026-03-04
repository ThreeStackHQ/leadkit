import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { getDb, leads, leadEvents } from "@leadkit/db";
import { validateApiKey } from "@/lib/api-key";
import { scoreLead } from "@/lib/scoring";
import { corsHeaders } from "@/lib/cors";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const apiKey = await validateApiKey(req);
  if (!apiKey) {
    return NextResponse.json(
      { status: "fail", message: "Invalid or missing API key" },
      { status: 401 }
    );
  }

  const db = getDb();
  const [lead] = await db
    .select()
    .from(leads)
    .where(
      and(eq(leads.id, params.id), eq(leads.workspaceId, apiKey.workspaceId))
    )
    .limit(1);

  if (!lead) {
    return NextResponse.json(
      { status: "fail", message: "Lead not found" },
      { status: 404 }
    );
  }

  const events = await db
    .select()
    .from(leadEvents)
    .where(eq(leadEvents.leadId, lead.id))
    .orderBy(desc(leadEvents.createdAt))
    .limit(20);

  return NextResponse.json({
    status: "success",
    data: {
      ...lead,
      events,
    },
  });
}

const patchSchema = z.object({
  name: z.string().max(255).optional(),
  email: z.string().email().max(255).optional(),
  company: z.string().max(255).optional(),
  title: z.string().max(255).optional(),
  phone: z.string().max(50).optional(),
  country: z.string().max(100).optional(),
  properties: z.record(z.unknown()).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const apiKey = await validateApiKey(req);
  if (!apiKey) {
    return NextResponse.json(
      { status: "fail", message: "Invalid or missing API key" },
      { status: 401 }
    );
  }

  const body: unknown = await req.json();
  const parsed = patchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(leads)
    .where(
      and(eq(leads.id, params.id), eq(leads.workspaceId, apiKey.workspaceId))
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { status: "fail", message: "Lead not found" },
      { status: 404 }
    );
  }

  const { properties, ...fields } = parsed.data;

  const mergedProps = properties
    ? { ...(existing.customProps ?? {}), ...properties }
    : undefined;

  await db
    .update(leads)
    .set({
      ...fields,
      ...(mergedProps ? { customProps: mergedProps } : {}),
      updatedAt: new Date(),
    })
    .where(eq(leads.id, params.id));

  // Re-score
  const scoreResult = await scoreLead(params.id, apiKey.workspaceId);

  return NextResponse.json({
    status: "success",
    data: {
      id: params.id,
      score: scoreResult.score,
      tier: scoreResult.tier,
    },
  });
}
