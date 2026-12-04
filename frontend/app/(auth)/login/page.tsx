"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";
import { InputField } from "@/components/auth/InputField";
import { AuthRedirect } from "@/components/AuthRedirect";
import { useAuthStore } from "@/store/authStore";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [deactivated, setDeactivated] = useState(false);
  const [reactivateSent, setReactivateSent] = useState(false);
  const [reactivating, setReactivating] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setApiError("");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.status === 403 && data.deactivated) { setDeactivated(true); return; }
      if (!res.ok) throw new Error(data.message || "Login failed");
      setAuth(data.user, data.token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async () => {
    setReactivating(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/request-reactivation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setReactivateSent(true);
    } finally {
      setReactivating(false);
    }
  };

  return (
    <>
    <AuthRedirect />
    <AuthCard
      title="Welcome Back"
      subtitle="Continue your interview preparation journey."
      footer={
        <>Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#7C3AED] hover:text-[#A476FF] font-medium transition-colors">Create one</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {apiError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{apiError}</div>
        )}

        {deactivated && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-4 flex flex-col gap-3">
            <div className="text-sm font-semibold text-amber-400">Account Deactivated</div>
            <p className="text-xs text-slate-400">Your account has been deactivated. Send a reactivation link to <span className="text-slate-200 font-medium">{email}</span> to restore access.</p>
            {reactivateSent
              ? <div className="text-xs text-emerald-400 font-medium">✓ Reactivation email sent — check your inbox.</div>
              : <button onClick={handleReactivate} disabled={reactivating}
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-semibold transition-all disabled:opacity-60">
                  {reactivating ? <Loader2 className="w-3 h-3 animate-spin" /> : "♻️"} Send Reactivation Link
                </button>
            }
          </div>
        )}

        <InputField label="Email Address" id="email" type="email" placeholder="you@example.com"
          value={email} onChange={setEmail} error={errors.email} autoComplete="email" />

        <InputField label="Password" id="password" type="password" placeholder="••••••••"
          value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-slate-600 bg-[#0F172A] accent-[#7C3AED]" />
            <span className="text-sm text-slate-300">Remember me</span>
          </label>
          <Link href="/forgot-password" className="text-sm text-[#06B6D4] hover:text-[#4CD7F6] transition-colors">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading}
          className="w-full h-11 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-white font-semibold flex items-center justify-center gap-2 cta-glow">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>
    </AuthCard>
    </>
  );
}
