"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Clock, Loader2, Mic, Shield, Sparkles, Zap } from "lucide-react";
import { useRoles } from "@/hooks/useRoles";

const DIFFICULTIES = [
  { value: "easy",   label: "Easy",   color: "text-[#10B981] border-[#10B981]/40 bg-[#10B981]/10", desc: "Fundamentals & basics" },
  { value: "medium", label: "Medium", color: "text-[#F59E0B] border-[#F59E0B]/40 bg-[#F59E0B]/10", desc: "Real interview level" },
  { value: "hard",   label: "Hard",   color: "text-red-400 border-red-500/40 bg-red-500/10",        desc: "Senior / FAANG level" },
];

const COUNTS = [5, 10, 15];

export default function NewInterviewPage() {
  return <Suspense><NewInterviewForm /></Suspense>;
}

function NewInterviewForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { roles }    = useRoles();

  const [role, setRole]       = useState(searchParams.get("role") || "fullstack");
  const [difficulty, setDiff] = useState(searchParams.get("diff") || "medium");

  // Sync when navigating to this page with different query params (client-side nav)
  useEffect(() => {
    const r = searchParams.get("role");
    const d = searchParams.get("diff");
    if (r) setRole(r);
    if (d) setDiff(d);
  }, [searchParams]);
  const [count, setCount]     = useState(5);
  const [loading, setLoading] = useState(false);

  const selectedRole = roles.find(r => r.value === role) ?? { label: "Full Stack", description: "" };
  const selectedDiff = DIFFICULTIES.find(d => d.value === difficulty)!;

  const start = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/interview/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role, difficulty, totalQuestions: count }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      router.push(`/interview/${data.sessionId}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-50">New Interview</h2>
        <p className="text-slate-400 mt-1 text-sm">Configure your session and start practicing.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">

        {/* Left 2/3: config */}
        <div className="xl:col-span-2 flex flex-col gap-5">

          {/* Role */}
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-100">Select Role</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {roles.map((r) => (
                <button key={r.value} onClick={() => setRole(r.value)}
                  className={`flex flex-col gap-1 text-left px-4 py-3 rounded-xl border transition-all
                    ${role === r.value
                      ? "bg-[#7C3AED]/15 border-[#7C3AED] text-slate-50"
                      : "bg-[#0F172A]/60 border-slate-700 text-slate-300 hover:border-slate-500"}`}>
                  <span className="text-sm font-semibold">{r.icon} {r.label}</span>
                  <span className="text-xs text-slate-500">{r.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-100">Difficulty</h3>
            <div className="grid grid-cols-3 gap-3">
              {DIFFICULTIES.map((d) => (
                <button key={d.value} onClick={() => setDiff(d.value)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-sm font-semibold transition-all
                    ${difficulty === d.value ? d.color : "bg-[#0F172A]/60 border-slate-700 text-slate-400 hover:border-slate-500"}`}>
                  <span>{d.label}</span>
                  <span className="text-xs font-normal opacity-70">{d.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Count */}
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-slate-100">Number of Questions</h3>
            <div className="grid grid-cols-3 gap-3">
              {COUNTS.map((c) => (
                <button key={c} onClick={() => setCount(c)}
                  className={`py-3 rounded-xl border text-sm font-semibold transition-all
                    ${count === c
                      ? "bg-[#7C3AED]/15 border-[#7C3AED] text-[#A476FF]"
                      : "bg-[#0F172A]/60 border-slate-700 text-slate-400 hover:border-slate-500"}`}>
                  {c} Questions
                  <div className="text-xs font-normal text-slate-500 mt-0.5">~{c * 3} min</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1/3: summary + tips */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-5">
            <h3 className="text-sm font-semibold text-slate-100">Session Summary</h3>
            <div className="flex flex-col gap-0">
              {[
                { label: "Role",       value: selectedRole.label },
                { label: "Difficulty", value: selectedDiff.label },
                { label: "Questions",  value: String(count) },
                { label: "Duration",   value: `~${count * 3} min` },
              ].map(({ label, value }, i, arr) => (
                <div key={label} className={`flex items-center justify-between py-3 ${i < arr.length - 1 ? "border-b border-slate-800" : ""}`}>
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className="text-sm font-semibold text-slate-100">{value}</span>
                </div>
              ))}
            </div>
            <button onClick={start} disabled={loading}
              className="w-full h-12 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 transition-all text-white font-semibold flex items-center justify-center gap-2 cta-glow">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
              {loading ? "Starting..." : "Start Interview"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-5 flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tips</h3>
            {[
              { icon: Mic,    text: "Speak clearly — voice is transcribed live" },
              { icon: Clock,  text: "Take a moment to think before answering" },
              { icon: Zap,    text: "Be concise and structured" },
              { icon: Shield, text: "It's okay to say what you don't know" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-2.5">
                <Icon className="w-3.5 h-3.5 text-[#06B6D4] shrink-0 mt-0.5" />
                <span className="text-xs text-slate-400">{text}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#7C3AED]/10 border border-[#7C3AED]/30 p-4 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#A476FF] shrink-0 mt-0.5" />
            <p className="text-xs text-slate-300">AI avatar + live voice transcription + real-time scoring after every answer.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
