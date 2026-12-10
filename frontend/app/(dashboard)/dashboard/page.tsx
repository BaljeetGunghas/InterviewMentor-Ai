"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Crown, Loader2, Mic, Sparkles, TrendingUp, Trophy, Video } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useRoles } from "@/hooks/useRoles";
import { PerformanceCharts, TrendPoint, RolePoint } from "@/components/dashboard/PerformanceCharts";

const API   = process.env.NEXT_PUBLIC_API_URL;
const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

interface Session {
  _id: string; role: string; difficulty: string; status: string;
  totalScore: number | null; avgScore: number | null;
  totalQuestions: number; createdAt: string; endedAt: string | null;
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 85 ? "text-[#10B981] bg-emerald-950 border-emerald-700/40"
    : score >= 70 ? "text-[#F59E0B] bg-amber-950 border-amber-700/40"
    : "text-red-400 bg-red-950 border-red-700/40";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${color}`}>{score}</span>
  );
}

function DiffBadge({ diff }: { diff: string }) {
  const d = diff.toLowerCase();
  const color = d === "hard"   ? "text-red-400 bg-red-950/60 border-red-700/40"
    : d === "medium" ? "text-[#F59E0B] bg-amber-950/60 border-amber-700/40"
    : "text-[#10B981] bg-emerald-950/60 border-emerald-700/40";
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${color}`}>{diff}</span>;
}

