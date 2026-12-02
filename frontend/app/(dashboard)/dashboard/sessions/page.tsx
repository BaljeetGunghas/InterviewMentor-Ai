"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Trophy, Video } from "lucide-react";
import { ALL_DIFFS } from "@/lib/constants";
import { Dropdown } from "@/components/ui/Dropdown";
import { useRoles } from "@/hooks/useRoles";

const SESSIONS = [
  { id: "1", role: "Frontend Developer", difficulty: "Medium", date: "2 Dec 2026",  score: 88, status: "Completed" },
  { id: "2", role: "System Design",      difficulty: "Hard",   date: "1 Dec 2026",  score: 74, status: "Completed" },
  { id: "3", role: "Full Stack",         difficulty: "Easy",   date: "29 Nov 2026", score: 92, status: "Completed" },
  { id: "4", role: "Backend Developer",  difficulty: "Medium", date: "27 Nov 2026", score: 65, status: "Completed" },
  { id: "5", role: "HR & Behavioral",    difficulty: "Easy",   date: "25 Nov 2026", score: 80, status: "Completed" },
];

function ScoreBadge({ score }: { score: number }) {
  const c = score >= 85 ? "text-[#10B981] bg-emerald-950 border-emerald-700/40"
    : score >= 70 ? "text-[#F59E0B] bg-amber-950 border-amber-700/40"
    : "text-red-400 bg-red-950 border-red-700/40";
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border ${c}`}>{score}</span>;
}

function DiffBadge({ diff }: { diff: string }) {
  const item = ALL_DIFFS.find(d => d.label === diff);
  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${item?.color ?? "text-slate-400 bg-slate-800 border-slate-700"}`}>
      {diff}
    </span>
  );
}


export default function SessionsPage() {
  const [search, setSearch] = useState("");
  const [role, setRole]     = useState("");
  const [diff, setDiff]     = useState("");
  const { allRoleOptions }  = useRoles();

  const filtered = SESSIONS.filter(s =>
    (!role || s.role === allRoleOptions.find(r => r.value === role)?.label) &&
    (!diff || s.difficulty === ALL_DIFFS.find(d => d.value === diff)?.label) &&
    s.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sessions..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#1E293B] border border-slate-700 hover:border-slate-600 focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/30 text-slate-100 text-sm placeholder:text-slate-500 outline-none transition-all" />
        </div>

        <Dropdown value={role} onChange={setRole} options={allRoleOptions} placeholder="All Roles" />
        <Dropdown value={diff} onChange={setDiff} options={ALL_DIFFS} placeholder="All Difficulties" />

        {(role || diff || search) && (
          <button onClick={() => { setRole(""); setDiff(""); setSearch(""); }}
            className="h-10 px-3.5 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-100 hover:border-slate-500 text-sm transition-all">
            Clear
          </button>
        )}
      </div>

      {/* Results count */}
      <div className="text-xs text-slate-500">
        {filtered.length} session{filtered.length !== 1 ? "s" : ""} found
      </div>

      {/* Table */}
      {filtered.length > 0 ? (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
          <div className="hidden md:grid grid-cols-[1fr_auto_auto_auto_auto_auto] gap-4 px-6 py-3 border-b border-slate-800 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>Role</span><span>Difficulty</span><span>Date</span><span>Score</span><span>Status</span><span></span>
          </div>
          <div className="divide-y divide-slate-800">
            {filtered.map((s) => (
              <div key={s.id} className="flex flex-col md:grid md:grid-cols-[1fr_auto_auto_auto_auto_auto] md:items-center gap-2 md:gap-4 px-6 py-4 hover:bg-slate-800/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#7C3AED]/15 border border-[#7C3AED]/20 flex items-center justify-center shrink-0">
                    <Trophy className="w-3.5 h-3.5 text-[#A476FF]" />
                  </div>
                  <span className="text-sm font-semibold text-slate-100">{s.role}</span>
                </div>
                <DiffBadge diff={s.difficulty} />
                <span className="text-xs text-slate-400 tabular-nums">{s.date}</span>
                <ScoreBadge score={s.score} />
                <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-700/40">{s.status}</span>
                <Link href={`/dashboard/sessions/${s.id}`}
                  className="text-xs font-medium text-[#06B6D4] hover:text-[#4CD7F6] transition-colors whitespace-nowrap">
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 flex flex-col items-center gap-4 py-16 text-center px-6">
          <Video className="w-12 h-12 text-slate-600" />
          <div>
            <p className="font-semibold text-slate-300">No sessions found</p>
            <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or start a new interview.</p>
          </div>
          <Link href="/dashboard/interview"
            className="px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white text-sm font-semibold">
            Start Interview
          </Link>
        </div>
      )}
    </div>
  );
}
