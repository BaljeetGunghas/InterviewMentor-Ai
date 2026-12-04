"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

export interface TrendPoint { session: string; score: number }
export interface RolePoint  { role: string;    score: number }

const TooltipStyle = {
  contentStyle: { background: "#1E293B", border: "1px solid rgba(100,116,139,0.4)", borderRadius: 12, fontSize: 12, color: "#e2e8f0" },
  cursor: { stroke: "#7C3AED", strokeWidth: 1, strokeDasharray: "4 2" },
};

export function PerformanceCharts({
  trendData, roleData, loading,
}: {
  trendData: TrendPoint[];
  roleData:  RolePoint[];
  loading:   boolean;
}) {
  const skeletonBar = "animate-pulse rounded-lg bg-slate-800";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Score Trend */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Interview Score Trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Your score progression over recent sessions</p>
        </div>
        {loading || trendData.length === 0 ? (
          loading ? (
            <div className="h-[200px] flex items-end gap-2 pb-2">
              {[60, 80, 55, 90, 70, 85, 75].map((h, i) => (
                <div key={i} className={`flex-1 ${skeletonBar}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2">
              <p className="text-xs text-slate-600">No session data yet</p>
              <p className="text-xs text-slate-700">Complete an interview to see your trend</p>
            </div>
          )
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#7C3AED" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
              <XAxis dataKey="session" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TooltipStyle} formatter={(v: number) => [`${v}`, "Score"]} />
              <Area type="monotone" dataKey="score" stroke="#7C3AED" strokeWidth={2.5}
                fill="url(#scoreGrad)" dot={{ fill: "#7C3AED", strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5, fill: "#A476FF" }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Avg Score by Role */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Average Score by Role</h3>
          <p className="text-xs text-slate-500 mt-0.5">Performance breakdown across interview types</p>
        </div>
        {loading || roleData.length === 0 ? (
          loading ? (
            <div className="h-[200px] flex items-end gap-3 pb-2">
              {[75, 55, 90, 65, 80].map((h, i) => (
                <div key={i} className={`flex-1 ${skeletonBar}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center gap-2">
              <p className="text-xs text-slate-600">No session data yet</p>
              <p className="text-xs text-slate-700">Complete interviews across roles to see breakdown</p>
            </div>
          )
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={roleData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" vertical={false} />
              <XAxis dataKey="role" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TooltipStyle} formatter={(v: number) => [`${v}`, "Avg Score"]} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]} fill="#06B6D4" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
