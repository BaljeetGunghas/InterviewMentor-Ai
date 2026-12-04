"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ChevronLeft, ChevronRight,
  Loader2, Search, Video,
} from "lucide-react";
import { ALL_DIFFS } from "@/lib/constants";
import { Dropdown } from "@/components/ui/Dropdown";
import { useRoles } from "@/hooks/useRoles";

const API = process.env.NEXT_PUBLIC_API_URL;
const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

interface Session {
  _id: string; role: string; difficulty: string;
  status: string; totalScore: number | null; avgScore: number | null;
  totalQuestions: number; answeredCount: number;
  createdAt: string; endedAt: string | null;
}

const ROLE_LABEL: Record<string, string> = {
  frontend: "Frontend Developer", backend: "Backend Developer",
  fullstack: "Full Stack Developer", systemdesign: "System Design",
  hr: "HR & Behavioral", dsa: "Data Structures & Algorithms",
};

const ROLE_ICON: Record<string, string> = {
  frontend: "⚛️", backend: "🛠️", fullstack: "🔗", systemdesign: "🏗️", hr: "🤝", dsa: "🧮",
};

const DIFF_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  easy:   { label: "Easy",   color: "#10B981", bg: "#003824", border: "#10B98133" },
  medium: { label: "Medium", color: "#F59E0B", bg: "#2D1A00", border: "#F59E0B33" },
  hard:   { label: "Hard",   color: "#EF4444", bg: "#2D0000", border: "#EF444433" },
};

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  completed: { label: "Completed", color: "#6FFBBE", bg: "#003824", dot: "#10B981" },
  active:    { label: "Active",    color: "#D8F6FF", bg: "#003640", dot: "#06B6D4" },
  abandoned: { label: "Abandoned", color: "#94A3B8", bg: "#1E293B", dot: "#64748B" },
};

function ScoreDisplay({ score }: { score: number | null }) {
  if (score === null) return <span className="text-sm text-slate-600 tabular-nums font-medium">—</span>;
  const color = score >= 85 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444";
  const bg    = score >= 85 ? "#003824" : score >= 60 ? "#2D1A00" : "#2D0000";
  return (
    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-black tabular-nums"
      style={{ color, background: bg }}>
      {score}
    </span>
  );
}

