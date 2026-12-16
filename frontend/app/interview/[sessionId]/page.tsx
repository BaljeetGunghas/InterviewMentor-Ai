"use client";

import { Suspense, useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Code2, FileText, Lightbulb, Maximize2, Minimize2,
  List, Loader2, Mic, MicOff, PhoneOff, Send, SkipForward, Sparkles,
  TrendingUp, Trophy, XCircle, Clock, X, Radio, PanelRightOpen, PanelRightClose, StopCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useFeatureFlags }   from "@/hooks/useFeatureFlags";
import { useTTS }             from "@/hooks/useTTS";
import { useSpeechToText }    from "@/hooks/useSpeechToText";
import { useAnam }            from "@/hooks/useAnam";
import { MarkdownQuestion }   from "@/components/ui/MarkdownQuestion";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full bg-[#1a1a2e] flex items-center justify-center">
      <Loader2 className="w-5 h-5 text-slate-500 animate-spin" />
    </div>
  ),
});

/* ─── Types ─────────────────────────────────────────────────────────── */
type AnamState    = "speaking" | "listening" | "thinking" | "processing" | "evaluating" | "next";
type WorkspaceMode = "hidden" | "text" | "code" | "feedback";
type Stage        = "loading" | "streaming" | "question" | "submitting" | "feedback" | "ending" | "summary";

interface Evaluation { score: number; feedback: string; strengths: string[]; improvements: string[]; keywords: string[]; }
interface Persona    { name: string; avatar: string; gender: string; personaId: string; avatarId?: string; imageUrl?: string; videoUrl?: string | null; }
interface Session    { _id: string; role: string; difficulty: string; questions: string[]; answers: { questionIndex: number; score: number; answer: string }[]; questionMeta?: { type: string; skill: string }[]; status: string; currentIndex: number; totalQuestions: number; createdAt?: string; }
interface Summary    { overallGrade: string; strongTopics: string[]; weakTopics: string[]; advice: string; avgScore: number; }

/* Design tokens from Stitch spec */
const C = {
  surface:      "#0F172A",
  surfaceLow:   "#131B2E",
  surfaceMid:   "#1E293B",
  surfaceHigh:  "#283044",
  primary:      "#7C3AED",
  primarySoft:  "#A476FF",
  primaryCont:  "#3F008E",
  onPrimaryCont:"#EADDFF",
  accent:       "#06B6D4",
  accentSoft:   "#4CD7F6",
  accentCont:   "#003640",
  onAccentCont: "#D8F6FF",
  success:      "#10B981",
  successCont:  "#003824",
  onSuccessCont:"#6FFBBE",
  warnCont:     "#472A00",
  onWarnCont:   "#FFDDB8",
  outline:      "#283044",
};

const ANAM_STATES: Record<AnamState, { label: string; wave: boolean; bg: string; fg: string; withName?: boolean }> = {
  speaking:   { label: "is speaking",        wave: true,  bg: C.accentCont,   fg: C.onAccentCont,  withName: true },
  listening:  { label: "is listening",       wave: true,  bg: C.successCont,  fg: C.onSuccessCont, withName: true },
  thinking:   { label: "is thinking…",       wave: false, bg: C.primaryCont,  fg: C.onPrimaryCont, withName: true },
  processing: { label: "Processing answer…", wave: false, bg: C.primaryCont,  fg: C.onPrimaryCont },
  evaluating: { label: "Evaluating…",        wave: false, bg: C.warnCont,     fg: C.onWarnCont },
  next:       { label: "Asking next…",       wave: true,  bg: C.accentCont,   fg: C.onAccentCont },
};

const GRADE_COLOR: Record<string, string> = {
  A: "text-emerald-400", B: "text-cyan-400", C: "text-amber-400", D: "text-red-400", F: "text-red-500",
};
const CODE_LANGS = ["javascript", "typescript", "python", "java", "cpp", "go", "rust"];

