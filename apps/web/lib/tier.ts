import { eq } from "drizzle-orm";
import { getDb, workspaces } from "@leadkit/db";

interface TierConfig {
  maxLeads: number;
  maxWorkspaces: number;
  customRules: boolean;
  webhooks: boolean;
}

const TIERS: Record<string, TierConfig> = {
  free: {
    maxLeads: 500,
    maxWorkspaces: 1,
    customRules: false,
    webhooks: false,
  },
  pro: {
    maxLeads: 10000,
    maxWorkspaces: 3,
    customRules: true,
    webhooks: true,
  },
  business: {
    maxLeads: Infinity,
    maxWorkspaces: Infinity,
    customRules: true,
    webhooks: true,
  },
};

export function getTierConfig(tier: string): TierConfig {
  return TIERS[tier] ?? TIERS.free;
}

export async function canTrackLeads(workspaceId: string): Promise<boolean> {
  const db = getDb();
  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  if (!workspace) return false;

  const config = getTierConfig(workspace.tier);

  // Reset monthly count if needed
  const now = new Date();
  const resetAt = new Date(workspace.monthlyResetAt);
  if (now.getMonth() !== resetAt.getMonth() || now.getFullYear() !== resetAt.getFullYear()) {
    await db
      .update(workspaces)
      .set({ monthlyLeadCount: 0, monthlyResetAt: now })
      .where(eq(workspaces.id, workspaceId));
    return true;
  }

  return workspace.monthlyLeadCount < config.maxLeads;
}
