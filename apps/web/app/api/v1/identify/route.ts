import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { getDb, leads } from "@leadkit/db";
import { validateApiKey } from "@/lib/api-key";
import { scoreLead } from "@/lib/scoring";

const identifySchema = z.object({
  externalId: z.string().min(1).max(255),
  email: z.string().email().max(255).optional(),
  name: z.string().max(255).optional(),
  company: z.string().max(255).optional(),
  title: z.string().max(255).optional(),
  phone: z.string().max(50).optional(),
  country: z.string().max(100).optional(),
  properties: z.record(z.unknown()).optional(),
});

export async function POST(req: Request) {
  const apiKey = await validateApiKey(req);
  if (!apiKey) {
    return NextResponse.json(
      { status: "fail", message: "Invalid or missing API key" },
      { status: 401 }
    );
  }

  const body: unknown = await req.json();
  const parsed = identifySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { externalId, properties, ...fields } = parsed.data;
  const db = getDb();

  // Check existing lead
  const [existing] = await db
    .select()
    .from(leads)
    .where(
      and(
        eq(leads.workspaceId, apiKey.workspaceId),
        eq(leads.externalId, externalId)
      )
    )
    .limit(1);

  let leadId: string;

  if (existing) {
    // Update existing lead
    const mergedProps = {
      ...(existing.customProps ?? {}),
      ...(properties ?? {}),
    };

    await db
      .update(leads)
      .set({
        ...fields,
        customProps: mergedProps,
        lastSeenAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, existing.id));

    leadId = existing.id;
  } else {
    // Create new lead
    leadId = crypto.randomUUID();
    await db.insert(leads).values({
      id: leadId,
      workspaceId: apiKey.workspaceId,
      externalId,
      ...fields,
      customProps: properties ?? null,
    });
  }

  // Score async
  const scoreResult = await scoreLead(leadId, apiKey.workspaceId);

  return NextResponse.json({
    status: "success",
    data: {
      leadId,
      externalId,
      score: scoreResult.score,
      tier: scoreResult.tier,
    },
  });
}
