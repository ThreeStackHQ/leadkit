export type Tier = "hot" | "warm" | "cold";

export interface Lead {
  id: string;
  email: string;
  score: number;
  tier: Tier;
  lastActivity: string;
  company: string;
  plan: string;
  events: LeadEvent[];
}

export interface LeadEvent {
  id: string;
  type: string;
  timestamp: string;
  scoreDelta: number;
}

export interface Alert {
  id: string;
  leadEmail: string;
  message: string;
  channel: "slack" | "email";
  timestamp: string;
  timeAgo: string;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created: string;
  lastUsed: string;
}

function getTier(score: number): Tier {
  if (score >= 80) return "hot";
  if (score >= 50) return "warm";
  return "cold";
}

export const mockLeads: Lead[] = [
  {
    id: "lead_1",
    email: "alice@acmecorp.io",
    score: 92,
    tier: getTier(92),
    lastActivity: "2 min ago",
    company: "Acme Corp",
    plan: "free",
    events: [
      { id: "e1", type: "upgrade_click", timestamp: "2024-01-15T10:30:00Z", scoreDelta: 15 },
      { id: "e2", type: "page_view", timestamp: "2024-01-15T10:25:00Z", scoreDelta: 2 },
      { id: "e3", type: "signup", timestamp: "2024-01-14T08:00:00Z", scoreDelta: 20 },
      { id: "e4", type: "page_view", timestamp: "2024-01-14T07:45:00Z", scoreDelta: 5 },
    ],
  },
  {
    id: "lead_2",
    email: "bob@startupxyz.com",
    score: 85,
    tier: getTier(85),
    lastActivity: "15 min ago",
    company: "StartupXYZ",
    plan: "indie",
    events: [
      { id: "e5", type: "upgrade_click", timestamp: "2024-01-15T09:00:00Z", scoreDelta: 12 },
      { id: "e6", type: "page_view", timestamp: "2024-01-15T08:50:00Z", scoreDelta: 3 },
      { id: "e7", type: "signup", timestamp: "2024-01-13T14:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_3",
    email: "carol@devtools.io",
    score: 78,
    tier: getTier(78),
    lastActivity: "1 hour ago",
    company: "DevTools Inc",
    plan: "free",
    events: [
      { id: "e8", type: "page_view", timestamp: "2024-01-15T08:00:00Z", scoreDelta: 5 },
      { id: "e9", type: "feature_use", timestamp: "2024-01-14T16:00:00Z", scoreDelta: 8 },
      { id: "e10", type: "signup", timestamp: "2024-01-12T10:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_4",
    email: "dave@bigco.com",
    score: 65,
    tier: getTier(65),
    lastActivity: "3 hours ago",
    company: "BigCo",
    plan: "free",
    events: [
      { id: "e11", type: "page_view", timestamp: "2024-01-15T06:00:00Z", scoreDelta: 3 },
      { id: "e12", type: "signup", timestamp: "2024-01-11T12:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_5",
    email: "eve@saasify.co",
    score: 55,
    tier: getTier(55),
    lastActivity: "5 hours ago",
    company: "Saasify",
    plan: "indie",
    events: [
      { id: "e13", type: "page_view", timestamp: "2024-01-15T04:00:00Z", scoreDelta: 2 },
      { id: "e14", type: "feature_use", timestamp: "2024-01-14T12:00:00Z", scoreDelta: 5 },
      { id: "e15", type: "signup", timestamp: "2024-01-10T09:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_6",
    email: "frank@nocode.app",
    score: 42,
    tier: getTier(42),
    lastActivity: "8 hours ago",
    company: "NoCode App",
    plan: "free",
    events: [
      { id: "e16", type: "page_view", timestamp: "2024-01-14T22:00:00Z", scoreDelta: 2 },
      { id: "e17", type: "signup", timestamp: "2024-01-09T14:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_7",
    email: "grace@indie.dev",
    score: 88,
    tier: getTier(88),
    lastActivity: "30 min ago",
    company: "Indie Dev Studio",
    plan: "pro",
    events: [
      { id: "e18", type: "upgrade_click", timestamp: "2024-01-15T09:30:00Z", scoreDelta: 10 },
      { id: "e19", type: "feature_use", timestamp: "2024-01-15T09:15:00Z", scoreDelta: 8 },
      { id: "e20", type: "page_view", timestamp: "2024-01-15T09:00:00Z", scoreDelta: 3 },
      { id: "e21", type: "signup", timestamp: "2024-01-13T11:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_8",
    email: "henry@freelance.io",
    score: 31,
    tier: getTier(31),
    lastActivity: "1 day ago",
    company: "Freelance.io",
    plan: "free",
    events: [
      { id: "e22", type: "page_view", timestamp: "2024-01-14T10:00:00Z", scoreDelta: 2 },
      { id: "e23", type: "signup", timestamp: "2024-01-08T16:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_9",
    email: "iris@cloudnative.dev",
    score: 71,
    tier: getTier(71),
    lastActivity: "2 hours ago",
    company: "CloudNative",
    plan: "indie",
    events: [
      { id: "e24", type: "feature_use", timestamp: "2024-01-15T07:00:00Z", scoreDelta: 6 },
      { id: "e25", type: "page_view", timestamp: "2024-01-15T06:30:00Z", scoreDelta: 3 },
      { id: "e26", type: "signup", timestamp: "2024-01-11T08:00:00Z", scoreDelta: 20 },
    ],
  },
  {
    id: "lead_10",
    email: "jack@buildinpublic.com",
    score: 22,
    tier: getTier(22),
    lastActivity: "3 days ago",
    company: "Build In Public",
    plan: "free",
    events: [
      { id: "e27", type: "page_view", timestamp: "2024-01-12T15:00:00Z", scoreDelta: 2 },
      { id: "e28", type: "signup", timestamp: "2024-01-07T10:00:00Z", scoreDelta: 20 },
    ],
  },
];

export const mockAlerts: Alert[] = [
  { id: "a1", leadEmail: "alice@acmecorp.io", message: "Score went Hot (92)", channel: "slack", timestamp: "2024-01-15T10:30:00Z", timeAgo: "2 min ago" },
  { id: "a2", leadEmail: "bob@startupxyz.com", message: "Score crossed threshold (85)", channel: "email", timestamp: "2024-01-15T09:15:00Z", timeAgo: "1 hour ago" },
  { id: "a3", leadEmail: "grace@indie.dev", message: "Score went Hot (88)", channel: "slack", timestamp: "2024-01-15T09:30:00Z", timeAgo: "45 min ago" },
  { id: "a4", leadEmail: "carol@devtools.io", message: "Score approaching Hot (78)", channel: "email", timestamp: "2024-01-15T08:00:00Z", timeAgo: "2 hours ago" },
  { id: "a5", leadEmail: "iris@cloudnative.dev", message: "Score crossed threshold (71)", channel: "slack", timestamp: "2024-01-15T07:00:00Z", timeAgo: "3 hours ago" },
  { id: "a6", leadEmail: "alice@acmecorp.io", message: "Upgrade click detected", channel: "slack", timestamp: "2024-01-14T16:00:00Z", timeAgo: "18 hours ago" },
  { id: "a7", leadEmail: "dave@bigco.com", message: "Score crossed threshold (65)", channel: "email", timestamp: "2024-01-14T12:00:00Z", timeAgo: "22 hours ago" },
  { id: "a8", leadEmail: "eve@saasify.co", message: "Score crossed threshold (55)", channel: "email", timestamp: "2024-01-14T08:00:00Z", timeAgo: "1 day ago" },
];

export const mockApiKeys: ApiKey[] = [
  { id: "k1", name: "Production", prefix: "lk_live_a3f8", created: "2024-01-01", lastUsed: "2024-01-15" },
  { id: "k2", name: "Staging", prefix: "lk_live_9b2c", created: "2024-01-05", lastUsed: "2024-01-14" },
  { id: "k3", name: "Development", prefix: "lk_live_7e1d", created: "2024-01-10", lastUsed: "2024-01-13" },
];
