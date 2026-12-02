"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";
import { InputField } from "@/components/auth/InputField";
import { Dropdown } from "@/components/ui/Dropdown";
import { AuthRedirect } from "@/components/AuthRedirect";
import { useAuthStore } from "@/store/authStore";
import { useRoles } from "@/hooks/useRoles";

export default function SignupPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { roleOptions } = useRoles();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState("fullstack");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Full name is required";
    if (!email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    else if (password.length < 8) e.password = "Minimum 8 characters";
    if (password !== confirm) e.confirm = "Passwords do not match";
    if (!agreed) e.agreed = "You must agree to the terms";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setApiError("");
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");
      setAuth(data.user, data.token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <AuthRedirect />
    <AuthCard
      title="Create Your Account"
      subtitle="Start preparing for your next interview with AI."
      footer={
        <>Already have an account?{" "}
          <Link href="/login" className="text-[#7C3AED] hover:text-[#A476FF] font-medium transition-colors">Sign In</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {apiError && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3">{apiError}</div>
        )}

        <InputField label="Full Name" id="name" placeholder="Baljeet Gunghas"
          value={name} onChange={setName} error={errors.name} autoComplete="name" />

        <InputField label="Email Address" id="email" type="email" placeholder="you@example.com"
          value={email} onChange={setEmail} error={errors.email} autoComplete="email" />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="role" className="text-sm font-medium text-slate-300">Target Job Role</label>
          <Dropdown id="role" value={role} onChange={setRole} options={roleOptions} />
        </div>

        <InputField label="Password" id="password" type="password" placeholder="Min. 8 characters"
          value={password} onChange={setPassword} error={errors.password} autoComplete="new-password" />

        <InputField label="Confirm Password" id="confirm" type="password" placeholder="••••••••"
          value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />

        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-[#0F172A] accent-[#7C3AED] shrink-0" />
            <span className="text-sm text-slate-300">
              I agree to the{" "}
              <Link href="/terms" className="text-[#06B6D4] hover:text-[#4CD7F6] transition-colors">Terms of Service</Link>
              {" "}and{" "}
              <Link href="/privacy" className="text-[#06B6D4] hover:text-[#4CD7F6] transition-colors">Privacy Policy</Link>
            </span>
          </label>
          {errors.agreed && <p className="text-xs text-red-400 pl-6">{errors.agreed}</p>}
        </div>

        <button type="submit" disabled={loading}
          className="w-full h-11 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-white font-semibold flex items-center justify-center gap-2 cta-glow">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
        </button>
      </form>
    </AuthCard>
    </>
  );
}
