"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, Mic, Sparkles, XCircle } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

// Placeholder data — will be replaced by API call
const SESSION = {
  id: "1",
  role: "Frontend Developer",
  difficulty: "Medium",
  date: "2 Dec 2026",
  overallScore: 88,
  grade: "A",
  strongTopics: ["React Hooks", "State Management", "Component Design"],
  weakTopics: ["Virtualization", "Bundle Optimization"],
  advice: "Strong fundamentals across the board. Focus on performance patterns—virtualized lists and code splitting—to reach the next level.",
  questions: [
    {
      q: "How would you optimize re-renders in a large React dashboard?",
      answer: "I'd use React.memo, useMemo, and useCallback to prevent unnecessary re-renders. For large lists I'd use react-window for virtualization.",
      score: 92,
      feedback: "Excellent. Correctly identified the core tools. Consider mentioning state colocation as well.",
      strengths: ["React.memo usage", "Virtualization awareness"],
      missing: ["State colocation", "Profiler usage"],
    },
    {
      q: "Explain the difference between useEffect and useLayoutEffect.",
      answer: "useEffect runs after the browser paints. useLayoutEffect runs synchronously after DOM mutations but before the paint.",
      score: 85,
      feedback: "Correct. Would be stronger with a concrete use-case example.",
      strengths: ["Timing distinction", "DOM mutation handling"],
      missing: ["Practical use-case example"],
    },
    {
      q: "How do you handle global state without Redux?",
      answer: "Context API for simple cases, Zustand or Jotai for more complex state that needs reactivity.",
      score: 88,
      feedback: "Great answer with modern alternatives. Good awareness of trade-offs.",
      strengths: ["Zustand/Jotai knowledge", "Context API baseline"],
      missing: [],
    },
  ],
};

function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const color = score >= 85 ? "#10B981" : score >= 70 ? "#F59E0B" : "#EF4444";
  const r = 44;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1E293B" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-slate-50">{score}</span>
        <span className="text-xs font-bold" style={{ color }}>{grade}</span>
      </div>
    </div>
  );
}

export default function SessionDetailPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="flex flex-col gap-6 ">
      {/* Back */}
      <Link href="/dashboard/sessions" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100 transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" /> Back to Sessions
      </Link>

      {/* Header */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
        <ScoreRing score={SESSION.overallScore} grade={SESSION.grade} />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-slate-50">{SESSION.role}</h2>
            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border
              ${SESSION.difficulty === "Hard" ? "text-red-400 bg-red-950 border-red-700/40"
                : SESSION.difficulty === "Medium" ? "text-[#F59E0B] bg-amber-950 border-amber-700/40"
                : "text-[#10B981] bg-emerald-950 border-emerald-700/40"}`}>
              {SESSION.difficulty}
            </span>
          </div>
          <p className="text-sm text-slate-400 mb-4">{SESSION.date} · {SESSION.questions.length} Questions</p>
          <div className="flex flex-wrap gap-4">
            <div>
              <div className="text-xs text-slate-500 mb-1.5">Strong Topics</div>
              <div className="flex flex-wrap gap-1.5">
                {SESSION.strongTopics.map(t => (
                  <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/40 text-emerald-300 text-xs">
                    <CheckCircle2 className="w-3 h-3" />{t}
                  </span>
                ))}
              </div>
            </div>
            {SESSION.weakTopics.length > 0 && (
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Needs Work</div>
                <div className="flex flex-wrap gap-1.5">
                  {SESSION.weakTopics.map(t => (
                    <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-700/40 text-amber-300 text-xs">
                      <XCircle className="w-3 h-3" />{t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <Link href="/dashboard/interview"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white text-sm font-semibold">
            <Mic className="w-4 h-4" /> Retake
          </Link>
          {user?.plan === "premium" ? (
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 active:scale-95 transition-all text-slate-100 text-sm font-medium">
              <Download className="w-4 h-4" /> PDF Report
            </button>
          ) : (
            <Link href="/dashboard/upgrade"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 active:scale-95 transition-all text-slate-400 text-xs font-medium">
              🔒 PDF (Premium)
            </Link>
          )}
        </div>
      </div>

      {/* AI Summary */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex gap-3">
        <Sparkles className="w-5 h-5 text-[#06B6D4] shrink-0 mt-0.5" />
        <div>
          <div className="text-sm font-semibold text-slate-100 mb-1">AI Session Summary</div>
          <p className="text-sm text-slate-300 leading-relaxed">{SESSION.advice}</p>
        </div>
      </div>

      {/* Q&A */}
      <div className="flex flex-col gap-4">
        <h3 className="text-base font-semibold text-slate-100">Question-by-Question Review</h3>
        {SESSION.questions.map((q, i) => (
          <div key={i} className="rounded-2xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question {i + 1}</span>
              <span className={`text-sm font-bold tabular-nums
                ${q.score >= 85 ? "text-[#10B981]" : q.score >= 70 ? "text-[#F59E0B]" : "text-red-400"}`}>
                {q.score} / 100
              </span>
            </div>
            <div className="px-6 py-4 flex flex-col gap-4">
              <div>
                <div className="text-xs font-semibold text-[#06B6D4] mb-1">Question</div>
                <p className="text-sm font-semibold text-slate-100">&ldquo;{q.q}&rdquo;</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Your Answer</div>
                <p className="text-sm text-slate-300 leading-relaxed">{q.answer}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                {q.strengths.length > 0 && (
                  <div className="flex-1 rounded-xl bg-emerald-950/40 border border-emerald-700/30 p-3">
                    <div className="text-xs font-semibold text-emerald-400 mb-2">✓ Strengths</div>
                    <ul className="flex flex-col gap-1">
                      {q.strengths.map(s => <li key={s} className="text-xs text-emerald-300">{s}</li>)}
                    </ul>
                  </div>
                )}
                {q.missing.length > 0 && (
                  <div className="flex-1 rounded-xl bg-amber-950/40 border border-amber-700/30 p-3">
                    <div className="text-xs font-semibold text-amber-400 mb-2">△ Missing</div>
                    <ul className="flex flex-col gap-1">
                      {q.missing.map(m => <li key={m} className="text-xs text-amber-300">{m}</li>)}
                    </ul>
                  </div>
                )}
              </div>
              <div className="rounded-xl bg-[#06B6D4]/5 border border-[#06B6D4]/20 p-3">
                <div className="text-xs font-semibold text-[#06B6D4] mb-1">AI Feedback</div>
                <p className="text-sm text-slate-300">{q.feedback}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