const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token ?? "";
const api = (path: string, opts?: RequestInit) =>
  fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}`, ...opts?.headers },
  });

/* ─── Waveform ──────────────────────────────────────────────────────── */
function Waveform({ color = "#4CD7F6" }: { color?: string }) {
  return (
    <div className="flex items-center gap-0.5 h-4" aria-hidden="true">
      {[12, 16, 10, 14].map((h, i) => (
        <span key={i} className="wave-bar w-0.5 rounded-full" style={{ height: h, backgroundColor: color }} />
      ))}
    </div>
  );
}

/* ─── Score Ring ────────────────────────────────────────────────────── */
function ScoreRing({ score }: { score: number }) {
  const r = 22, c = 2 * Math.PI * r;
  const color = score >= 8 ? "#10B981" : score >= 6 ? "#F59E0B" : "#EF4444";
  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      <svg className="absolute inset-0 -rotate-90" width="48" height="48">
        <circle cx="24" cy="24" r={r} fill="none" stroke="#1E293B" strokeWidth="3" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 10)} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.9s ease" }} />
      </svg>
      <span className="text-sm font-bold text-white z-10">{score}</span>
    </div>
  );
}

/* ─── Wrapper ───────────────────────────────────────────────────────── */
export default function InterviewRoomPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center" style={{ background: C.surface }}>
        <div className="flex flex-col items-center gap-5">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/20 animate-ping" />
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/40 border-t-violet-500 animate-spin" />
          </div>
          <p className="text-slate-500 text-xs tracking-widest uppercase">Setting up your interview</p>
        </div>
      </div>
    }>
      <InterviewRoom />
    </Suspense>
  );
}

/* ─── Main ──────────────────────────────────────────────────────────── */
function InterviewRoom() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  useFeatureFlags();
  const { speak: ttsspeak, stop: stopTTS, speaking } = useTTS();
  const { initialize: anamInit, talk: anamTalk, stop: anamStop, ready: anamReady } = useAnam();

  /** Speak via Anam lip-sync first; fall back to TTS */
  const speak = useCallback(async (text: string, personaId?: string) => {
    const spoke = await anamTalk(text);
    if (!spoke) await ttsspeak(text, personaId);
  }, [anamTalk, ttsspeak]);

  const [stage,     setStage]    = useState<Stage>("loading");
  const [session,   setSession]  = useState<Session | null>(null);
  const [persona,   setPersona]  = useState<Persona | null>(null);
  const [qIndex,    setQIndex]   = useState(0);
  const [answer,    setAnswer]   = useState("");
  const [codeAns,   setCode]     = useState("// Write your solution here\n");
  const [codeLang,  setLang]     = useState("javascript");
  const [evalData,  setEval]     = useState<Evaluation | null>(null);
  const [summary,   setSummary]  = useState<Summary | null>(null);
  const [elapsed,   setElapsed]  = useState(0);
  const [hint,      setHint]     = useState("");
  const [hinting,   setHinting]  = useState(false);
  const [showHint,  setShowHint] = useState(false);
  const [error,     setError]    = useState("");
  const [workspace, setWorkspace]   = useState<WorkspaceMode>("hidden");
  const [expandedCode, setExpanded] = useState(false);
  const [anamState, setAnam]     = useState<AnamState>("thinking");

  /* Streaming state */
  const [streamedQ,    setStreamedQ]    = useState("");
  const [streaming,    setStreaming]    = useState(false);
  const [questionType, setQuestionType] = useState<string>("");
  const [skillArea,    setSkillArea]    = useState<string>("");

  /* Transcript */
  const [showTranscript, setShowTranscript] = useState(false);
  const [transcript, setTranscript] = useState<{ q: string; a?: string; score?: number; type?: string }[]>([]);
  const [openTranscriptIndex, setOpenTranscriptIndex] = useState<number | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const startTime        = useRef(Date.now());
  const timerRef         = useRef<ReturnType<typeof setInterval> | null>(null);
  const personaRef       = useRef<Persona | null>(null);
  const anamInitialized  = useRef(false);
  useEffect(() => { personaRef.current = persona; }, [persona]);

  const { listening, toggle: toggleMic, supported: micSupported } = useSpeechToText({
    onResult: (t) => setAnswer(t),
  });

  /* Timer */
  useEffect(() => {
    timerRef.current = setInterval(() =>
      setElapsed(Math.floor((Date.now() - startTime.current) / 1000)), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);
  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  /* Initialize Anam AFTER the interview room renders (video element is in the DOM) */
  useEffect(() => {
    if (
      anamInitialized.current ||
      !persona?.personaId ||
      stage === "loading" ||
      stage === "summary"
    ) return;
    anamInitialized.current = true;
    anamInit(persona.personaId, "anam-video-stream").catch(() => {});
  }, [persona?.personaId, stage, anamInit]);

  /* Sync Anam state */
  useEffect(() => {
    if (speaking)                   setAnam("speaking");
    else if (streaming)             setAnam("thinking");
    else if (stage === "question")  setAnam("listening");
    else if (stage === "submitting") setAnam("evaluating");
    else if (stage === "feedback")  setAnam("next");
    else                            setAnam("thinking");
  }, [speaking, streaming, stage]);

  /* ── Stream a question from SSE ─────────────────────────────────── */
  const streamQuestion = useCallback(async (index: number): Promise<string> => {
    setStreaming(true);
    setStreamedQ("");
    setStage("streaming");

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/interview/${sessionId}/stream-question?index=${index}`,
      { headers: { Authorization: `Bearer ${token()}` } }
    );

    if (!response.ok || !response.body) throw new Error("Failed to start question stream");

    const reader  = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullQ  = "";

    setStage("question");
    setTranscript(prev => {
      const updated = [...prev];
      if (!updated[index]) updated[index] = { q: "" };
      return updated;
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.chunk) {
            fullQ += data.chunk;
            setStreamedQ(fullQ);
            setTranscript(prev => {
              const updated = [...prev];
              updated[index] = { ...(updated[index] || {}), q: fullQ };
              return updated;
            });
          }
          if (data.done) {
            fullQ = data.question;
            setStreamedQ(fullQ);
            if (data.questionType) setQuestionType(data.questionType);
            if (data.skillArea)    setSkillArea(data.skillArea);
            setTranscript(prev => {
              const updated = [...prev];
              updated[index] = { ...(updated[index] || {}), q: fullQ, type: data.questionType };
              return updated;
            });
            setSession(s => {
              if (!s) return s;
              const qs = [...(s.questions || [])];
              qs[index] = fullQ;
              return { ...s, questions: qs };
            });
          }
          if (data.error) throw new Error(data.error);
        } catch { /* skip malformed line */ }
      }
    }

    setStreaming(false);
    return fullQ;
  }, [sessionId]);

  /* Load session + persona, then stream Q0 */
  useEffect(() => {
    (async () => {
      try {
        const [sRes, pRes] = await Promise.all([
          api(`/api/interview/${sessionId}`),
          api("/api/anam/random"),
        ]);
        const s: Session = await sRes.json();
        const p: Persona = await pRes.json();
        if (!sRes.ok) throw new Error((s as unknown as { message: string }).message);
        // Sync timer to actual session start time so refresh doesn't reset it
        if (s.createdAt) startTime.current = new Date(s.createdAt).getTime();
        setSession(s);
        setPersona(p);
        personaRef.current = p;
        const idx = s.currentIndex ?? 0;
        setQIndex(idx);

        // Rebuild transcript from cached session data
        if (s.questions?.length) {
          const answerMap = Object.fromEntries(
            (s.answers || []).map((a: { questionIndex: number; answer: string; score: number }) => [a.questionIndex, a])
          );
          const rebuilt = s.questions.map((q: string, i: number) => ({
            q,
            a:     answerMap[i]?.answer,
            score: answerMap[i]?.score,
            type:  s.questionMeta?.[i]?.type,
          }));
          setTranscript(rebuilt);
        }

        // If question already cached (resumed session), use it; else stream
        const cached = s.questions?.[idx];
        if (cached) {
          setStreamedQ(cached);
          setStage("question");
          await speak(cached, p.personaId);
        } else {
          const q = await streamQuestion(idx);
          if (q) await speak(q, p.personaId);
        }
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to load session");
        setStage("question");
        setStreaming(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  /* Get hint */
  const getHint = useCallback(async () => {
    if (!session || hint) { setShowHint(h => !h); return; }
    setHinting(true);
    try {
      const res = await api("/api/interview/hint", {
        method: "POST",
        body: JSON.stringify({ question: session.questions[qIndex] || streamedQ, role: session.role, difficulty: session.difficulty }),
      });
      const d = await res.json();
      setHint(d.hint || "No hint available.");
      setShowHint(true);
    } catch { setHint("Could not load hint."); setShowHint(true); }
    finally { setHinting(false); }
  }, [session, qIndex, hint, streamedQ]);

  /* Submit */
  const submitAnswer = useCallback(async () => {
    if (!session) return;
    const finalAnswer = workspace === "code" ? codeAns : answer;
    if (!finalAnswer.trim()) return;
    stopTTS(); setWorkspace("hidden");
    setStage("submitting"); setAnam("evaluating");
    try {
      const res = await api(`/api/interview/${sessionId}/answer`, {
        method: "POST",
        body: JSON.stringify({ answer: finalAnswer.trim(), questionIndex: qIndex }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setEval(data.evaluation);
      setStage("feedback"); setWorkspace("feedback"); setAnam("next");
      setTranscript(prev => {
        const updated = [...prev];
        const q = session.questions[qIndex] || streamedQ;
        const existing = updated.findIndex((_, i) => i === qIndex);
        if (existing >= 0) updated[existing] = { q, a: finalAnswer.trim(), score: data.evaluation.score };
        else updated.push({ q, a: finalAnswer.trim(), score: data.evaluation.score });
        return updated;
      });
      setTimeout(() => transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submit failed");
      setStage("question"); setAnam("listening");
    }
  }, [answer, codeAns, workspace, session, sessionId, qIndex, stopTTS]);

  /* Next question */
  const nextQuestion = useCallback(async () => {
    if (!session) return;
    const next = qIndex + 1;
    if (next >= (session.totalQuestions ?? session.questions.length)) { endSession(); return; }
    setQIndex(next); setAnswer(""); setCode("// Write your solution here\n");
    setEval(null); setHint(""); setShowHint(false); setError("");
    setWorkspace("hidden"); setStage("question"); setAnam("thinking");

    const cached = session.questions?.[next];
    try {
      if (cached) {
        setStreamedQ(cached);
        await speak(cached, personaRef.current?.personaId);
      } else {
        const q = await streamQuestion(next);
        if (q) await speak(q, personaRef.current?.personaId);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load next question");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIndex, session, streamQuestion, speak]);

  /* Skip */
  const skipQuestion = useCallback(() => {
    setAnswer(""); setCode("// Write your solution here\n");
    setHint(""); setShowHint(false); setWorkspace("hidden");
    nextQuestion();
  }, [nextQuestion]);

  /* End */
  const endSession = useCallback(async () => {
    if (!session) return;
    stopTTS(); anamStop(); setStage("ending"); setWorkspace("hidden");
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    try {
      const res  = await api(`/api/interview/${sessionId}/end`, {
        method: "POST", body: JSON.stringify({ duration: elapsed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      router.push(`/interview/${sessionId}/summary`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to end session");
      setStage("question");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, sessionId, elapsed]);

  const totalQ   = session?.totalQuestions ?? session?.questions?.length ?? 5;
  const qIndexSafe = Math.max(0, qIndex);
  /* Show streamed text during/after streaming; fallback to cached */
  const currentQ = streamedQ || session?.questions?.[qIndexSafe] || "";
  const isLast   = qIndexSafe + 1 >= totalQ;
  const finalAnswer = workspace === "code" ? codeAns : answer;
  const stateCfg = ANAM_STATES[anamState];
  const busy = stage === "loading" || stage === "streaming" || stage === "submitting";

  /* ── Loading ──────────────────────────────────────────────────────── */
  if (stage === "loading") return (
    <div className="h-screen flex items-center justify-center" style={{ background: C.surface }}>
      <div className="flex flex-col items-center gap-5">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-violet-500/20 animate-ping" />
          <div className="absolute inset-0 rounded-full border-2 border-violet-500/40 border-t-violet-500 animate-spin" />
        </div>
        <p className="text-slate-500 text-xs tracking-widest uppercase">Setting up your interview</p>
      </div>
    </div>
  );

  /* ── Summary — redirect handled in endSession ────────────────────── */
  if (stage === "summary") return (
    <div className="h-screen flex items-center justify-center" style={{ background: C.surface }}>
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: C.primary }} />
    </div>
  );

  /* ══════════════════════════════════════════════════════════════════
     INTERVIEW ROOM — Split layout: Avatar LEFT | Q&A RIGHT
  ══════════════════════════════════════════════════════════════════ */
  return (
    <div className="h-screen flex flex-col antialiased" style={{ background: C.surface, color: "#F8FAFC" }}>

      {/* ── HEADER ───────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 h-14 flex items-center justify-between px-4 lg:px-6 gap-4 border-b shrink-0"
        style={{ background: `${C.surfaceLow}f0`, borderColor: `${C.outline}99`, backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: C.primary }}>
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-sm hidden sm:block">InterviewMentor AI</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white tabular-nums">
            Q {qIndexSafe + 1}/{totalQ}
          </span>
          <div className="hidden md:flex items-center gap-1">
            {Array.from({ length: totalQ }).map((_, i) => (
              <span key={i} className="w-5 h-1.5 rounded-full transition-all"
                style={{ background: i <= qIndexSafe ? C.accent : C.surfaceHigh }} />
            ))}
          </div>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold tabular-nums"
            style={{ background: C.accentCont, color: C.onAccentCont }}>
            {Math.round((qIndexSafe / totalQ) * 100)}%
          </span>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-mono"
            style={{ background: C.surfaceMid, borderColor: `${C.outline}99`, color: C.accentSoft }}>
            <Clock className="w-3 h-3" /><span className="text-white">{fmt(elapsed)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setShowTranscript(v => !v)}
            className="w-8 h-8 rounded-lg border flex items-center justify-center transition-all hover:border-slate-500 active:scale-95"
            style={{ background: showTranscript ? C.primaryCont : C.surfaceMid, borderColor: showTranscript ? C.primarySoft : C.outline, color: showTranscript ? C.onPrimaryCont : "#94A3B8" }}
            title="Transcript">
            {showTranscript ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
          <button onClick={endSession} disabled={stage === "ending"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all hover:border-red-500/60 hover:text-red-400 active:scale-95 disabled:opacity-40"
            style={{ background: C.surfaceMid, borderColor: C.outline, color: "#CBD5E1" }}>
            {stage === "ending" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PhoneOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:block">End</span>
          </button>
        </div>
      </header>

      {/* ── BODY: LEFT avatar | RIGHT Q&A ────────────────────────── */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">

        {/* ════ LEFT — Avatar half ════════════════════════════════ */}
        <div className="w-full h-64 md:w-[42%] md:h-auto shrink-0 flex flex-col relative overflow-hidden border-b md:border-b-0 md:border-r"
          style={{
            background: C.surfaceLow,
            borderColor: `${C.outline}99`,
            boxShadow: anamState === "speaking"
              ? `inset 0 0 0 2px ${C.accent}99, inset 0 0 40px ${C.accent}22`
              : "none",
          }}>

          {/* Avatar media */}
          <div className="absolute inset-0">
            {/* Anam live lip-sync stream — always in DOM so SDK can attach */}
            <video id="anam-video-stream" autoPlay playsInline
              className="w-full h-full object-cover"
              style={{ objectPosition: "center 10%", display: anamReady ? "block" : "none" }} />

            {/* Idle video / image fallback shown until Anam is ready */}
            {!anamReady && (persona?.videoUrl ? (
              <video key={persona.videoUrl} src={persona.videoUrl} autoPlay loop muted playsInline
                className="w-full h-full object-cover" style={{ objectPosition: "center 10%" }} />
            ) : persona?.imageUrl || persona?.avatar ? (
              <Image src={persona.imageUrl || persona.avatar} alt={persona.name} fill
                className="object-cover" style={{ objectPosition: "center 10%" }} priority sizes="42vw" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-8xl font-black" style={{ color: C.primary }}>{persona?.name?.[0] ?? "?"}</span>
              </div>
            ))}
            {/* edge gradients */}
            <div className="absolute inset-x-0 top-0 h-20 pointer-events-none"
              style={{ background: `linear-gradient(to bottom, ${C.surfaceLow}cc, transparent)` }} />
            <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
              style={{ background: `linear-gradient(to top, ${C.surfaceLow}ee, transparent)` }} />
          </div>

          {/* Top: name + state */}
          <div className="relative z-10 p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
              style={{ background: `${C.surface}cc`, backdropFilter: "blur(12px)" }}>
              <span className="w-2 h-2 rounded-full" style={{ background: C.success }} />
              <span className="font-semibold text-white">{persona?.name ?? "Alex"}</span>
              <span className="text-slate-400">AI Interviewer</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full font-semibold transition-all"
              style={{
                background: `${stateCfg.bg}ee`, backdropFilter: "blur(12px)", color: stateCfg.fg,
                padding: anamState === "speaking" ? "7px 14px" : "5px 12px",
                fontSize: anamState === "speaking" ? "13px" : "11px",
                boxShadow: anamState === "speaking" ? `0 0 16px ${C.accent}66` : "none",
              }}>
              {stateCfg.wave ? <Waveform color={stateCfg.fg} /> : <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: stateCfg.fg }} />}
              <span>{stateCfg.withName ? `${persona?.name ?? "AI"} ${stateCfg.label}` : stateCfg.label}</span>
            </div>
          </div>

          {/* Bottom: mic controls */}
          <div className="relative z-10 mt-auto p-3 md:p-4 flex items-center justify-center gap-3"
            style={{ background: `linear-gradient(to top, ${C.surfaceLow} 60%, transparent)` }}>

            {/* Stop speaking — visible only while AI is speaking */}
            {speaking && (
              <button
                onClick={() => { stopTTS(); anamStop(); }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold transition-all active:scale-95 animate-pulse"
                style={{ background: "#3B0000", borderColor: "#EF444466", color: "#FCA5A5" }}>
                <StopCircle className="w-4 h-4" />
                Stop
              </button>
            )}

            {/* Mic controls — hidden while AI is speaking */}
            {!speaking && (
              <>
                {micSupported && (
                  <button onClick={toggleMic} disabled={busy} aria-label="Toggle microphone"
                    className="w-12 h-12 rounded-full flex items-center justify-center border transition-all active:scale-95 disabled:opacity-40"
                    style={{
                      background: listening ? C.accentCont : C.surfaceMid,
                      borderColor: listening ? C.accent : C.outline,
                      color: listening ? C.accentSoft : "#CBD5E1",
                      boxShadow: listening ? `0 0 20px ${C.accent}50` : "none",
                    }}>
                    {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}
                <button onClick={toggleMic} disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold transition-all active:scale-95 disabled:opacity-40"
                  style={{ background: C.accentCont, borderColor: `${C.accent}66`, color: C.onAccentCont }}>
                  <Radio className="w-4 h-4" />
                  {listening ? "Stop" : "Speak"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* ════ RIGHT — Question + Answer panel ══════════════════ */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0" style={{ background: C.surface }}>

          {/* Question section */}
          <div className="flex flex-col gap-3 p-4 border-b" style={{ borderColor: `${C.outline}60` }}>
            {/* Meta row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: C.primaryCont, color: C.onPrimaryCont }}>
                  Q {qIndexSafe + 1}/{totalQ}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
                  style={{ background: C.surfaceHigh, color: "#A3ABC4" }}>{session?.difficulty}</span>
                {questionType && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize"
                    style={{
                      background: questionType === "coding"    ? "#003824" :
                                  questionType === "behavioral"? "#2D1A00" :
                                  questionType === "design"    ? "#003640" :
                                  C.primaryCont,
                      color:      questionType === "coding"    ? "#6FFBBE" :
                                  questionType === "behavioral"? "#FFDDB8" :
                                  questionType === "design"    ? C.onAccentCont :
                                  C.onPrimaryCont,
                    }}>
                    {questionType === "coding" ? "💻 Coding" :
                     questionType === "behavioral" ? "🤝 Behavioral" :
                     questionType === "design" ? "🏗️ Design" :
                     questionType === "practical" ? "🔧 Practical" :
                     questionType === "scenario" ? "⚡ Scenario" :
                     "📚 Conceptual"}
                  </span>
                )}
              </div>
              {!streaming && stage === "question" && (
                <button onClick={getHint} disabled={hinting}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 transition-all hover:opacity-80 disabled:opacity-50"
                  style={{ background: `${C.warnCont}cc`, color: C.onWarnCont }}>
                  {hinting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Lightbulb className="w-3 h-3" />}
                  Hint
                </button>
              )}
            </div>

            {/* Question text */}
            {currentQ ? (
              <div className="max-h-[38vh] overflow-y-auto pr-1 scrollbar-thin">
                <MarkdownQuestion content={currentQ} />
                {streaming && <span className="inline-block w-0.5 h-[1em] bg-white/60 animate-pulse ml-0.5 align-text-bottom" />}
              </div>
            ) : (
              <p className="text-sm font-normal">
                <span className="flex items-center gap-2 text-slate-500">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />Generating question…
                </span>
              </p>
            )}

            {showHint && hint && (
              <div className="px-3 py-2 rounded-lg text-xs leading-relaxed border"
                style={{ background: `${C.warnCont}66`, borderColor: `${C.warnCont}`, color: C.onWarnCont }}>
                💡 {hint}
              </div>
            )}
          </div>

          {/* Answer / Feedback section — fills remaining height */}
          <div className="flex-1 flex flex-col overflow-hidden p-4 gap-3 min-h-0">

            {/* Feedback after submission */}
            {workspace === "feedback" && evalData && (
              <div className="rounded-xl border p-4 flex flex-col gap-3"
                style={{ background: C.surfaceMid, borderColor: `${C.outline}99` }}>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <ScoreRing score={evalData.score} />
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums"
                        style={{ background: C.successCont, color: C.onSuccessCont }}>
                        {evalData.score * 10} / 100
                      </span>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        {evalData.score >= 8 ? "Excellent!" : evalData.score >= 6 ? "Good answer" : "Needs improvement"}
                      </p>
                    </div>
                  </div>
                  <button onClick={nextQuestion}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-semibold text-sm active:scale-95 transition-all cta-glow"
                    style={{ background: C.primary }}>
                    {isLast ? <><Trophy className="w-4 h-4" />Finish</> : <>Next Question <ChevronRight className="w-4 h-4" /></>}
                  </button>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{evalData.feedback}</p>
                {evalData.keywords?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t" style={{ borderColor: `${C.outline}60` }}>
                    {evalData.keywords.map(k => (
                      <span key={k} className="px-2.5 py-0.5 rounded-full text-xs"
                        style={{ background: C.primaryCont, color: C.onPrimaryCont }}>{k}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Answer mode toggle */}
            {stage !== "feedback" && (
              <div className="flex items-center gap-2">
                <button disabled={busy}
                  onClick={() => setWorkspace(w => w === "text" ? "hidden" : "text")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
                  style={{
                    background: workspace === "text" ? C.primaryCont : C.surfaceMid,
                    borderColor: workspace === "text" ? C.primarySoft : C.outline,
                    color: workspace === "text" ? C.onPrimaryCont : "#A3ABC4",
                  }}>
                  <FileText className="w-3.5 h-3.5" />Text
                </button>
                <button disabled={busy}
                  onClick={() => setWorkspace(w => w === "code" ? "hidden" : "code")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
                  style={{
                    background: workspace === "code" ? C.accentCont : C.surfaceMid,
                    borderColor: workspace === "code" ? C.accent : C.outline,
                    color: workspace === "code" ? C.onAccentCont : "#A3ABC4",
                  }}>
                  <Code2 className="w-3.5 h-3.5" />Code
                </button>
                {workspace === "code" && (
                  <>
                    <select value={codeLang} onChange={e => setLang(e.target.value)}
                      className="rounded-full border px-3 py-1.5 text-xs focus:outline-none ml-1"
                      style={{ background: C.surfaceMid, borderColor: C.outline, color: "#CBD5E1" }}>
                      {CODE_LANGS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    <button
                      onClick={() => setExpanded(true)}
                      title="Expand editor"
                      className="ml-1 p-1.5 rounded-lg border transition-all hover:opacity-80"
                      style={{ background: C.surfaceMid, borderColor: C.outline, color: "#94A3B8" }}>
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {listening && (
                  <span className="flex items-center gap-1 text-xs text-red-400 ml-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />Recording…
                  </span>
                )}
              </div>
            )}

            {/* Text input */}
            {workspace === "text" && stage !== "feedback" && (
              <textarea value={answer} onChange={e => setAnswer(e.target.value)}
                placeholder="Type your response here… or use the mic on the left"
                className="flex-1 rounded-xl border px-4 py-3 text-sm placeholder-slate-600 resize-none focus:outline-none focus:border-violet-500 min-h-[120px]"
                style={{ background: C.surfaceMid, borderColor: C.outline, color: "#F8FAFC" }} />
            )}

            {/* Code editor */}
            {workspace === "code" && stage !== "feedback" && (
              <div className="flex-1 rounded-xl overflow-hidden min-h-[120px]">
                <MonacoEditor height="100%" language={codeLang} value={codeAns}
                  onChange={v => setCode(v ?? "")} theme="vs-dark"
                  options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 8 } }} />
              </div>
            )}

            {/* Mic answer preview when no editor open */}
            {workspace === "hidden" && stage !== "feedback" && answer && (
              <div className="flex-1 rounded-xl border px-4 py-3 text-sm overflow-y-auto"
                style={{ background: C.surfaceMid, borderColor: C.outline, color: "#CBD5E1" }}>
                <span className="text-xs text-slate-500 block mb-1">Voice transcript</span>
                {answer}
                {listening && <span className="inline-block w-0.5 h-4 bg-slate-400 animate-pulse ml-0.5 align-text-bottom" />}
              </div>
            )}

            {/* Submit row */}
            {stage !== "feedback" && (
              <div className="flex items-center gap-2 mt-auto pt-1">
                <button onClick={submitAnswer}
                  disabled={!finalAnswer.trim() || busy}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all active:scale-95 disabled:opacity-30 cta-glow"
                  style={{ background: C.primary }}>
                  {stage === "submitting"
                    ? <><Loader2 className="w-4 h-4 animate-spin" />Scoring…</>
                    : <><Send className="w-4 h-4" />Submit Answer</>}
                </button>
                <button onClick={skipQuestion} disabled={busy} title="Skip"
                  className="w-11 h-11 rounded-xl flex items-center justify-center border transition-all active:scale-95 hover:text-white disabled:opacity-40"
                  style={{ background: C.surfaceMid, borderColor: C.outline, color: "#64748B" }}>
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ════ TRANSCRIPT side panel ════════════════════════════ */}
        {showTranscript && (
          <aside className="fixed inset-0 z-50 flex flex-col md:static md:inset-auto md:z-auto md:w-72 md:shrink-0 md:border-l"
            style={{
              background: C.surfaceLow,
              borderColor: `${C.outline}99`,
              overflow: "hidden",
            }}>
            <div className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: `${C.outline}99`, flexShrink: 0 }}>
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Transcript</span>
              <button onClick={() => setShowTranscript(false)} className="text-slate-500 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-2 flex flex-col gap-1 scrollbar-thin"
              style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
              {transcript.length === 0 && (
                <p className="text-xs text-slate-600 text-center mt-8">Q&A will appear here.</p>
              )}
              {transcript.map((entry, i) => {
                const isOpen   = openTranscriptIndex === i;
                const isLiveQ  = i === qIndex;
                const hasScore = entry.score !== undefined;
                const scoreColor = hasScore
                  ? entry.score! >= 8 ? "#6FFBBE" : entry.score! >= 6 ? "#FFDDB8" : "#FCA5A5"
                  : null;
                const scoreBg = hasScore
                  ? entry.score! >= 8 ? "#003824" : entry.score! >= 6 ? "#472A00" : "#3B0000"
                  : null;

                return (
                  <div key={i} className="rounded-xl overflow-hidden border"
                    style={{ borderColor: isOpen ? `${C.primarySoft}50` : `${C.outline}80`,
                             background: isOpen ? `${C.primaryCont}40` : C.surfaceHigh }}>

                    {/* Accordion header — click to toggle */}
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:opacity-80 transition-opacity"
                      onClick={() => setOpenTranscriptIndex(isOpen ? null : i)}
                    >
                      <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                        style={{ background: C.accentCont, color: C.onAccentCont }}>
                        {i + 1}
                      </span>

                      <span className="flex-1 text-xs text-slate-300 line-clamp-2 leading-relaxed text-left">
                        {entry.q
                          ? entry.q.replace(/[*`#>_]/g, '').slice(0, 80) + (entry.q.length > 80 ? '…' : '')
                          : <span className="italic text-slate-600">generating…</span>
                        }
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasScore && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: scoreBg!, color: scoreColor! }}>
                            {entry.score}/10
                          </span>
                        )}
                        {isLiveQ && !entry.a && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 transition-transform duration-200"
                          style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }} />
                      </div>
                    </button>

                    {/* Accordion body */}
                    {isOpen && (
                      <div className="px-3 pb-3 flex flex-col gap-3 border-t scrollbar-thin"
                        style={{ borderColor: `${C.outline}60`, maxHeight: "260px", overflowY: "auto" }}>

                        {/* Full question in MD */}
                        <div className="pt-2">
                          <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
                            style={{ color: C.accentSoft }}>Question</div>
                          {entry.q
                            ? <MarkdownQuestion content={entry.q} />
                            : <span className="text-xs italic text-slate-600">generating…</span>
                          }
                        </div>

                        {/* Submitted answer */}
                        {entry.a && (
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5 text-slate-500">
                              Your Answer
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap">{entry.a}</p>
                          </div>
                        )}

                        {/* Live answer being typed */}
                        {!entry.a && isLiveQ && answer && (
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5 text-slate-500">
                              Your Answer
                            </div>
                            <p className="text-xs text-slate-500 italic leading-relaxed">
                              {answer}
                              {listening && <span className="inline-block w-1 h-3 bg-slate-500 animate-pulse ml-0.5 align-text-bottom" />}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={transcriptEndRef} />
            </div>
          </aside>
        )}
      </div>

      {/* ── Expanded code editor modal ───────────────────────────────── */}
      <AnimatePresence>
        {expandedCode && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-end pr-6"
            style={{ backdropFilter: "blur(6px)" }}
            initial={{ background: "rgba(0,0,0,0)" }}
            animate={{ background: "rgba(0,0,0,0.6)" }}
            exit={{ background: "rgba(0,0,0,0)" }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpanded(false)}
          >
            <motion.div
              className="flex flex-col rounded-2xl overflow-hidden shadow-2xl"
              style={{ width: "80%", height: "80%", background: "#0D1117", border: `1px solid ${C.outline}` }}
              initial={{ opacity: 0, x: 60, scale: 0.97 }}
              animate={{ opacity: 1, x: 0,  scale: 1    }}
              exit={{    opacity: 0, x: 60, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 320, damping: 30, mass: 0.8 }}
              onClick={e => e.stopPropagation()}
            >
              {/* Modal top bar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b shrink-0"
                style={{ background: C.surfaceLow, borderColor: C.outline }}>
                <div className="flex items-center gap-3">
                  <Code2 className="w-4 h-4" style={{ color: C.accent }} />
                  <span className="text-sm font-semibold text-slate-200">Code Editor</span>
                  <select value={codeLang} onChange={e => setLang(e.target.value)}
                    className="rounded-lg border px-3 py-1 text-xs focus:outline-none"
                    style={{ background: C.surfaceMid, borderColor: C.outline, color: "#CBD5E1" }}>
                    {CODE_LANGS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <button
                  onClick={() => setExpanded(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors hover:border-slate-500 hover:text-slate-200"
                  style={{ background: C.surfaceMid, borderColor: C.outline, color: "#94A3B8" }}>
                  <Minimize2 className="w-3.5 h-3.5" />Collapse
                </button>
              </div>

              {/* Full-height editor */}
              <div className="flex-1 overflow-hidden">
                <MonacoEditor
                  height="100%"
                  language={codeLang}
                  value={codeAns}
                  onChange={v => setCode(v ?? "")}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: true },
                    scrollBeyondLastLine: false,
                    padding: { top: 12 },
                    wordWrap: "on",
                    lineNumbers: "on",
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error toast */}
      {error && (
        <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-red-400 text-sm border border-red-500/30"
            style={{ background: `${C.surfaceMid}f0`, backdropFilter: "blur(8px)" }}>
            <XCircle className="w-4 h-4 shrink-0" />{error}
            <button onClick={() => setError("")} className="ml-2"><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
