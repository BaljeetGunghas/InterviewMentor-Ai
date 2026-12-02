"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Crown, Loader2, Sparkles, XCircle, Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

interface PlanFeature { label: string; included: boolean; }
interface Plan {
  _id: string;
  name: string;
  displayName: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  annualTotal: number;
  badge: string;
  isPopular: boolean;
  features: PlanFeature[];
}

const TRUST = ["Secure payment via Razorpay", "Cancel anytime", "No hidden charges", "Instant activation"];

export default function UpgradePage() {
  const user = useAuthStore((s) => s.user);
  const [plans, setPlans]     = useState<Plan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/plans`)
      .then(r => r.json())
      .then(setPlans)
      .finally(() => setFetching(false));
  }, []);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      alert("Razorpay payment integration coming soon!");
    } finally { setLoading(false); }
  };

  const getPrice = (plan: Plan) =>
    billing === "monthly" ? `₹${plan.monthlyPrice}` : `₹${plan.annualPrice}`;

  const getPeriod = (plan: Plan) =>
    plan.monthlyPrice === 0 ? "forever free" :
    billing === "monthly" ? "/month" : `/month · billed ₹${plan.annualTotal}/yr`;

  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 text-[#7C3AED] animate-spin" />
    </div>
  );

  if (user?.plan === "premium") return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <div>
        <h2 className="text-2xl font-bold text-slate-50">Subscription</h2>
        <p className="text-slate-400 mt-1 text-sm">You&apos;re already on the best plan.</p>
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 via-[#1E293B] to-[#06B6D4]/10 border border-[#7C3AED]/50 p-10 flex flex-col items-center text-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center">
          <Crown className="w-8 h-8 text-[#F59E0B]" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-slate-50">Premium Active</h3>
          <p className="text-slate-400 mt-1">Unlimited sessions · PDF reports · All features unlocked</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#A476FF] text-xs font-semibold mb-4">
          <Sparkles className="w-3 h-3" /> Upgrade your plan
        </div>
        <h2 className="text-3xl font-bold text-slate-50 tracking-tight">Unlock your full potential</h2>
        <p className="text-slate-400 mt-2 text-sm max-w-md mx-auto">
          Go from limited practice to unlimited AI-powered interview sessions with detailed feedback.
        </p>
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl bg-[#1E293B] border border-slate-700/80 p-1 gap-1">
          {(["monthly", "annual"] as const).map(b => (
            <button key={b} onClick={() => setBilling(b)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all
                ${billing === b ? "bg-[#7C3AED] text-white shadow-lg" : "text-slate-400 hover:text-slate-200"}`}>
              {b === "monthly" ? "Monthly" : (
                <span className="flex items-center gap-2">Annual <span className="text-xs font-bold text-[#10B981] bg-emerald-500/15 px-1.5 py-0.5 rounded-full">Save 33%</span></span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => {
          const isPremium = plan.name === "premium";
          return (
            <div key={plan._id}
              className={`relative rounded-2xl p-6 flex flex-col gap-6 transition-all
                ${isPremium
                  ? "bg-gradient-to-b from-[#1E293B] to-[#1a1f35] border-2 border-[#7C3AED] shadow-[0_0_40px_rgba(124,58,237,0.15)]"
                  : "bg-[#1E293B] border border-slate-700/80"}`}>

              {isPremium && plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7C3AED] text-white text-xs font-bold shadow-lg">
                    <Sparkles className="w-3 h-3" /> {plan.badge}
                  </span>
                </div>
              )}

              {/* Plan name + price */}
              <div className={`pt-${isPremium ? "2" : "0"}`}>
                <div className={`text-xs font-bold uppercase tracking-widest mb-3 ${isPremium ? "text-[#A476FF]" : "text-slate-500"}`}>
                  {plan.displayName}
                </div>
                <div className="flex items-baseline gap-1.5 mb-1">
                  <span className="text-4xl font-extrabold text-slate-50 tabular-nums">{getPrice(plan)}</span>
                  <span className="text-sm text-slate-400">{getPeriod(plan)}</span>
                </div>
                <p className="text-xs text-slate-500">{plan.description}</p>
              </div>

              {/* Divider */}
              <div className={`h-px ${isPremium ? "bg-[#7C3AED]/30" : "bg-slate-800"}`} />

              {/* Features */}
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

              {/* CTA */}
              {isPremium ? (
                <button onClick={handleUpgrade} disabled={loading}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 active:scale-95 disabled:opacity-60 transition-all text-white font-semibold flex items-center justify-center gap-2 shadow-lg">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  {loading ? "Processing…" : "Upgrade Now"}
                </button>
              ) : (
                <div className="w-full h-12 rounded-xl border border-slate-700 flex items-center justify-center text-sm text-slate-500 font-semibold">
                  Current Plan
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Trust badges */}
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
        {TRUST.map(t => (
          <span key={t} className="flex items-center gap-1.5 text-xs text-slate-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" /> {t}
          </span>
        ))}
      </div>
    </div>
  );
}
