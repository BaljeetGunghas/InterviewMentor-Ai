"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AudioLines, BarChart3, Bolt, Captions, CheckCircle2, Clock, Mic, MicOff, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AVATAR_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrCEiSwDhXWTsVUBgLN7buMNskKu4XU8Z9FQ4DuX12NezzxFtYcogmJYoiq642YN4py75BnwhM61kLZJ0lr_VIqVUWrrDkMlg5YvYJNmsNsypjyg6FOicbnRDNSW_BblcuuzGSKtpqaHKwRjT8pHxpQG6MiJUxtLtuo_voln8nxXoGjKx_C70LL3jiL19D0PYykXiMwF4PtrK4w1z6gK31_EOS3zzMyCaseDkCYAvWvCDHTFor1MxCRw90Kz52mp";

export function HeroSection() {
  const [micMuted, setMicMuted] = useState(false);

  return (
    <section className="hero-animated-bg relative overflow-hidden border-b border-slate-800/70">
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

        {/* Left Copy */}
        <div className="lg:col-span-5 flex flex-col items-start gap-6">
          <Badge className="rounded-full bg-[#3F008E]/60 border border-[#7C3AED]/40 text-purple-200 px-3.5 py-1.5 gap-2">
            <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
            AI-Powered Interview Practice
          </Badge>

          <h1 className="text-4xl md:text-[56px] md:leading-[64px] font-extrabold tracking-tight text-slate-50 text-balance">
            Ace Your Next Interview with an AI Mentor
          </h1>

          <p className="text-lg text-slate-300 text-pretty max-w-prose">
            Practice realistic AI-powered mock interviews with a lifelike interviewer that asks role-specific questions, transcribes your voice, and scores every answer in real time.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button size="lg" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow gap-2">
              Start Practicing Free
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Link href="#how-it-works"
              className="inline-flex items-center justify-center h-9 gap-1.5 px-5 rounded-lg border border-slate-700 bg-[#1E293B]/75 text-slate-100 text-sm font-medium hover:border-[#06B6D4] hover:text-[#4CD7F6] active:scale-95 transition-all">
              See How It Works
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-800/80 w-full text-sm font-semibold text-slate-300">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#06B6D4]" />Realistic AI Interviews</span>
            <span className="inline-flex items-center gap-1.5"><Bolt className="w-4 h-4 text-[#10B981]" />Instant Feedback</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#A476FF]" />Practice Anytime</span>
          </div>
        </div>

        {/* Right Mockup */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-[#1E293B]/90 backdrop-blur-md border border-slate-700/80 p-6 flex flex-col gap-4 shadow-2xl">
            {/* Top bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="text-sm font-semibold text-slate-100">Frontend Developer · Medium</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300 tabular-nums">Question 3 of 5</span>
                  <div className="flex items-center gap-1">
                    {[1,2,3].map(i => <span key={i} className="w-4 h-1.5 rounded-full bg-[#06B6D4]" />)}
                    {[4,5].map(i => <span key={i} className="w-4 h-1.5 rounded-full bg-slate-700" />)}
                  </div>
                </div>
                <Badge className="rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/50 gap-1.5 tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />Recording · 00:42
                </Badge>
              </div>
            </div>

            {/* Avatar */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-700/70 bg-[#131B2E]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={AVATAR_URL} alt="AI interviewer avatar" className="w-full h-60 md:h-72 object-cover object-top" />
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-[#0F172A]/85 backdrop-blur-md border border-slate-700 flex items-center gap-1.5">
                <AudioLines className="w-4 h-4 text-[#06B6D4]" />
                <span className="text-xs font-semibold text-slate-100">AI Mentor Speaking</span>
              </div>
              <div className="p-4 lg:p-5 bg-[#131B2E]/95 border-t border-slate-800 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#4CD7F6]">Current Interview Question</span>
                  <p className="text-lg font-semibold text-slate-50">&ldquo;How would you optimize re-renders in a large React dashboard?&rdquo;</p>
                </div>
                <Button size="icon" onClick={() => setMicMuted(p => !p)} aria-label="Toggle microphone"
                  className="w-12 h-12 rounded-full bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow shrink-0">
                  {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </Button>
              </div>
            </div>

            {/* Transcript */}
            <div className="rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300">
                  <Captions className="w-4 h-4 text-[#A476FF]" />Live Voice Transcription
                </span>
                <span className="text-xs font-semibold text-[#4CD7F6]">Listening...</span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed">
                &ldquo;First, I profile the component tree with React DevTools, colocate state closer to leaf nodes, and wrap expensive chart widgets with React.memo and useMemo...&rdquo;
              </p>
            </div>

            {/* Score + Feedback */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5 rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-300">Answer Score</span>
                  <BarChart3 className="w-4 h-4 text-[#10B981]" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-[#10B981] tabular-nums">92</span>
                  <span className="text-xs font-semibold text-slate-400 tabular-nums">/ 100</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-11/12 rounded-full bg-[#10B981]" />
                </div>
              </div>
              <div className="sm:col-span-7 rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                  <Sparkles className="w-4 h-4 text-[#06B6D4]" />AI Feedback
                </span>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Clear, structured answer. Great mention of state colocation—consider adding virtualized lists for large tables.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
