"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle, ArrowLeft, CheckCircle2,
  Download, Loader2, Mic, Sparkles, XCircle,
} from "lucide-react";
import { MarkdownQuestion } from "@/components/ui/MarkdownQuestion";
import { useAuthStore } from "@/store/authStore";

const API = process.env.NEXT_PUBLIC_API_URL;
const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";

const ROLE_LABEL: Record<string, string> = {
  frontend: "Frontend Developer", backend: "Backend Developer",
  fullstack: "Full Stack Developer", systemdesign: "System Design",
  hr: "HR & Behavioral", dsa: "Data Structures & Algorithms",
};

interface Answer {
  questionIndex: number; question: string; answer: string;
  score: number | null; feedback: string; keywords: string[];
  strengths: string[]; improvements: string[];
}
interface QuestionMeta { type: string; skill: string; }
interface Session {
  _id: string; role: string; difficulty: string; status: string;
  totalQuestions: number; duration: number; endedAt: string | null;
  avgScore: number | null; totalScore: number | null;
  answers: Answer[];
  questionMeta: QuestionMeta[];
  overallGrade: string | null; strongTopics: string[]; weakTopics: string[]; advice: string;
}

/* ── Score ring ──────────────────────────────────────────────────── */
function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const color = score >= 85 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444";
  const r = 44, circ = 2 * Math.PI * r;
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1E293B" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-slate-50 tabular-nums">{score}</span>
        <span className="text-xs font-bold" style={{ color }}>{grade}</span>
      </div>
    </div>
  );
}

