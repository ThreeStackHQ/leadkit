import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb, workspaceApiKeys } from "@leadkit/db";

interface ApiKeyResult {
  workspaceId: string;
}

export async function validateApiKey(
  req: Request
): Promise<ApiKeyResult | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);
  if (!token.startsWith("lk_live_")) return null;

  const prefix = token.substring(0, 16);

  const db = getDb();
  const keys = await db
    .select()
    .from(workspaceApiKeys)
    .where(eq(workspaceApiKeys.prefix, prefix));

  for (const key of keys) {
    const valid = await bcrypt.compare(token, key.hash);
    if (valid) {
      // Update lastUsedAt (fire-and-forget)
      db.update(workspaceApiKeys)
        .set({ lastUsedAt: new Date() })
        .where(eq(workspaceApiKeys.id, key.id))
        .then(() => {})
        .catch(() => {});

      return { workspaceId: key.workspaceId };
    }
  }

  return null;
}
