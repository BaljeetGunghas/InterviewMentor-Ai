import { Bolt, Bot, Code2, Mic, SlidersHorizontal, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  { title: "AI Avatar Interviewer", description: "Practice with a lifelike AI interviewer that asks realistic, adaptive follow-up questions.", icon: Bot, accent: "bg-[#3F008E]/60 border-[#7C3AED]/30 text-[#A476FF]" },
  { title: "Voice-Based Interviews", description: "Speak your answers naturally with live voice transcription—no typing required.", icon: Mic, accent: "bg-cyan-950/60 border-[#06B6D4]/30 text-[#4CD7F6]" },
  { title: "Instant AI Feedback", description: "Get immediate answer scores, key strengths, and targeted improvement suggestions.", icon: Bolt, accent: "bg-emerald-950/60 border-[#10B981]/30 text-emerald-300" },
  { title: "Role-Specific Questions", description: "Tailored prompts for Frontend, Backend, Full Stack, System Design, and Behavioral rounds.", icon: Code2, accent: "bg-[#3F008E]/60 border-[#7C3AED]/30 text-[#A476FF]" },
  { title: "Progress Dashboard", description: "Review past sessions, track score trends over time, and spot weak areas fast.", icon: TrendingUp, accent: "bg-cyan-950/60 border-[#06B6D4]/30 text-[#4CD7F6]" },
  { title: "Flexible Practice", description: "Choose your difficulty and question count—practice quick warm-ups or full rounds anytime.", icon: SlidersHorizontal, accent: "bg-amber-950/60 border-[#F59E0B]/30 text-amber-300" },
];

export function FeaturesSection() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-4 mb-12">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-balance">
          Everything You Need to Master Every Interview
        </h2>
        <p className="text-lg text-slate-300 max-w-prose text-pretty">
          Focused tools for realistic voice practice, instant feedback, and measurable progress.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {FEATURES.map(({ title, description, icon: Icon, accent }) => (
          <Card key={title} className="h-full bg-[#1E293B]/75 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/60 hover:-translate-y-1 transition-transform duration-150">
            <CardHeader className="flex-row items-center gap-4 space-y-0">
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-6 h-6" />
              </div>
              <CardTitle className="text-lg text-slate-50">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-300 leading-relaxed">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
