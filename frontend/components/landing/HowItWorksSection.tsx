import { ArrowDown, ArrowRight, ClipboardCheck, Mic, SlidersHorizontal } from "lucide-react";

const STEPS = [
  { step: "01", title: "Choose Your Interview", description: "Select your role, difficulty, and number of questions.", icon: SlidersHorizontal, badge: "bg-[#3F008E] text-purple-200", iconColor: "text-[#A476FF]" },
  { step: "02", title: "Interview with AI", description: "Answer realistic interview questions using your voice.", icon: Mic, badge: "bg-cyan-950 text-[#4CD7F6]", iconColor: "text-[#4CD7F6]" },
  { step: "03", title: "Get Feedback & Improve", description: "Receive scores, feedback, strengths, and improvement suggestions.", icon: ClipboardCheck, badge: "bg-emerald-950 text-emerald-200", iconColor: "text-[#10B981]" },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-[#131B2E]/70 border-y border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">How It Works</h2>
          <p className="text-lg text-slate-300 max-w-prose">Go from setup to actionable feedback in three connected steps.</p>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4">
          {STEPS.map(({ step, title, description, icon: Icon, badge, iconColor }, idx) => (
            <div key={step} className="contents">
              <div className="flex-1 flex flex-col gap-4 p-6 rounded-2xl bg-[#1E293B]/80 backdrop-blur-md border border-slate-800 hover:border-slate-700 transition-colors">
                <div className="flex items-center justify-between">
                  <span className={`px-3.5 py-1.5 rounded-full text-base font-bold tabular-nums ${badge}`}>{step}</span>
                  <Icon className={`w-6 h-6 ${iconColor}`} />
                </div>
                <h3 className="text-xl font-semibold text-slate-50">{title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{description}</p>
              </div>
              {idx < STEPS.length - 1 && (
                <div className="flex items-center justify-center text-[#06B6D4] shrink-0 py-1 lg:py-0" aria-hidden="true">
                  <ArrowRight className="w-6 h-6 hidden lg:block" />
                  <ArrowDown className="w-6 h-6 lg:hidden" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
