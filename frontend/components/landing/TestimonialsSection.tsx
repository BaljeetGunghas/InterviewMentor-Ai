import { Quote } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const TESTIMONIALS = [
  { initials: "RS", name: "Rahul S.", role: "Software Engineer (Sample)", quote: "Practicing out loud with the AI interviewer helped me structure my system design answers clearly.", avatarBg: "bg-[#3F008E] text-purple-200" },
  { initials: "PM", name: "Priya M.", role: "Frontend Developer (Sample)", quote: "Seeing the live transcript and instant score breakdown right after each question made practice focused.", avatarBg: "bg-cyan-950 text-cyan-200" },
  { initials: "AK", name: "Arjun K.", role: "CS Graduate (Sample)", quote: "Reviewing my previous sessions on the dashboard showed me exactly which topics to revisit.", avatarBg: "bg-emerald-950 text-emerald-200" },
];

export function TestimonialsSection() {
  return (
    <section className="bg-[#131B2E]/70 border-y border-slate-800/70">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col items-center text-center gap-2 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">Loved by Candidates Landing Offers</h2>
          <p className="text-sm text-slate-400">Sample candidate feedback shown for layout preview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TESTIMONIALS.map(({ initials, name, role, quote, avatarBg }) => (
            <Card key={name} className="h-full flex flex-col justify-between bg-[#1E293B]/75 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/40 hover:-translate-y-0.5 transition-all">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-semibold text-slate-400">Sample Review</span>
                <Quote className="w-4 h-4 text-[#A476FF]" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-100 leading-relaxed">&ldquo;{quote}&rdquo;</p>
              </CardContent>
              <CardFooter className="gap-3 pt-4 border-t border-slate-800/80">
                <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${avatarBg}`}>{initials}</div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-50">{name}</span>
                  <span className="text-xs text-slate-400">{role}</span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
