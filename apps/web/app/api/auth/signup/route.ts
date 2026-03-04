import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import {
  getDb,
  users,
  workspaces,
  workspaceMembers,
  workspaceApiKeys,
} from "@leadkit/db";
import { checkRateLimit } from "@/lib/rate-limit";

const signupSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(255).optional(),
});

export async function POST(req: Request) {
  // Rate limit: 5 signups per minute per IP
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(`signup:${ip}`, {
    windowMs: 60_000,
    maxRequests: 5,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { status: "fail", message: "Too many requests" },
      {
        status: 429,
        headers: {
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
      { status: 400 }
    );
  }

  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation failed", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { email, password, name } = parsed.data;
  const db = getDb();

  // Check existing user
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  if (existing) {
    return NextResponse.json(
      { status: "fail", message: "Email already registered" },
      { status: 409 }
    );
  }

  // Create user
  const passwordHash = await bcrypt.hash(password, 12);
  const userId = crypto.randomUUID();

  await db.insert(users).values({
    id: userId,
    email: email.toLowerCase(),
    name: name ?? null,
    passwordHash,
  });

  // Create workspace
  const domain = email.split("@")[1] ?? "workspace";
  const workspaceName =
    domain.split(".")[0].charAt(0).toUpperCase() +
    domain.split(".")[0].slice(1);

  const workspaceId = crypto.randomUUID();
  await db.insert(workspaces).values({
    id: workspaceId,
    name: workspaceName,
    tier: "free",
  });

  await db.insert(workspaceMembers).values({
    workspaceId,
    userId,
    role: "owner",
  });

  // Generate API key
  const rawKey = `lk_live_${crypto.randomBytes(32).toString("hex")}`;
  const prefix = rawKey.substring(0, 16);
  const hash = await bcrypt.hash(rawKey, 12);

  await db.insert(workspaceApiKeys).values({
    workspaceId,
    prefix,
    hash,
    name: "Default",
  });

  return NextResponse.json(
    {
      status: "success",
      data: {
        userId,
        workspaceId,
        apiKey: rawKey,
      },
    },
    { status: 201 }
  );
}
