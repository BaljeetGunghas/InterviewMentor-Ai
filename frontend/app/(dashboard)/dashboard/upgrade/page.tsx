"use client";

import { useState } from "react";
import { CheckCircle2, Crown, Loader2, Sparkles, Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const FREE_FEATURES = [
  "3 interview sessions per month",
  "5 AI questions per session",
  "Real-time answer scoring",
  "Basic feedback",
];

const PREMIUM_FEATURES = [
  "Unlimited interview sessions",
  "Up to 15 questions per session",
  "Hard difficulty questions",
  "Detailed AI feedback & examples",
  "PDF report download",
  "Score trend analytics",
  "Priority support",
];

export default function UpgradePage() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const price  = billing === "monthly" ? "₹299" : "₹199";
  const period = billing === "monthly" ? "/month" : "/month (billed ₹2,388/yr)";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      // Razorpay integration — Week 5
      alert("Razorpay payment integration coming in Week 5!");
    } finally {
      setLoading(false);
    }
  };

  if (user?.plan === "premium") {
    return (
      <div className="flex flex-col gap-6 max-w-3xl">
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 to-[#06B6D4]/10 border border-[#7C3AED]/40 p-8 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center">
            <Crown className="w-7 h-7 text-[#F59E0B]" />
          </div>
          <h2 className="text-2xl font-bold text-slate-50">You&apos;re on Premium!</h2>
          <p className="text-slate-300">You have access to all features including unlimited sessions and PDF reports.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-50">Upgrade to Premium</h2>
        <p className="text-slate-400 mt-1 text-sm">Unlock unlimited interviews and advanced features.</p>
      </div>

      {/* Billing toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-xl bg-[#1E293B] border border-slate-700 p-1">
          {(["monthly", "annual"] as const).map((b) => (
            <button key={b} onClick={() => setBilling(b)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all
                ${billing === b ? "bg-[#7C3AED] text-white" : "text-slate-400 hover:text-slate-100"}`}>
              {b === "monthly" ? "Monthly" : "Annual"} {b === "annual" && <span className="ml-1 text-xs text-[#10B981]">Save 33%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Free */}
        <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Free Plan</div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-50">₹0</span>
              <span className="text-sm text-slate-400">/month</span>
            </div>
          </div>
          <ul className="flex flex-col gap-2.5 flex-1">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-slate-500 shrink-0" />{f}
              </li>
            ))}
          </ul>
          <div className="w-full h-10 rounded-xl border border-slate-700 flex items-center justify-center text-sm text-slate-500 font-medium">
            Current Plan
          </div>
        </div>

        {/* Premium */}
        <div className="rounded-2xl bg-[#1E293B] border-2 border-[#7C3AED] p-6 flex flex-col gap-5 relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#7C3AED] text-white text-xs font-bold">
              <Sparkles className="w-3 h-3" /> Most Popular
            </span>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#A476FF] mb-2">Premium Plan</div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-50">{price}</span>
              <span className="text-sm text-slate-400">{period}</span>
            </div>
          </div>
          <ul className="flex flex-col gap-2.5 flex-1">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0" />{f}
              </li>
            ))}
          </ul>
          <button onClick={handleUpgrade} disabled={loading}
            className="w-full h-11 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 transition-all text-white font-semibold flex items-center justify-center gap-2 cta-glow">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            Upgrade Now
          </button>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-slate-500">
        Secure payment via Razorpay · Cancel anytime · No hidden charges
      </p>
    </div>
  );
}
