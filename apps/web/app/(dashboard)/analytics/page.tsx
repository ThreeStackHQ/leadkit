"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

const distributionData = [
  { name: "Cold (0-49)", leads: 234, fill: "#3b82f6" },
  { name: "Warm (50-79)", leads: 89, fill: "#f97316" },
  { name: "Hot (80-100)", leads: 34, fill: "#ef4444" },
  { name: "On Fire (90+)", leads: 12, fill: "#dc2626" },
];

const topEvents = [
  { name: "page_view", count: 1240, avgImpact: "+3" },
  { name: "signup", count: 357, avgImpact: "+20" },
  { name: "feature_use", count: 289, avgImpact: "+7" },
  { name: "upgrade_click", count: 134, avgImpact: "+12" },
  { name: "invite_sent", count: 67, avgImpact: "+15" },
];

const trendData = [
  { day: "Mon", leads: 3 },
  { day: "Tue", leads: 5 },
  { day: "Wed", leads: 2 },
  { day: "Thu", leads: 7 },
  { day: "Fri", leads: 4 },
  { day: "Sat", leads: 8 },
  { day: "Sun", leads: 6 },
];

export default function AnalyticsPage(): React.ReactElement {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-400">Lead scoring insights</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Score Distribution */}
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 text-sm font-medium text-white">Score Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="leads" radius={[4, 4, 0, 0]}>
                  {distributionData.map((entry) => (
                    <rect key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads Going Hot This Week */}
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 text-sm font-medium text-white">Leads Going Hot This Week</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={{ stroke: "#334155" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="leads"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ fill: "#6366f1", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Events */}
      <div className="rounded-lg border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 p-4">
          <h2 className="text-sm font-medium text-white">Top Events</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Count</th>
                <th className="px-4 py-3 font-medium">Avg Score Impact</th>
              </tr>
            </thead>
            <tbody>
              {topEvents.map((event) => (
                <tr
                  key={event.name}
                  className="border-b border-slate-800/50"
                >
                  <td className="px-4 py-3 text-white">{event.name}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {event.count.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-emerald-400">{event.avgImpact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
