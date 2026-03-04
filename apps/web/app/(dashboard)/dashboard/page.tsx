"use client";

import { useState } from "react";
import Link from "next/link";
import { mockLeads, type Lead, type Tier } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Search, TrendingUp, Zap, Target, Users } from "lucide-react";

function tierColor(tier: Tier): string {
  switch (tier) {
    case "hot":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    case "warm":
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    case "cold":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  }
}

function scoreColor(score: number): string {
  if (score >= 80) return "bg-red-500";
  if (score >= 50) return "bg-orange-500";
  return "bg-blue-500";
}

const kpis = [
  { label: "New Leads Today", value: "47", icon: Users, change: "+12%" },
  { label: "Enrichment Rate", value: "73%", icon: Zap, change: "+5%" },
  { label: "Conversion Rate", value: "12.4%", icon: Target, change: "+2.1%" },
];

export default function DashboardPage(): React.ReactElement {
  const [search, setSearch] = useState("");

  const filtered = mockLeads.filter((lead) =>
    lead.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-400">Your lead scoring overview</p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-lg border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{kpi.label}</p>
                <Icon className="h-4 w-4 text-slate-500" />
              </div>
              <p className="mt-2 text-3xl font-bold text-white">{kpi.value}</p>
              <p className="mt-1 flex items-center text-xs text-emerald-400">
                <TrendingUp className="mr-1 h-3 w-3" />
                {kpi.change} from last week
              </p>
            </div>
          );
        })}
      </div>

      {/* Lead table */}
      <div className="rounded-lg border border-slate-800 bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-800 p-4">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Tier</th>
                <th className="px-4 py-3 font-medium">Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LeadRow({ lead }: { lead: Lead }): React.ReactElement {
  return (
    <tr className="border-b border-slate-800/50 transition-colors hover:bg-slate-800/30">
      <td className="px-4 py-3">
        <Link
          href={`/dashboard/leads/${lead.id}`}
          className="text-white hover:text-indigo-400"
        >
          {lead.email}
        </Link>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex h-6 w-10 items-center justify-center rounded-full text-xs font-bold text-white",
            scoreColor(lead.score)
          )}
        >
          {lead.score}
        </span>
      </td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
            tierColor(lead.tier)
          )}
        >
          {lead.tier}
        </span>
      </td>
      <td className="px-4 py-3 text-slate-400">{lead.lastActivity}</td>
    </tr>
  );
}