/* ── Question card ────────────────────────────────────────────────── */
function QuestionCard({ answer, num, isCoding }: { answer: Answer; num: number; isCoding?: boolean }) {
  const pct = answer.score !== null ? Math.round(answer.score * 10) : null;
  const scoreColor = pct === null ? "#64748B"
    : pct >= 80 ? "#10B981" : pct >= 60 ? "#F59E0B" : "#EF4444";
  return (
    <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question {num}</span>
        {pct !== null
          ? <span className="text-sm font-bold tabular-nums" style={{ color: scoreColor }}>{pct} / 100</span>
          : <span className="text-xs text-slate-600">Skipped</span>}
      </div>
      <div className="px-6 py-4 flex flex-col gap-4">
        {/* Question */}
        <div>
          <div className="text-xs font-semibold text-[#06B6D4] mb-1">Question</div>
          <div className="max-h-64 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            {isCoding
              ? <MarkdownQuestion content={answer.question} />
              : <p className="text-sm font-semibold text-slate-100 leading-relaxed">{answer.question}</p>
            }
          </div>
        </div>
        {/* Answer */}
        <div>
          <div className="text-xs font-semibold text-slate-500 mb-1">Your Answer</div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {answer.answer || <span className="italic text-slate-600">No answer provided</span>}
          </p>
        </div>
        {/* Strengths + Missing */}
        {(answer.strengths?.length > 0 || answer.improvements?.length > 0) && (
          <div className="flex flex-col sm:flex-row gap-3">
            {answer.strengths?.length > 0 && (
              <div className="flex-1 rounded-xl bg-emerald-950/40 border border-emerald-700/30 p-3">
                <div className="text-xs font-semibold text-emerald-400 mb-2">✓ Strengths</div>
                <ul className="flex flex-col gap-1">
                  {answer.strengths.map(s => <li key={s} className="text-xs text-emerald-300">{s}</li>)}
                </ul>
              </div>
            )}
            {answer.improvements?.length > 0 && (
              <div className="flex-1 rounded-xl bg-amber-950/40 border border-amber-700/30 p-3">
                <div className="text-xs font-semibold text-amber-400 mb-2">△ Missing</div>
                <ul className="flex flex-col gap-1">
                  {answer.improvements.map(m => <li key={m} className="text-xs text-amber-300">{m}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
        {/* AI Feedback */}
        {answer.feedback && (
          <div className="rounded-xl bg-[#06B6D4]/5 border border-[#06B6D4]/20 p-3">
            <div className="text-xs font-semibold text-[#06B6D4] mb-2">AI Feedback</div>
            <ul className="flex flex-col gap-1.5">
              {answer.feedback.split('\n').filter(Boolean).map((line, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-300 leading-relaxed">
                  <span className="text-[#06B6D4] shrink-0 mt-0.5">•</span>
                  <span>{line.replace(/^[•\-]\s*/, '')}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────── */
function SessionDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { user, updateUser } = useAuthStore();
  const [session, setSession] = useState<Session | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [pdfLoading,   setPdfLoading]   = useState(false);

  const downloadPdf = async () => {
    if (!id) return;
    setPdfLoading(true);
    try {
      const res = await fetch(`${API}/api/pdf/interview/${id}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (!res.ok) throw new Error("Failed to generate PDF");
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `interview-report-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Could not generate PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    // Fetch session + fresh user plan in parallel
    Promise.all([
      fetch(`${API}/api/interview/${id}`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()),
      fetch(`${API}/api/user/me`,          { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json()),
    ]).then(([sessionData, userData]) => {
      setSession(sessionData);
      if (userData?.plan) updateUser({ plan: userData.plan, planExpiresAt: userData.planExpiresAt });
      setLoading(false);
    }).catch(() => { setError("Failed to load session."); setLoading(false); });
  }, [id]); // eslint-disable-line

  if (loading) return (
    <div className="flex justify-center py-24">
      <Loader2 className="w-8 h-8 animate-spin text-[#7C3AED]" />
    </div>
  );

  if (error || !session) return (
    <div className="flex flex-col items-center gap-4 py-24">
      <XCircle className="w-10 h-10 text-red-400" />
      <p className="text-slate-400">{error || "Session not found."}</p>
      <Link href="/dashboard/sessions" className="text-sm text-[#06B6D4] underline">Back to Sessions</Link>
    </div>
  );

  const score = session.totalScore ?? (session.avgScore !== null ? Math.round(session.avgScore * 10) : 0);
  const grade = session.overallGrade ?? "—";
  const totalQ = session.totalQuestions ?? 5;
  const answered = session.answers?.length ?? 0;
  const endedDate = session.endedAt
    ? new Date(session.endedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";

  // Build full Q list (answered + skipped placeholders)
  const answeredMap = Object.fromEntries((session.answers ?? []).map(a => [a.questionIndex, a]));

  return (
    <div className="flex flex-col gap-6">
      {/* Back */}
      <Link href="/dashboard/sessions"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-100 transition-colors w-fit">
        <ArrowLeft className="w-4 h-4" />Back to Sessions
      </Link>

      {/* Header card */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
        <ScoreRing score={score} grade={grade} />

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-slate-50">{ROLE_LABEL[session.role] ?? session.role}</h2>
            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border
              ${session.difficulty === "hard"   ? "text-red-400 bg-red-950 border-red-700/40"
              : session.difficulty === "medium" ? "text-[#F59E0B] bg-amber-950 border-amber-700/40"
              :                                   "text-[#10B981] bg-emerald-950 border-emerald-700/40"}`}>
              {session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1)}
            </span>
          </div>
          <p className="text-sm text-slate-400 mb-4">{endedDate} · {answered} Question{answered !== 1 ? "s" : ""}</p>

          <div className="flex flex-wrap gap-4">
            {session.strongTopics?.length > 0 && (
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Strong Topics</div>
                <div className="flex flex-wrap gap-1.5">
                  {session.strongTopics.map(t => (
                    <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/40 text-emerald-300 text-xs">
                      <CheckCircle2 className="w-3 h-3" />{t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {session.weakTopics?.length > 0 && (
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Needs Work</div>
                <div className="flex flex-wrap gap-1.5">
                  {session.weakTopics.map(t => (
                    <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-700/40 text-amber-300 text-xs">
                      <AlertTriangle className="w-3 h-3" />{t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {!session.overallGrade && (
              <p className="text-xs text-slate-600 italic self-end">AI summary not yet generated — view in session summary page.</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <Link href="/dashboard/interview"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white text-sm font-semibold">
            <Mic className="w-4 h-4" />Retake
          </Link>
          {user?.plan === "premium" ? (
            <button
              onClick={downloadPdf}
              disabled={pdfLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 active:scale-95 transition-all text-slate-100 text-sm font-medium disabled:opacity-60 disabled:cursor-wait">
              {pdfLoading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Download className="w-4 h-4" />}
              {pdfLoading ? "Generating…" : "PDF Report"}
            </button>
          ) : (
            <Link href="/dashboard/upgrade"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 text-xs font-medium opacity-60">
              🔒 PDF (Premium)
            </Link>
          )}
        </div>
      </div>

      {/* AI Summary */}
      {session.advice && (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex gap-3">
          <Sparkles className="w-5 h-5 text-[#06B6D4] shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-slate-100 mb-1">AI Session Summary</div>
            <p className="text-sm text-slate-300 leading-relaxed">{session.advice}</p>
          </div>
        </div>
      )}

      {/* Q-by-Q review */}
      <div className="flex flex-col gap-4">
        <h3 className="text-base font-semibold text-slate-100">Question-by-Question Review</h3>
        {answered === 0 && (
          <p className="text-sm text-slate-600 italic">No answers recorded for this session.</p>
        )}
        {Array.from({ length: totalQ }, (_, i) => i).map(i => {
          const ans = answeredMap[i];
          const isCoding = session.questionMeta?.[i]?.type === "coding";
          if (ans) return <QuestionCard key={i} answer={ans} num={i + 1} isCoding={isCoding} />;
          return (
            <div key={i} className="rounded-2xl bg-[#1E293B] border border-slate-700/80 px-6 py-4 opacity-50">
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Question {i + 1}</span>
              <span className="ml-3 text-xs text-slate-700 border border-slate-700 px-2 py-0.5 rounded-full">Skipped</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SessionDetailPage() {
  return <Suspense><SessionDetailContent /></Suspense>;
}
