import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

const FREE = ["3 interview sessions per month", "Basic AI feedback", "Essential interview roles", "Progress tracking"];
const PREMIUM = ["Unlimited interview sessions", "PDF interview reports", "Advanced and hard questions", "Priority support"];

export function PricingSection() {
  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-4 mb-12">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">Simple, Transparent Pricing</h2>
        <p className="text-lg text-slate-300 max-w-prose">Start with the Free Plan or upgrade for unlimited sessions and detailed PDF reports.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <Card className="h-full flex flex-col justify-between bg-[#1E293B]/80 backdrop-blur-md border-slate-800 hover:border-[#7C3AED]/50 hover:-translate-y-0.5 transition-all p-4">
          <div>
            <CardHeader className="gap-2">
              <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Free Plan</span>
              <div className="text-4xl font-extrabold text-slate-50 tabular-nums">₹0</div>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {FREE.map(item => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />{item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardFooter>
            <Link href="/signup" className="w-full">
              <Button variant="outline" className="w-full bg-slate-800 border-slate-700 text-slate-100 hover:border-[#7C3AED] active:scale-95 transition-all">
                Start Practicing Free
              </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="h-full flex flex-col justify-between bg-[#1E293B]/90 backdrop-blur-md border-[#7C3AED] cta-glow hover:-translate-y-0.5 transition-all p-4">
          <div>
            <CardHeader className="gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold uppercase tracking-wider text-[#4CD7F6]">Premium Plan</span>
                <Badge className="rounded-full bg-[#7C3AED] text-white">Most Popular</Badge>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-slate-50 tabular-nums">₹299</span>
                <span className="text-sm text-slate-400">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {PREMIUM.map(item => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0" />{item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardFooter>
            <Link href="/signup" className="w-full">
              <Button className="w-full bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white cta-glow">
                Upgrade to Premium
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
