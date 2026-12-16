import Link from "next/link";
import { BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center cta-glow">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <span className="font-bold text-base tracking-tight text-slate-50 hidden sm:block">InterviewMentor AI</span>
          <span className="font-bold text-base tracking-tight text-slate-50 sm:hidden">IM AI</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
          {["Features", "How It Works", "Pricing", "FAQ"].map((item) => (
            <Link
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
            >
              {item}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/login">
            <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800/60 px-3 sm:px-4">
              Login
            </Button>
          </Link>
          <Link href="/signup" className="hidden sm:block">
            <Button className="bg-[#7C3AED] hover:bg-[#8D4FFF] text-white cta-glow">
              Start Practicing Free
            </Button>
          </Link>
          <Link href="/signup" className="sm:hidden">
            <Button size="sm" className="bg-[#7C3AED] hover:bg-[#8D4FFF] text-white cta-glow text-xs px-3">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