function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function DashboardPage() {
  const { user, updateUser } = useAuthStore();
  const { roles } = useRoles();

  // Build lookup maps from API data so new roles appear automatically
  const ROLE_LABEL = Object.fromEntries(roles.map(r => [r.value, r.label]));
  const ROLE_ICON  = Object.fromEntries(roles.map(r => [r.value, r.icon ?? "💼"]));
  const [sessions,   setSessions]   = useState<Session[]>([]);
  const [trendData,  setTrendData]  = useState<TrendPoint[]>([]);
  const [roleData,   setRoleData]   = useState<RolePoint[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [avgScore,   setAvgScore]   = useState<number | null>(null);
  const [improvement, setImprovement] = useState<number | null>(null);
  const [totalCount,  setTotalCount]  = useState<number>(0);

  useEffect(() => {
    if (!user) return;
    const h = { Authorization: `Bearer ${token()}` };

    Promise.all([
      fetch(`${API}/api/interview?limit=50&status=completed`, { headers: h }).then(r => r.json()),
      fetch(`${API}/api/user/stats`, { headers: h }).then(r => r.json()),
      fetch(`${API}/api/user/me`,    { headers: h }).then(r => r.json()),
    ]).then(([sessData, stats, me]) => {
      const all: Session[] = sessData.sessions ?? [];
      setTotalCount(stats.interviewSessions ?? all.length);

      // Update store with fresh counts
      if (typeof me?.sessionsUsed === "number") updateUser({ sessionsUsed: me.sessionsUsed, createdAt: me.createdAt });

      // Recent 5 for table
      setSessions(all.slice(0, 5));

      // Compute avg score
      const scored = all.filter(s => s.totalScore !== null);
      const avg = scored.length
        ? Math.round(scored.reduce((acc, s) => acc + (s.totalScore ?? 0), 0) / scored.length)
        : null;
      setAvgScore(avg);

      // Improvement: last score vs first score
      if (scored.length >= 2) {
        const first = scored[scored.length - 1].totalScore ?? 0;
        const last  = scored[0].totalScore ?? 0;
        setImprovement(last - first);
      }

      // Score trend (chronological order, last 10)
      const trend: TrendPoint[] = [...scored]
        .reverse()
        .slice(-10)
        .map(s => ({
          session: new Date(s.endedAt ?? s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
          score:   s.totalScore ?? 0,
        }));
      setTrendData(trend);

      // Avg by role
      const roleMap: Record<string, number[]> = {};
      scored.forEach(s => {
        if (!roleMap[s.role]) roleMap[s.role] = [];
        roleMap[s.role].push(s.totalScore ?? 0);
      });
      const roleArr: RolePoint[] = Object.entries(roleMap).map(([r, scores]) => ({
        role:  ROLE_LABEL[r] ?? r,
        score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      }));
      setRoleData(roleArr);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const sessionsRemaining = user?.plan === "premium"
    ? "∞"
    : Math.max(0, (user?.sessionsLimit ?? 3) - totalCount);

  const usedPct = Math.min(100, (totalCount / (user?.sessionsLimit ?? 3)) * 100);

  const stats = [
    { label: "Total Interviews",   value: loading ? "…" : totalCount,                       icon: Video,      color: "text-[#7C3AED]", bg: "bg-[#7C3AED]/10 border-[#7C3AED]/20" },
    { label: "Average Score",      value: loading ? "…" : avgScore !== null ? avgScore : "—", icon: BarChart3,   color: "text-[#06B6D4]", bg: "bg-[#06B6D4]/10 border-[#06B6D4]/20" },
    { label: "Sessions Remaining", value: loading ? "…" : sessionsRemaining,                  icon: Sparkles,   color: "text-[#10B981]", bg: "bg-[#10B981]/10 border-[#10B981]/20" },
    {
      label: "Improvement",
      value: loading ? "…" : improvement !== null ? `${improvement >= 0 ? "+" : ""}${improvement}` : "—",
      icon: TrendingUp, color: "text-[#F59E0B]", bg: "bg-[#F59E0B]/10 border-[#F59E0B]/20",
    },
  ];

  return (
    <div className="flex flex-col gap-6">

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

      {/* Charts */}
      <PerformanceCharts trendData={trendData} roleData={roleData} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Sessions */}
        <div className="lg:col-span-2 rounded-2xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h3 className="font-semibold text-slate-100">Recent Sessions</h3>
            <Link href="/dashboard/sessions" className="text-xs text-[#06B6D4] hover:text-[#4CD7F6] flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[#7C3AED]" />
            </div>
          ) : sessions.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center px-6">
              <Video className="w-10 h-10 text-slate-600" />
              <p className="text-slate-400 text-sm">No interviews yet. Start your first one!</p>
              <Link href="/dashboard/interview" className="text-sm text-[#7C3AED] hover:text-[#A476FF] font-medium transition-colors">
                Start Interview →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {sessions.map((s) => {
                const score = s.totalScore ?? (s.avgScore !== null ? Math.round(s.avgScore * 10) : null);
                return (
                  <div key={s._id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/40 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/20 flex items-center justify-center shrink-0 text-base">
                      {ROLE_ICON[s.role] ?? "💼"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-100 truncate">{ROLE_LABEL[s.role] ?? s.role}</span>
                        <DiffBadge diff={s.difficulty} />
                      </div>
                      <span className="text-xs text-slate-500">{fmtDate(s.endedAt ?? s.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {score !== null ? <ScoreBadge score={score} /> : <span className="text-xs text-slate-600">—</span>}
                      {s.status === "completed" && (
                        <Link href={`/dashboard/sessions/${s._id}`}
                          className="text-xs text-slate-400 hover:text-[#06B6D4] transition-colors hidden sm:block">
                          View →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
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
                <span className="text-xs text-slate-400">{user?.sessionsLimit ?? 3} sessions/month</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Sessions used</span>
                  <span className="font-semibold text-slate-100 tabular-nums">
                    {loading ? "…" : totalCount} / {user?.sessionsLimit ?? 3}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${loading ? 0 : usedPct}%` }} />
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
              { role: "Frontend",     diff: "Medium", href: "/dashboard/interview?role=frontend&diff=medium" },
              { role: "System Design", diff: "Hard",  href: "/dashboard/interview?role=systemdesign&diff=hard" },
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

          {/* Top role (if data available) */}
          {!loading && roleData.length > 0 && (() => {
            const best = [...roleData].sort((a, b) => b.score - a.score)[0];
            const color = best.score >= 85 ? "#10B981" : best.score >= 70 ? "#F59E0B" : "#EF4444";
            return (
              <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${color}18`, border: `1px solid ${color}33` }}>
                  <Trophy className="w-5 h-5" style={{ color }} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">Best Performance</div>
                  <div className="text-sm font-semibold text-slate-100 truncate">{best.role}</div>
                  <div className="text-xs font-bold tabular-nums mt-0.5" style={{ color }}>{best.score} avg</div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
