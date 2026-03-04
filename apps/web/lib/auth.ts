import { auth } from "@/auth";
import { eq } from "drizzle-orm";
import { getDb, workspaces } from "@leadkit/db";

export async function getServerSession() {
  return auth();
}

export async function getCurrentWorkspace() {
  const session = await auth();
  if (!session?.user?.workspaceId) return null;

  const db = getDb();
  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, session.user.workspaceId))
    .limit(1);

  return workspace ?? null;
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    throw new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return session;
}
