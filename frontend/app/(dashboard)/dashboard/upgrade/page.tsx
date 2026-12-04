"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Loader2, Mic, Sparkles, XCircle, Zap } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

declare global {
  interface Window { Razorpay: new (options: Record<string, unknown>) => { open(): void }; }
}

interface PlanFeature { label: string; included: boolean; }
interface Plan {
  _id: string; name: string; displayName: string; description: string;
  monthlyPrice: number; annualPrice: number; annualTotal: number;
  badge: string; isPopular: boolean; features: PlanFeature[];
}

const TRUST = ["Secure payment via Razorpay", "Cancel anytime", "No hidden charges", "Instant activation"];
const PREMIUM_PERKS = [
  { icon: "🎯", title: "Unlimited Sessions",    desc: "Practice as many times as you need" },
  { icon: "🤖", title: "Advanced AI Feedback",  desc: "Detailed scoring with examples" },
  { icon: "📄", title: "PDF Reports",           desc: "Download full session reports" },
  { icon: "📊", title: "Score Analytics",       desc: "Track your improvement over time" },
];

export default function UpgradePage() {
  const { user, updateUser } = useAuthStore();
  const [plans, setPlans]       = useState<Plan[]>([]);
  const [fetching, setFetching] = useState(true);
  const [billing, setBilling]   = useState<"monthly" | "annual">("monthly");
  const [loading, setLoading]   = useState(false);
  const [payState, setPayState] = useState<"idle" | "success" | "failed">("idle");
  const [failMsg, setFailMsg]   = useState("");

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/plans`)
      .then(r => r.json()).then(setPlans).finally(() => setFetching(false));
    if (!document.getElementById("rzp-script")) {
      const s = document.createElement("script");
      s.id = "rzp-script"; s.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(s);
    }
  }, []);

  const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token;

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ billing }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order.message);

      const rzp = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: "InterviewMentor AI",
        description: `Premium — ${billing === "monthly" ? "Monthly" : "Annual"}`,
        order_id: order.orderId,
        prefill: { name: order.name, email: order.email },
        theme: { color: "#7C3AED" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const vRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/payment/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
            body: JSON.stringify({ ...response, billing }),
          });
          const vData = await vRes.json();
          if (vData.success) {
            updateUser({ plan: "premium", sessionsLimit: -1 });
            setPayState("success");
          } else {
            setPayState("failed");
            setFailMsg("Payment verification failed. Contact support.");
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
    } catch (err: unknown) {
      setPayState("failed");
      setFailMsg(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  };

  const getPrice = (plan: Plan) =>
    billing === "monthly" ? `₹${plan.monthlyPrice}` : `₹${plan.annualPrice}`;
  const getPeriod = (plan: Plan) =>
    plan.monthlyPrice === 0 ? "forever free" :
    billing === "monthly" ? "/month" : `/month · billed ₹${plan.annualTotal}/yr`;

  // ── Payment Success ──────────────────────────────────────────────────────
  if (payState === "success") return (
    <div className="max-w-2xl mx-auto w-full flex flex-col gap-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#1E293B] to-[#0F172A] border border-emerald-600/40 p-10 flex flex-col items-center text-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-[#10B981]" />
          </div>
          <span className="absolute -top-1 -right-1 text-2xl">🎉</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-50 mb-1">Payment Successful!</h2>
          <p className="text-slate-400 text-sm">Welcome to Premium. Your account has been upgraded.</p>
        </div>
        <div className="w-full grid grid-cols-2 gap-3">
          {PREMIUM_PERKS.map(p => (
            <div key={p.title} className="rounded-xl bg-[#0F172A]/80 border border-slate-800 p-4 text-left">
              <div className="text-xl mb-1.5">{p.icon}</div>
              <div className="text-sm font-semibold text-slate-100">{p.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{p.desc}</div>
            </div>
          ))}
        </div>
        <Link href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] text-white font-semibold text-sm transition-all active:scale-95">
          <Mic className="w-4 h-4" /> Start Practicing Now
        </Link>
      </div>
    </div>
  );

  // ── Payment Failed ───────────────────────────────────────────────────────
  if (payState === "failed") return (
    <div className="max-w-2xl mx-auto w-full flex flex-col gap-6">
      <div className="rounded-2xl bg-gradient-to-br from-red-950/40 via-[#1E293B] to-[#0F172A] border border-red-600/30 p-10 flex flex-col items-center text-center gap-5">
        <div className="w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
          <XCircle className="w-10 h-10 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-50 mb-1">Payment Failed</h2>
          <p className="text-slate-400 text-sm max-w-sm">{failMsg || "Your payment could not be processed. No charges were made."}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setPayState("idle"); setFailMsg(""); }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] text-white font-semibold text-sm transition-all active:scale-95">
            <Zap className="w-4 h-4" /> Try Again
          </button>
          <Link href="/dashboard"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold text-sm transition-all">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );

  // ── Already Premium ──────────────────────────────────────────────────────
  if (user?.plan === "premium") return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-50">Subscription</h2>
        <p className="text-slate-400 mt-1 text-sm">You&apos;re on the best plan.</p>
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 via-[#1E293B] to-[#06B6D4]/10 border border-[#7C3AED]/50 p-8 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#7C3AED]/20 border border-[#7C3AED]/40 flex items-center justify-center shrink-0">
            <Crown className="w-7 h-7 text-[#F59E0B]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-50">Premium Plan Active</h3>
            <p className="text-slate-400 text-sm mt-0.5">All features unlocked · Unlimited sessions</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3" /> Active
          </span>
        </div>
        <div className="h-px bg-[#7C3AED]/20" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {PREMIUM_PERKS.map(p => (
            <div key={p.title} className="rounded-xl bg-[#0F172A]/60 border border-slate-800 p-4">
              <div className="text-xl mb-2">{p.icon}</div>
              <div className="text-sm font-semibold text-slate-200">{p.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{p.desc}</div>
            </div>
          ))}
        </div>
        <Link href="/dashboard/interview"
          className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] text-white font-semibold text-sm transition-all active:scale-95">
          <Mic className="w-4 h-4" /> Start New Interview
        </Link>
      </div>
    </div>
  );

  // ── Upgrade Page ─────────────────────────────────────────────────────────
  if (fetching) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="w-6 h-6 text-[#7C3AED] animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#A476FF] text-xs font-semibold mb-4">
          <Sparkles className="w-3 h-3" /> Upgrade your plan
        </div>
        <h2 className="text-3xl font-bold text-slate-50 tracking-tight">Unlock your full potential</h2>
        <p className="text-slate-400 mt-2 text-sm max-w-md mx-auto">
          Go from limited practice to unlimited AI-powered interview sessions with detailed feedback.
        </p>
      </div>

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
              {isPremium ? (
                <button onClick={handleUpgrade} disabled={loading}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 active:scale-95 disabled:opacity-60 transition-all text-white font-semibold flex items-center justify-center gap-2 shadow-lg">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  {loading ? "Opening checkout…" : "Upgrade Now"}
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
