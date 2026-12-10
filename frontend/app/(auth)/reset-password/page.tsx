"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";
import { InputField } from "@/components/auth/InputField";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const token        = searchParams.get("token");

  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [loading, setLoading]     = useState(false);
  const [success, setSuccess]     = useState(false);
  const [error, setError]         = useState("");
  const [fieldErr, setFieldErr]   = useState<Record<string, string>>({});

  if (!token) {
    return (
      <AuthCard title="Invalid Link" subtitle="">
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <XCircle className="w-12 h-12 text-red-400" />
          <p className="text-slate-400 text-sm">This reset link is missing or invalid.</p>
          <Link href="/forgot-password" className="text-[#7C3AED] hover:text-[#A476FF] text-sm font-medium transition-colors">
            Request a new link
          </Link>
        </div>
      </AuthCard>
    );
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!password) e.password = "Password is required";
    else if (password.length < 8) e.password = "Minimum 8 characters";
    if (password !== confirm) e.confirm = "Passwords do not match";
    setFieldErr(e);
    if (Object.keys(e).length) return;

    setError(""); setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccess(true);
      setTimeout(() => router.push("/login"), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Set New Password"
      subtitle="Choose a strong password for your account."
      footer={
        <Link href="/login" className="text-slate-400 hover:text-slate-200 transition-colors text-sm">
          Back to Sign In
        </Link>
      }
    >
      {success ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-[#10B981]" />
          </div>
          <div>
            <p className="text-slate-100 font-semibold">Password updated!</p>
            <p className="text-slate-400 text-sm mt-1">Redirecting to sign in…</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{error}</div>
          )}
          <InputField label="New Password" id="password" type="password" placeholder="Min. 8 characters"
            value={password} onChange={setPassword} error={fieldErr.password} autoComplete="new-password" />
          <InputField label="Confirm Password" id="confirm" type="password" placeholder="••••••••"
            value={confirm} onChange={setConfirm} error={fieldErr.confirm} autoComplete="new-password" />
          <button type="submit" disabled={loading}
            className="w-full h-11 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-white font-semibold flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Update Password <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
