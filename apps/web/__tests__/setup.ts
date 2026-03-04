import { vi } from "vitest";

// Mock environment variables
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.AUTH_SECRET = "test-secret-at-least-32-characters-long";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.STRIPE_SECRET_KEY = "sk_test_fake_key";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";
process.env.STRIPE_PRICE_INDIE = "price_indie";
process.env.STRIPE_PRICE_PRO = "price_pro";

// Mock next-auth
vi.mock("@/auth", () => ({
  auth: vi.fn(),
  handlers: { GET: vi.fn(), POST: vi.fn() },
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Mock bcryptjs
vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn(async (str: string) => `hashed_${str}`),
    compare: vi.fn(async (str: string, hash: string) => hash === `hashed_${str}`),
  },
  hash: vi.fn(async (str: string) => `hashed_${str}`),
  compare: vi.fn(async (str: string, hash: string) => hash === `hashed_${str}`),
}));

// Mock resend
vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: vi.fn().mockResolvedValue({ id: "email-1" }) },
  })),
}));
