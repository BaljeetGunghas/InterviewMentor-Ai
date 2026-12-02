"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Crown, Mic, Sparkles, TrendingUp, Trophy, Video } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { PerformanceCharts } from "@/components/dashboard/PerformanceCharts";

const RECENT_SESSIONS = [
  { id: "1", role: "Frontend Developer", difficulty: "Medium", date: "2 Dec 2026", score: 88, status: "Completed" },
  { id: "2", role: "System Design",      difficulty: "Hard",   date: "1 Dec 2026", score: 74, status: "Completed" },
  { id: "3", role: "Full Stack",         difficulty: "Easy",   date: "29 Nov 2026", score: 92, status: "Completed" },
];

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 85 ? "text-[#10B981] bg-emerald-950 border-emerald-700/40"
    : score >= 70 ? "text-[#F59E0B] bg-amber-950 border-amber-700/40"
    : "text-red-400 bg-red-950 border-red-700/40";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${color}`}>{score}</span>
  );
}

function DiffBadge({ diff }: { diff: string }) {
  const color = diff === "Hard" ? "text-red-400 bg-red-950/60 border-red-700/40"
    : diff === "Medium" ? "text-[#F59E0B] bg-amber-950/60 border-amber-700/40"
    : "text-[#10B981] bg-emerald-950/60 border-emerald-700/40";
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${color}`}>{diff}</span>;
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const sessionsLeft = (user?.sessionsLimit ?? 3) - (user?.sessionsUsed ?? 0);
  const usedPct = Math.min(100, ((user?.sessionsUsed ?? 0) / (user?.sessionsLimit ?? 3)) * 100);

  const stats = [
    { label: "Total Interviews",   value: user?.sessionsUsed ?? 0, icon: Video,      color: "text-[#7C3AED]", bg: "bg-[#7C3AED]/10 border-[#7C3AED]/20" },
    { label: "Average Score",      value: "84",                    icon: BarChart3,   color: "text-[#06B6D4]", bg: "bg-[#06B6D4]/10 border-[#06B6D4]/20" },
    { label: "Sessions Remaining", value: user?.plan === "premium" ? "∞" : sessionsLeft, icon: Sparkles, color: "text-[#10B981]", bg: "bg-[#10B981]/10 border-[#10B981]/20" },
    { label: "Improvement",        value: "+12%",                  icon: TrendingUp,  color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10 border-[#F59E0B]/20" },
  ];

  return (
    <div className="flex flex-col gap-6 ">

      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-50">Welcome back, {user?.name?.split(" ")[0] ?? "there"}! 👋</h2>
          <p className="text-slate-400 mt-1">Ready to improve your interview skills?</p>
        </div>
        <Link href="/dashboard/interview"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white font-semibold text-sm cta-glow shrink-0">
          <Mic className="w-4 h-4" /> Start New Interview
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`rounded-2xl bg-[#1E293B] border ${bg} p-5 flex flex-col gap-3`}>
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${bg}`}>
              <Icon className={`w-4.5 h-4.5 ${color}`} />
            </div>
            <div>
              <div className={`text-2xl font-bold ${color} tabular-nums`}>{value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Charts */}
      <PerformanceCharts />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Sessions */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h3 className="font-semibold text-slate-100">Recent Sessions</h3>
            <Link href="/dashboard/sessions" className="text-xs text-[#06B6D4] hover:text-[#4CD7F6] flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {RECENT_SESSIONS.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/40 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/20 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4 text-[#A476FF]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-100 truncate">{s.role}</span>
                    <DiffBadge diff={s.difficulty} />
                  </div>
                  <span className="text-xs text-slate-500">{s.date}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <ScoreBadge score={s.score} />
                  <Link href={`/dashboard/sessions/${s.id}`}
                    className="text-xs text-slate-400 hover:text-[#06B6D4] transition-colors hidden sm:block">
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {RECENT_SESSIONS.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12 text-center px-6">
              <Video className="w-10 h-10 text-slate-600" />
              <p className="text-slate-400 text-sm">No interviews yet. Start your first one!</p>
              <Link href="/dashboard/interview" className="text-sm text-[#7C3AED] hover:text-[#A476FF] font-medium transition-colors">
                Start Interview →
              </Link>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">

          {/* Plan card */}
          {user?.plan === "free" ? (
            <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-100">Free Plan</span>
                <span className="text-xs text-slate-400">3 sessions/month</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Sessions used</span>
                  <span className="font-semibold text-slate-100 tabular-nums">{user?.sessionsUsed ?? 0} / {user?.sessionsLimit ?? 3}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${usedPct}%` }} />
                </div>
              </div>
              <Link href="/dashboard/upgrade"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 active:scale-95 transition-all text-white text-sm font-semibold flex items-center justify-center gap-2">
                <Crown className="w-4 h-4 text-[#F59E0B]" /> Upgrade to Premium
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 to-[#06B6D4]/10 border border-[#7C3AED]/30 p-5 flex items-center gap-3">
              <Crown className="w-6 h-6 text-[#F59E0B] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-slate-100">Premium Plan</div>
                <div className="text-xs text-slate-400">Unlimited interviews</div>
              </div>
            </div>
          )}

          {/* Quick start */}
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-slate-100">Quick Start</h3>
            {[
              { role: "Frontend", diff: "Medium", href: "/dashboard/interview?role=frontend&diff=medium" },
              { role: "System Design", diff: "Hard", href: "/dashboard/interview?role=systemdesign&diff=hard" },
              { role: "HR & Behavioral", diff: "Easy", href: "/dashboard/interview?role=hr&diff=easy" },
            ].map(item => (
              <Link key={item.role} href={item.href}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-[#7C3AED]/40 transition-all group">
                <span className="text-sm text-slate-300 group-hover:text-slate-100">{item.role}</span>
                <div className="flex items-center gap-2">
                  <DiffBadge diff={item.diff} />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#7C3AED] transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
