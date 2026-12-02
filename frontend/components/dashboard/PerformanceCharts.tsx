"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const TREND_DATA = [
  { session: "Nov 20", score: 62 },
  { session: "Nov 23", score: 71 },
  { session: "Nov 25", score: 68 },
  { session: "Nov 27", score: 80 },
  { session: "Nov 29", score: 78 },
  { session: "Dec 1",  score: 85 },
  { session: "Dec 2",  score: 88 },
];

const ROLE_DATA = [
  { role: "Frontend",  score: 88 },
  { role: "Full Stack",score: 92 },
  { role: "Backend",   score: 65 },
  { role: "Sys Design",score: 74 },
  { role: "HR",        score: 80 },
];

const TooltipStyle = {
  contentStyle: { background: "#1E293B", border: "1px solid rgba(100,116,139,0.4)", borderRadius: 12, fontSize: 12, color: "#e2e8f0" },
  cursor: { stroke: "#7C3AED", strokeWidth: 1, strokeDasharray: "4 2" },
};

export function PerformanceCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Score Trend */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Interview Score Trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Your score progression over recent sessions</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={TREND_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#7C3AED" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
            <XAxis dataKey="session" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[50, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...TooltipStyle} formatter={(v: number) => [`${v}`, "Score"]} />
            <Area type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={2.5}
              fill="url(#scoreGrad)" dot={{ fill: "#7C3AED", strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, fill: "#A476FF" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Avg Score by Role */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Average Score by Role</h3>
          <p className="text-xs text-slate-500 mt-0.5">Performance breakdown across interview types</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={ROLE_DATA} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" vertical={false} />
            <XAxis dataKey="role" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip {...TooltipStyle} formatter={(v: number) => [`${v}`, "Avg Score"]} />
            <Bar dataKey="score" radius={[6, 6, 0, 0]}
              fill="#06B6D4"
              label={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
