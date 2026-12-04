"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle, ArrowLeft, CheckCircle2, ChevronRight,
  Clock, FileDown, Loader2, Lock, Mic, RefreshCw, Sparkles,
  TrendingUp, XCircle,
} from "lucide-react";
import { MarkdownQuestion } from "@/components/ui/MarkdownQuestion";
import { useAuthStore } from "@/store/authStore";

/* ── Types ────────────────────────────────────────────────────────── */
interface Answer {
  questionIndex: number; question: string; answer: string;
  score: number | null; feedback: string; keywords: string[];
  strengths: string[]; improvements: string[];
}
interface Session {
  _id: string; role: string; difficulty: string;
  totalQuestions: number; duration: number; endedAt: string;
  avgScore: number | null; answers: Answer[];
  questionMeta?: { type: string; skill: string }[];
}
interface AISummary {
  overallGrade: string; strongTopics: string[];
  weakTopics: string[]; advice: string; avgScore: number;
}

/* ── Design tokens ────────────────────────────────────────────────── */
const C = {
  surface:      "#0F172A", surfaceLow:   "#131B2E",
  surfaceMid:   "#1E293B", surfaceHigh:  "#283044",
  primary:      "#7C3AED", primaryCont:  "#3F008E", onPrimaryCont: "#EADDFF",
  primarySoft:  "#A476FF",
  accent:       "#06B6D4", accentSoft:   "#4CD7F6",
  accentCont:   "#003640", onAccentCont: "#D8F6FF",
  success:      "#10B981", successCont:  "#003824", onSuccessCont: "#6FFBBE",
  warnCont:     "#472A00", onWarnCont:   "#FFDDB8",
  outline:      "#283044",
};

const GRADE_HEX: Record<string, string> = {
  A: "#10B981", B: "#06B6D4", C: "#F59E0B", D: "#EF4444", F: "#DC2626",
};
const GRADE_COLOR: Record<string, string> = {
  A: "text-emerald-400", B: "text-cyan-400", C: "text-amber-400", D: "text-red-400", F: "text-red-500",
};
const GRADE_LABEL: Record<string, string> = {
  A: "Excellent Work!", B: "Solid Foundation", C: "Good Progress", D: "Keep Practicing", F: "Needs Work",
};

const ROLE_LABELS: Record<string, string> = {
  frontend: "Frontend Developer", backend: "Backend Developer",
  fullstack: "Full Stack Developer", systemdesign: "System Design",
  hr: "HR & Behavioral", dsa: "Data Structures & Algorithms",
};

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const scoreToPercent = (s: number | null) => s !== null ? Math.round(s * 10) : 0;

const scoreColor = (s: number | null) =>
  s === null ? "#94A3B8" : s >= 8 ? "#10B981" : s >= 6 ? "#06B6D4" : s >= 4 ? "#F59E0B" : "#EF4444";

const token = () =>
  typeof window !== "undefined"
    ? (JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "")
    : "";

/* ── Score ring component ─────────────────────────────────────────── */
function ScoreRing({ pct, grade, loading }: { pct: number; grade: string; loading: boolean }) {
  const r = 44, cx = 2 * Math.PI * r;
  const gradeHex = GRADE_HEX[grade] ?? "#94A3B8";
  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: 112, height: 112 }}>
      <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke={C.surfaceHigh} strokeWidth="9" />
        <circle cx="56" cy="56" r={r} fill="none"
          stroke={loading ? C.surfaceHigh : gradeHex}
          strokeWidth="9" strokeLinecap="round"
          strokeDasharray={cx}
          strokeDashoffset={loading ? cx : cx * (1 - pct / 100)}
          style={{ transition: "stroke-dashoffset 1s ease, stroke 0.4s" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {loading
          ? <Loader2 className="w-5 h-5 animate-spin" style={{ color: C.primary }} />
          : <>
              <span className="text-2xl font-black leading-none tabular-nums" style={{ color: gradeHex }}>{pct}</span>
              <span className={`text-sm font-black leading-none ${GRADE_COLOR[grade] ?? "text-slate-400"}`}>{grade}</span>
            </>
        }
      </div>
    </div>
  );
}

