import { mockLeads, type Tier } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { ArrowLeft, Building2, CreditCard, Mail } from "lucide-react";
import Link from "next/link";

function tierColor(tier: Tier): string {
  switch (tier) {
    case "hot":
      return "text-red-400 bg-red-500/10 border-red-500/20";
    case "warm":
      return "text-orange-400 bg-orange-500/10 border-orange-500/20";
    case "cold":
      return "text-blue-400 bg-blue-500/10 border-blue-500/20";
  }
}

function gaugeStrokeColor(tier: Tier): string {
  switch (tier) {
    case "hot":
      return "stroke-red-500";
    case "warm":
      return "stroke-orange-500";
    case "cold":
      return "stroke-blue-500";
  }
}

function ScoreGauge({ score, tier }: { score: number; tier: Tier }): React.ReactElement {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          className="stroke-slate-800"
          strokeWidth="12"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          className={gaugeStrokeColor(tier)}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          transform="rotate(-90 80 80)"
        />
        <text
          x="80"
          y="80"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white text-3xl font-bold"
          fontSize="32"
        >
          {score}
        </text>
      </svg>
    </div>
  );
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactElement> {
  const { id } = await params;
  const lead = mockLeads.find((l) => l.id === id);

  if (!lead) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/leads"
          className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Leads
        </Link>
        <p className="text-slate-400">Lead not found for id: {id}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/leads"
        className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Leads
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Score gauge */}
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6 text-center">
          <ScoreGauge score={lead.score} tier={lead.tier} />
          <span
            className={cn(
              "mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-medium capitalize",
              tierColor(lead.tier)
            )}
          >
            {lead.tier}
          </span>
        </div>

        {/* Metadata cards */}
        <div className="space-y-4 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Mail className="h-4 w-4" />
                <span className="text-xs">Email</span>
              </div>
              <p className="mt-1 text-sm font-medium text-white">{lead.email}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <Building2 className="h-4 w-4" />
                <span className="text-xs">Company</span>
              </div>
              <p className="mt-1 text-sm font-medium text-white">{lead.company}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-2 text-slate-400">
                <CreditCard className="h-4 w-4" />
                <span className="text-xs">Plan</span>
              </div>
              <p className="mt-1 text-sm font-medium capitalize text-white">{lead.plan}</p>
            </div>
          </div>

          {/* Event timeline */}
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
            <h3 className="mb-4 text-sm font-medium text-white">Event Timeline</h3>
            <div className="space-y-3">
              {lead.events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between border-b border-slate-800/50 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                    <div>
                      <p className="text-sm text-white">{event.type.replace(/_/g, " ")}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(event.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      event.scoreDelta > 0 ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {event.scoreDelta > 0 ? "+" : ""}
                    {event.scoreDelta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