function fmtDate(d: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [total,    setTotal]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [role,     setRole]     = useState("");
  const [diff,     setDiff]     = useState("");
  const { allRoleOptions } = useRoles();
  const limit = 10;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (role) params.set("role", role);
    if (diff) params.set("difficulty", diff);

    fetch(`${API}/api/interview?${params}`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
      .then(r => r.json())
      .then(d => { setSessions(d.sessions ?? []); setTotal(d.total ?? 0); })
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, [page, role, diff]);

  const filtered = sessions.filter(s =>
    !search || (ROLE_LABEL[s.role] ?? s.role).toLowerCase().includes(search.toLowerCase())
  );

  const pages = Math.ceil(total / limit);

  return (
    <div className="flex flex-col gap-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-50">My Interview Sessions</h2>
          <p className="text-slate-400 mt-1 text-sm">Review your past interviews and track progress.</p>
        </div>
        <Link href="/dashboard/interview"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white text-sm font-semibold shrink-0 cta-glow">
          + New Interview
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-52">
          {/* Dummy hidden inputs absorb Chrome autofill before the real field */}
          <input type="text"  style={{ display: "none" }} autoComplete="username" readOnly />
          <input type="email" style={{ display: "none" }} autoComplete="email"    readOnly />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by role…"
            type="text" autoComplete="new-password" name="role-filter" id="role-filter"
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#1E293B] border border-slate-700 hover:border-slate-600 focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/30 text-slate-100 text-sm placeholder:text-slate-500 outline-none transition-all" />
        </div>
        <Dropdown value={role} onChange={v => { setRole(v); setPage(1); }} options={allRoleOptions} placeholder="All Roles" />
        <Dropdown value={diff} onChange={v => { setDiff(v); setPage(1); }} options={ALL_DIFFS} placeholder="All Difficulties" />
        {(role || diff || search) && (
          <button onClick={() => { setRole(""); setDiff(""); setSearch(""); setPage(1); }}
            className="h-10 px-3.5 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-100 hover:border-slate-500 text-sm transition-all">
            Clear
          </button>
        )}
      </div>

      {/* Count */}
      <p className="text-xs text-slate-500">
        {loading ? "Loading…" : `${total} session${total !== 1 ? "s" : ""} total`}
      </p>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#7C3AED]" />
        </div>
      )}

      {/* Cards */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(s => {
            const score     = s.totalScore ?? (s.avgScore !== null ? Math.round(s.avgScore * 10) : null);
            const answered  = s.answeredCount ?? 0;
            const diff_     = DIFF_CFG[s.difficulty]  ?? DIFF_CFG.medium;
            const status_   = STATUS_CFG[s.status]    ?? STATUS_CFG.abandoned;
            const icon      = ROLE_ICON[s.role]        ?? "💼";
            const isComplete = s.status === "completed";

            // Mini score arc
            const r = 20, circ = 2 * Math.PI * r;
            const scoreColor = score === null ? "#283044"
              : score >= 85 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444";
            const pct = score ?? 0;

            return (
              <div key={s._id}
                className="group relative rounded-2xl border flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-xl"
                style={{ background: "#131B2E", borderColor: "#283044", boxShadow: "0 2px 8px #0005" }}>

                {/* Top accent bar */}
                <div className="h-0.5 w-full" style={{ background: diff_.color }} />

                <div className="flex flex-col gap-4 p-5 flex-1">
                  {/* Header: icon + role + status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg"
                        style={{ background: "#1E293B", border: "1px solid #283044" }}>
                        {icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-100 truncate leading-tight">
                          {ROLE_LABEL[s.role] ?? s.role}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {fmtDate(s.endedAt ?? s.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0"
                      style={{ color: status_.color, background: status_.bg }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: status_.dot }} />
                      {status_.label}
                    </span>
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center gap-3">
                    {/* Score arc */}
                    <div className="relative flex items-center justify-center shrink-0" style={{ width: 52, height: 52 }}>
                      <svg width="52" height="52" viewBox="0 0 52 52" className="-rotate-90">
                        <circle cx="26" cy="26" r={r} fill="none" stroke="#1E293B" strokeWidth="4" />
                        <circle cx="26" cy="26" r={r} fill="none" stroke={scoreColor} strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={circ * (1 - pct / 100)} />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        {score !== null
                          ? <span className="text-xs font-black tabular-nums leading-none" style={{ color: scoreColor }}>{score}</span>
                          : <span className="text-xs text-slate-600">—</span>}
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="w-px h-10 self-center" style={{ background: "#283044" }} />

                    {/* Meta stats */}
                    <div className="flex flex-col gap-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-600 uppercase tracking-wide">Answered</span>
                        <span className="text-xs font-semibold text-slate-300 tabular-nums">
                          {answered}<span className="text-slate-600">/{s.totalQuestions}</span>
                        </span>
                      </div>
                      {/* Progress bar */}
                      <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "#1E293B" }}>
                        <div className="h-full rounded-full transition-all"
                          style={{
                            width: `${s.totalQuestions ? (answered / s.totalQuestions) * 100 : 0}%`,
                            background: scoreColor,
                          }} />
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-[11px] text-slate-600 uppercase tracking-wide">Difficulty</span>
                        <span className="text-xs font-semibold" style={{ color: diff_.color }}>{diff_.label}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t flex items-center justify-between"
                  style={{ borderColor: "#283044", background: "#0F172A" }}>
                  <span className="text-[11px] text-slate-600 tabular-nums">
                    {s.totalQuestions} Q · {fmtDate(s.endedAt ?? s.createdAt)}
                  </span>
                  {isComplete ? (
                    <Link href={`/dashboard/sessions/${s._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold transition-colors hover:gap-1.5"
                      style={{ color: "#06B6D4" }}>
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-700">Not completed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 flex flex-col items-center gap-4 py-16 text-center px-6">
          <Video className="w-12 h-12 text-slate-600" />
          <div>
            <p className="font-semibold text-slate-300">No sessions found</p>
            <p className="text-sm text-slate-500 mt-1">Try adjusting filters or start a new interview.</p>
          </div>
          <Link href="/dashboard/interview"
            className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white text-sm font-semibold">
            Start Interview
          </Link>
        </div>
      )}

      {/* Pagination */}
      {!loading && pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="w-9 h-9 rounded-xl border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl border text-sm font-semibold transition-all
                ${p === page ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-slate-700 text-slate-400 hover:text-white hover:border-slate-500"}`}>
              {p}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
            className="w-9 h-9 rounded-xl border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
