import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb, users, workspaceMembers, workspaceApiKeys, workspaces } from "@leadkit/db";
import crypto from "crypto";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      workspaceId: string;
      tier: string;
    };
  }
  interface User {
    workspaceId?: string;
    tier?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
    workspaceId: string;
    tier: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!email || !password) return null;

        const db = getDb();
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, email.toLowerCase()))
          .limit(1);

        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        // Find workspace membership
        const [membership] = await db
          .select({
            workspaceId: workspaceMembers.workspaceId,
            tier: workspaces.tier,
          })
          .from(workspaceMembers)
          .innerJoin(workspaces, eq(workspaces.id, workspaceMembers.workspaceId))
          .where(eq(workspaceMembers.userId, user.id))
          .limit(1);

        if (!membership) {
          // Auto-create workspace on first sign in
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
            userId: user.id,
            role: "owner",
          });

          // Auto-generate API key
          const rawKey = `lk_live_${crypto.randomBytes(32).toString("hex")}`;
          const prefix = rawKey.substring(0, 16);
          const hash = await bcrypt.hash(rawKey, 12);

          await db.insert(workspaceApiKeys).values({
            workspaceId,
            prefix,
            hash,
            name: "Default",
          });

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            workspaceId,
            tier: "free",
          };
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          workspaceId: membership.workspaceId,
          tier: membership.tier,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id as string;
        token.workspaceId = user.workspaceId ?? "";
        token.tier = user.tier ?? "free";
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.userId;
      session.user.workspaceId = token.workspaceId;
      session.user.tier = token.tier;
      return session;
    },
  },
});
