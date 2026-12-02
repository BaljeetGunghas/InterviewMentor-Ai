"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Sparkles, XCircle } from "lucide-react";

interface PlanFeature { label: string; included: boolean; }
interface Plan {
  _id: string;
  name: string;
  displayName: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  badge: string;
  isPopular: boolean;
  features: PlanFeature[];
}

export function PricingSection() {
  const [plans, setPlans]     = useState<Plan[]>([]);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/plans`)
      .then(r => r.json())
      .then(setPlans)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getPrice = (plan: Plan) =>
    plan.monthlyPrice === 0 ? "₹0" :
    billing === "monthly" ? `₹${plan.monthlyPrice}` : `₹${plan.annualPrice}`;

  const getPeriod = (plan: Plan) =>
    plan.monthlyPrice === 0 ? "/month" :
    billing === "monthly" ? "/month" : "/month";

  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-4 mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#A476FF] text-xs font-semibold">
          <Sparkles className="w-3 h-3" /> Pricing
        </div>
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">Simple, Transparent Pricing</h2>
        <p className="text-slate-400 max-w-md">Start free or unlock unlimited sessions with Premium. No hidden fees.</p>
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center mb-10">
        <div className="inline-flex rounded-xl bg-[#1E293B] border border-slate-700/80 p-1 gap-1">
          {(["monthly", "annual"] as const).map(b => (
            <button key={b} onClick={() => setBilling(b)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all
                ${billing === b ? "bg-[#7C3AED] text-white" : "text-slate-400 hover:text-slate-200"}`}>
              {b === "monthly" ? "Monthly" : (
                <span className="flex items-center gap-2">Annual <span className="text-xs font-bold text-[#10B981] bg-emerald-500/15 px-1.5 py-0.5 rounded-full">Save 33%</span></span>
              )}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-[#7C3AED] animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {plans.map((plan) => {
            const isPremium = plan.name === "premium";
            return (
              <div key={plan._id}
                className={`relative rounded-2xl p-7 flex flex-col gap-6 transition-all hover:-translate-y-1
                  ${isPremium
                    ? "bg-gradient-to-b from-[#1E293B] to-[#1a1f35] border-2 border-[#7C3AED] shadow-[0_0_48px_rgba(124,58,237,0.18)]"
                    : "bg-[#1E293B]/80 backdrop-blur-md border border-slate-800 hover:border-[#7C3AED]/40"}`}>

                {isPremium && plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7C3AED] text-white text-xs font-bold shadow-lg">
                      <Sparkles className="w-3 h-3" /> {plan.badge}
                    </span>
                  </div>
                )}

                <div className={isPremium ? "pt-2" : ""}>
                  <div className={`text-xs font-bold uppercase tracking-widest mb-3 ${isPremium ? "text-[#A476FF]" : "text-slate-500"}`}>
                    {plan.displayName}
                  </div>
                  <div className="flex items-baseline gap-1.5 mb-1">
                    <span className="text-4xl font-extrabold text-slate-50 tabular-nums">{getPrice(plan)}</span>
                    <span className="text-sm text-slate-400">{getPeriod(plan)}</span>
                  </div>
                  <p className="text-xs text-slate-500">{plan.description}</p>
                </div>

                <div className={`h-px ${isPremium ? "bg-[#7C3AED]/30" : "bg-slate-800"}`} />

                <ul className="flex flex-col gap-2.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f.label} className={`flex items-center gap-2.5 text-sm ${f.included ? "text-slate-200" : "text-slate-600"}`}>
                      {f.included
                        ? <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPremium ? "text-[#06B6D4]" : "text-slate-500"}`} />
                        : <XCircle className="w-4 h-4 shrink-0 text-slate-700" />}
                      {f.label}
                    </li>
                  ))}
                </ul>

                <Link href={isPremium ? "/signup?plan=premium" : "/signup"} className="block">
                  <button className={`w-full h-12 rounded-xl font-semibold text-sm transition-all active:scale-95
                    ${isPremium
                      ? "bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 text-white shadow-lg"
                      : "bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100"}`}>
                    {isPremium ? "Get Premium" : "Start Free"}
                  </button>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-center text-xs text-slate-600 mt-8">
        Secure payment · Cancel anytime · Instant activation
      </p>
    </section>
  );
}
