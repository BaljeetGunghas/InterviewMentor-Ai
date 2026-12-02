import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  return (
    <section className="hero-animated-bg border-t border-slate-800/70">
      <div className="max-w-4xl mx-auto px-6 py-20 text-center flex flex-col items-center gap-6">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-balance">
          Your Next Interview Starts Here
        </h2>
        <p className="text-lg text-slate-300 max-w-prose text-pretty">
          Practice smarter, improve your confidence, and prepare for your next opportunity.
        </p>
        <Link href="/signup">
          <Button size="lg" className="bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow gap-2">
            Start Practicing Free
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
