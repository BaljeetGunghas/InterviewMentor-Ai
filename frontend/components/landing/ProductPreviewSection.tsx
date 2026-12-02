import { ArrowRight, AudioLines, Mic, Pause } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AVATAR_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrCEiSwDhXWTsVUBgLN7buMNskKu4XU8Z9FQ4DuX12NezzxFtYcogmJYoiq642YN4py75BnwhM61kLZJ0lr_VIqVUWrrDkMlg5YvYJNmsNsypjyg6FOicbnRDNSW_BblcuuzGSKtpqaHKwRjT8pHxpQG6MiJUxtLtuo_voln8nxXoGjKx_C70LL3jiL19D0PYykXiMwF4PtrK4w1z6gK31_EOS3zzMyCaseDkCYAvWvCDHTFor1MxCRw90Kz52mp";

export function ProductPreviewSection() {
  return (
    <section id="product-preview" className="bg-[#131B2E]/70 border-t border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">Inside the AI Interview Room</h2>
          <p className="text-lg text-slate-300 max-w-prose">
            See the exact workspace you enter after clicking Start Practicing Free—live voice transcription, mic controls, and real-time answer evaluation side by side.
          </p>
        </div>

        <div className="rounded-3xl bg-[#1E293B]/85 backdrop-blur-md border border-slate-700/80 p-6 lg:p-8 shadow-2xl flex flex-col gap-6">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base text-slate-50">System Design · Hard</span>
              <Badge className="rounded-full bg-cyan-950/70 border border-[#06B6D4]/30 text-[#4CD7F6]">Voice Mode Active</Badge>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-300 tabular-nums">Progress: 3 of 5 Questions</span>
              <div className="flex items-center gap-1">
                {[1,2,3].map(i => <span key={i} className="w-5 h-2 rounded-full bg-[#7C3AED]" />)}
                {[4,5].map(i => <span key={i} className="w-5 h-2 rounded-full bg-slate-800" />)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left panel */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#131B2E]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={AVATAR_URL} alt="AI interviewer in the interview room" className="w-full h-60 md:h-72 object-cover object-top" />
                <div className="absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="px-3 py-1.5 rounded-full bg-[#0F172A]/90 backdrop-blur-md border border-slate-700 flex items-center gap-1.5">
                    <AudioLines className="w-4 h-4 text-[#06B6D4]" />
                    <span className="text-xs font-semibold text-slate-100">AI Mentor Speaking</span>
                  </div>
                  <Badge className="rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/50 gap-1.5 tabular-nums">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />Recording · 01:14
                  </Badge>
                </div>
                <div className="p-4 lg:p-5 bg-[#131B2E]/95 border-t border-slate-800 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#4CD7F6]">Interview Question #3</span>
                  <p className="font-semibold text-lg text-slate-50">&ldquo;Design a rate limiter for a distributed API gateway handling 50k requests per second.&rdquo;</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#131B2E]/90 border border-slate-800 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-300">Live Speech Transcription</span>
                  <span className="text-xs font-semibold text-[#10B981] tabular-nums">Capturing Audio</span>
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  &ldquo;I would use a token bucket algorithm backed by Redis with atomic Lua scripts so multiple gateway nodes share consistent rate counters without race conditions.&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#131B2E]/90 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Button size="sm" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white gap-1.5">
                    <Mic className="w-4 h-4" />Mic On
                  </Button>
                  <Button size="sm" variant="outline" className="bg-slate-800 border-slate-700 text-slate-100 active:scale-95 gap-1.5">
                    <Pause className="w-4 h-4" />Pause
                  </Button>
                </div>
                <Button size="sm" variant="outline" className="bg-slate-800 border-slate-700 text-slate-100 active:scale-95 gap-1.5">
                  Submit Answer <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Right panel */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 p-6 rounded-2xl bg-[#131B2E]/90 border border-slate-800">
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-400">Answer Evaluation</span>
                    <h3 className="text-xl font-semibold text-slate-50">Real-Time Feedback</h3>
                  </div>
                  <span className="text-4xl font-bold text-[#10B981] tabular-nums">88</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#10B981]">Strengths</span>
                  <p className="text-sm text-slate-300">Strong choice of token bucket + Redis Lua scripts to guarantee atomic updates across distributed nodes.</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#F59E0B]">Improvement Suggestion</span>
                  <p className="text-sm text-slate-300">Address Redis failover behavior—explain whether the gateway fails open or closed during a cache outage.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 pt-4 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">Technical Accuracy</span><span className="text-slate-100 tabular-nums">90%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full w-11/12 rounded-full bg-[#06B6D4]" /></div>
                <div className="flex items-center justify-between text-xs font-semibold pt-1">
                  <span className="text-slate-400">Communication Clarity</span><span className="text-slate-100 tabular-nums">86%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden"><div className="h-full w-10/12 rounded-full bg-[#A476FF]" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
