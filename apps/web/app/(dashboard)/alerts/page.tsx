"use client";

import { useState } from "react";
import { mockAlerts, type Alert } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { MessageSquare, Mail, Bell } from "lucide-react";

type FilterTab = "all" | "slack" | "email";

function ChannelIcon({ channel }: { channel: Alert["channel"] }): React.ReactElement {
  if (channel === "slack") {
    return <MessageSquare className="h-4 w-4 text-purple-400" />;
  }
  return <Mail className="h-4 w-4 text-blue-400" />;
}

export default function AlertsPage(): React.ReactElement {
  const [filter, setFilter] = useState<FilterTab>("all");

  const filtered = mockAlerts.filter((alert) => {
    if (filter === "all") return true;
    return alert.channel === filter;
  });

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "slack", label: "Slack" },
    { key: "email", label: "Email" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Alerts</h1>
        <p className="text-sm text-slate-400">Recent lead score alerts</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
              filter === tab.key
                ? "bg-indigo-500 text-white"
                : "text-slate-400 hover:text-white"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert cards */}
      <div className="space-y-3">
        {filtered.map((alert) => (
          <div
            key={alert.id}
            className="flex items-start gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800">
              <ChannelIcon channel={alert.channel} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{alert.leadEmail}</p>
              <p className="mt-0.5 text-sm text-slate-400">{alert.message}</p>
              <div className="mt-2 flex items-center gap-2">
                <Bell className="h-3 w-3 text-slate-500" />
                <span className="text-xs text-slate-500">{alert.timeAgo}</span>
                <span className="text-xs capitalize text-slate-600">
                  via {alert.channel}
                </span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No alerts found.</p>
        )}
      </div>
    </div>
  );
}