/* ── Question card ────────────────────────────────────────────────── */
function QuestionCard({ answer, index, isCoding }: { answer: Answer; index: number; isCoding?: boolean }) {
  const pct = scoreToPercent(answer.score);
  const sc  = scoreColor(answer.score);
  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: C.surfaceMid, borderColor: C.outline }}>
      {/* Card header */}
      <div className="flex items-center justify-between px-5 py-3 border-b"
        style={{ background: C.surfaceLow, borderColor: C.outline }}>
        <span className="text-xs font-bold tracking-widest uppercase text-slate-500">
          Question {index + 1}
        </span>
        <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full"
          style={{ background: `${sc}22`, color: sc }}>
          {pct} / 100
        </span>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {/* Question */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.accentSoft }}>
            Question
          </span>
          <div className="max-h-64 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            {isCoding
              ? <MarkdownQuestion content={answer.question} />
              : <p className="text-sm font-bold text-white leading-relaxed">{answer.question}</p>
            }
          </div>
        </div>

        {/* Answer */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your Answer</span>
          <p className="text-sm text-slate-300 leading-relaxed">
            {answer.answer || <span className="italic text-slate-600">No answer provided</span>}
          </p>
        </div>

        {/* Strengths + Missing */}
        {(answer.strengths?.length > 0 || answer.improvements?.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {answer.strengths?.length > 0 && (
              <div className="rounded-lg p-3 flex flex-col gap-2"
                style={{ background: `${C.successCont}99`, border: `1px solid ${C.success}22` }}>
                <span className="text-xs font-bold" style={{ color: C.onSuccessCont }}>
                  ✓ Strengths
                </span>
                <ul className="flex flex-col gap-1">
                  {answer.strengths.map(s => (
                    <li key={s} className="text-xs leading-relaxed" style={{ color: C.onSuccessCont }}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {answer.improvements?.length > 0 && (
              <div className="rounded-lg p-3 flex flex-col gap-2"
                style={{ background: `${C.warnCont}cc`, border: `1px solid #F59E0B22` }}>
                <span className="text-xs font-bold" style={{ color: C.onWarnCont }}>
                  △ Missing
                </span>
                <ul className="flex flex-col gap-1">
                  {answer.improvements.map(s => (
                    <li key={s} className="text-xs leading-relaxed" style={{ color: C.onWarnCont }}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* AI Feedback */}
        {answer.feedback && (
          <div className="flex flex-col gap-1.5 pt-3 border-t" style={{ borderColor: `${C.outline}80` }}>
            <span className="text-xs font-semibold" style={{ color: C.accentSoft }}>AI Feedback</span>
            <ul className="flex flex-col gap-1.5">
              {answer.feedback.split('\n').filter(Boolean).map((line, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-400 leading-relaxed">
                  <span style={{ color: C.accent }} className="shrink-0 mt-0.5">•</span>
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

/* ── Skeleton ─────────────────────────────────────────────────────── */
function Skeleton({ w = "100%", h = 12 }: { w?: string; h?: number }) {
  return (
    <div className="rounded-full animate-pulse" style={{ width: w, height: h, background: C.surfaceHigh }} />
  );
}

/* ── Inner content ────────────────────────────────────────────────── */
function SummaryContent() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user, updateUser } = useAuthStore();
  const [session,   setSession]   = useState<Session | null>(null);
  const [aiSummary, setAISummary] = useState<AISummary | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [loadingAI,      setLoadingAI]      = useState(false);
  const [pdfLoading,     setPdfLoading]     = useState(false);
  const [error, setError] = useState("");

  const downloadPdf = async () => {
    if (!sessionId) return;
    setPdfLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/pdf/interview/${sessionId}`,
        { headers: { Authorization: `Bearer ${token()}` } }
      );
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `interview-report-${sessionId}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { alert("Could not generate PDF."); }
    finally { setPdfLoading(false); }
  };

  useEffect(() => {
    if (!sessionId) return;
    const headers = { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" };
    const API = process.env.NEXT_PUBLIC_API_URL;

    // Fetch fresh user plan alongside session
    fetch(`${API}/api/user/me`, { headers })
      .then(r => r.json())
      .then(u => { if (u?.plan) updateUser({ plan: u.plan, planExpiresAt: u.planExpiresAt }); })
      .catch(() => {});

    fetch(`${API}/api/interview/${sessionId}`, { headers })
      .then(r => r.json())
      .then((data: Session) => {
        setSession(data);
        setLoadingSession(false);
        setLoadingAI(true);
        return fetch(`${API}/api/interview/${sessionId}/summary`, { method: "POST", headers });
      })
      .then(r => r!.json())
      .then((s: AISummary) => { setAISummary(s); setLoadingAI(false); })
      .catch(() => { setError("Failed to load session."); setLoadingSession(false); setLoadingAI(false); });
  }, [sessionId]); // eslint-disable-line

  if (loadingSession) return (
    <div className="h-screen flex items-center justify-center" style={{ background: C.surface }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: C.primary }} />
    </div>
  );

  if (error || !session) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4"
      style={{ background: C.surface, color: "#F8FAFC" }}>
      <XCircle className="w-10 h-10 text-red-400" />
      <p className="text-slate-400">{error || "Session not found."}</p>
      <Link href="/dashboard" className="text-sm underline" style={{ color: C.accentSoft }}>Back to Dashboard</Link>
    </div>
  );

  const grade    = aiSummary?.overallGrade ?? "—";
  const avgScore = aiSummary?.avgScore ?? session.avgScore ?? 0;
  const avgPct   = scoreToPercent(avgScore as number);
  const totalQ   = session.totalQuestions ?? 5;
  const answered = session.answers?.length ?? 0;
  const roleLabel = ROLE_LABELS[session.role] || session.role;
  const endedDate = session.endedAt
    ? new Date(session.endedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "Today";

  const strongTopics = aiSummary?.strongTopics ?? [];
  const weakTopics   = aiSummary?.weakTopics   ?? [];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: C.surface, color: "#F8FAFC" }}>

      {/* Header */}
      <header className="sticky top-0 z-40 h-14 flex items-center justify-between px-4 md:px-6 gap-4 border-b shrink-0"
        style={{ background: `${C.surfaceLow}f5`, borderColor: `${C.outline}99`, backdropFilter: "blur(12px)" }}>
        <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center cta-glow" style={{ background: C.primary }}>
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-sm hidden sm:block">InterviewMentor AI</span>
        </Link>
        <span className="font-semibold text-white text-sm">My Sessions</span>
        <Link href="/dashboard/sessions"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors hover:border-slate-400 hover:text-white"
          style={{ background: C.surfaceMid, borderColor: C.outline, color: "#94A3B8" }}>
          <ArrowLeft className="w-3.5 h-3.5" />Back to Sessions
        </Link>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-6 py-6 flex flex-col gap-5">

        {/* ── Score hero card ── */}
        <div className="rounded-xl border p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5"
          style={{ background: C.surfaceMid, borderColor: C.outline }}>

          {/* Ring */}
          <ScoreRing pct={avgPct} grade={grade} loading={loadingAI} />

          {/* Middle info */}
          <div className="flex-1 flex flex-col gap-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold text-white">{roleLabel}</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
                style={{ background: C.warnCont, color: C.onWarnCont }}>
                {session.difficulty}
              </span>
            </div>
            <span className="text-xs text-slate-500">
              {endedDate} · {answered} Question{answered !== 1 ? "s" : ""}
            </span>

            {/* Topics */}
            {loadingAI ? (
              <div className="flex gap-2 flex-wrap mt-1">
                {[80, 100, 90].map(w => <Skeleton key={w} w={`${w}px`} h={22} />)}
              </div>
            ) : (strongTopics.length > 0 || weakTopics.length > 0) && (
              <div className="flex flex-wrap gap-2 mt-1">
                {strongTopics.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-600">Strong Topics</span>
                    {strongTopics.map(t => (
                      <span key={t} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: C.successCont, color: C.onSuccessCont }}>
                        <CheckCircle2 className="w-3 h-3" />{t}
                      </span>
                    ))}
                  </div>
                )}
                {weakTopics.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-600">Needs Work</span>
                    {weakTopics.map(t => (
                      <span key={t} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: C.warnCont, color: C.onWarnCont }}>
                        <AlertTriangle className="w-3 h-3" />{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right actions */}
          <div className="flex flex-col gap-2 shrink-0 self-start sm:self-center">
            <Link href="/dashboard/interview"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-semibold text-sm transition-all active:scale-95 hover:brightness-110 cta-glow"
              style={{ background: C.primary }}>
              <RefreshCw className="w-4 h-4" />Retake
            </Link>
            {user?.plan === "premium" ? (
              <button
                onClick={downloadPdf}
                disabled={pdfLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm border transition-all active:scale-95 disabled:opacity-60 disabled:cursor-wait"
                style={{ background: C.surfaceLow, borderColor: C.outline, color: "#F1F5F9" }}>
                {pdfLoading
                  ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</>
                  : <><FileDown className="w-4 h-4" />PDF Report</>}
              </button>
            ) : (
              <Link href="/dashboard/upgrade"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm border opacity-60"
                style={{ background: C.surfaceLow, borderColor: C.outline, color: "#94A3B8" }}>
                <Lock className="w-3.5 h-3.5" /><FileDown className="w-4 h-4" />PDF (Premium)
              </Link>
            )}
          </div>
        </div>

        {/* ── AI Session Summary ── */}
        <div className="rounded-xl border p-5 flex items-start gap-3"
          style={{ background: C.surfaceMid, borderColor: C.outline }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: C.primaryCont, color: C.onPrimaryCont }}>
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex flex-col gap-1 flex-1">
            <span className="text-sm font-bold text-white">AI Session Summary</span>
            {loadingAI ? (
              <div className="flex flex-col gap-1.5 mt-1">
                <Skeleton w="100%" h={12} /><Skeleton w="80%" h={12} /><Skeleton w="60%" h={12} />
              </div>
            ) : (
              <p className="text-sm text-slate-400 leading-relaxed">{aiSummary?.advice ?? "—"}</p>
            )}
          </div>
        </div>

        {/* ── Question-by-Question Review ── */}
        <div className="flex flex-col gap-4">
          <h2 className="text-base font-bold text-white">Question-by-Question Review</h2>

          {session.answers?.length === 0 && (
            <p className="text-sm text-slate-600 italic">No answers recorded for this session.</p>
          )}

          {session.answers
            ?.sort((a, b) => a.questionIndex - b.questionIndex)
            .map((answer) => (
              <QuestionCard
                key={answer.questionIndex}
                answer={answer}
                index={answer.questionIndex}
                isCoding={session.questionMeta?.[answer.questionIndex]?.type === "coding"}
              />
            ))}

          {/* Skipped questions */}
          {Array.from({ length: totalQ }, (_, i) => i)
            .filter(i => !session.answers?.find(a => a.questionIndex === i))
            .map(i => (
              <div key={i} className="rounded-xl border p-5 opacity-50"
                style={{ background: C.surfaceMid, borderColor: C.outline }}>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest uppercase text-slate-600">
                    Question {i + 1}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full text-slate-600 border"
                    style={{ borderColor: C.outline }}>Skipped</span>
                </div>
              </div>
            ))}
        </div>

        {/* ── CTAs ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-4">
          <Link href="/dashboard/interview"
            className="h-12 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.99] hover:brightness-110 cta-glow"
            style={{ background: C.primary }}>
            <Mic className="w-4 h-4" />Start New Interview
          </Link>
          <Link href="/dashboard/sessions"
            className="h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors border hover:border-slate-400 hover:text-white"
            style={{ background: C.surfaceMid, borderColor: C.outline, color: "#CBD5E1" }}>
            <ChevronRight className="w-4 h-4" />View All Sessions
          </Link>
        </div>

      </main>
    </div>
  );
}

/* ── Page export ──────────────────────────────────────────────────── */
export default function SummaryPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center" style={{ background: "#0F172A" }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#7C3AED" }} />
      </div>
    }>
      <SummaryContent />
    </Suspense>
  );
}
