"use client";

import { useRef, useState, useEffect } from "react";
import { Camera, CheckCircle2, Crown, Loader2, Mail, Save, Shield, Trophy, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { InputField } from "@/components/auth/InputField";
import { Dropdown } from "@/components/ui/Dropdown";
import { useAuthStore } from "@/store/authStore";
import { useRoles } from "@/hooks/useRoles";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const { roles, roleOptions } = useRoles();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName]           = useState(user?.name ?? "");
  const [email]                   = useState(user?.email ?? "");
  const [role, setRole]           = useState(user?.role ?? "fullstack");
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile]       = useState<File | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [resendSent, setResendSent]   = useState(false);
  const [resending, setResending]     = useState(false);
  const [resendError, setResendError] = useState("");

  const [curPwd, setCurPwd]       = useState("");
  const [newPwd, setNewPwd]       = useState("");
  const [confPwd, setConfPwd]     = useState("");
  const [pwdError, setPwdError]   = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdSaved, setPwdSaved]   = useState(false);

  // Reset all transient state when user switches
  useEffect(() => {
    setResendSent(false);
    setResendError("");
    setSaved(false);
    setPwdSaved(false);
    setPwdError("");
    setAvatarFile(null);
    setAvatarPreview(null);
  }, [user?._id]);

  const token = () => JSON.parse(localStorage.getItem("im-auth") || "{}").state?.token;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const resendVerification = async () => {
    setResending(true);
    setResendError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/resend-verification`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (!res.ok) { setResendError(data.message || "Failed to send email"); return; }
      setResendSent(true);
    } finally { setResending(false); }
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return;
    setAvatarUploading(true);
    try {
      const form = new FormData();
      form.append("avatar", avatarFile);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/avatar`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token()}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      updateUser({ avatar: data.avatar });
      setAvatarFile(null);
    } catch (err) {
      console.error(err);
    } finally {
      setAvatarUploading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ name, role }),
      });
      if (res.ok) { updateUser({ name, role }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
    } finally { setSaving(false); }
  };

  const savePassword = async () => {
    if (newPwd !== confPwd) { setPwdError("Passwords do not match"); return; }
    if (newPwd.length < 8)  { setPwdError("Minimum 8 characters"); return; }
    setPwdError(""); setPwdSaving(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/user/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }),
      });
      if (res.ok) { setCurPwd(""); setNewPwd(""); setConfPwd(""); setPwdSaved(true); setTimeout(() => setPwdSaved(false), 2000); }
    } finally { setPwdSaving(false); }
  };

  const usedPct = Math.min(100, ((user?.sessionsUsed ?? 0) / (user?.sessionsLimit ?? 3)) * 100);
  const avatarSrc = avatarPreview ?? user?.avatar ?? null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-50">Profile</h2>
        <p className="text-slate-400 mt-1 text-sm">Manage your account details and preferences.</p>
      </div>

      {/* Email verification banner */}
      {!user?.isVerified && (
        <div className="rounded-2xl bg-amber-950/40 border border-amber-700/50 px-5 py-4 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Mail className="w-5 h-5 text-[#F59E0B] shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-300">Verify your email address</p>
                <p className="text-xs text-amber-500/80 mt-0.5">Check your inbox for a verification link. Some features are limited until verified.</p>
              </div>
            </div>
            <button onClick={resendVerification} disabled={resending || resendSent}
              className="shrink-0 self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-600/40 text-amber-300 text-sm font-semibold transition-all disabled:opacity-60">
              {resending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
              {resendSent ? "Email Sent!" : resending ? "Sending…" : "Resend Email"}
            </button>
          </div>
          {resendError && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 leading-relaxed">
              {resendError}
            </p>
          )}
        </div>
      )}
      {/* Avatar banner */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full bg-[#7C3AED]/30 border-2 border-[#7C3AED]/50 overflow-hidden flex items-center justify-center">
            {avatarSrc ? (
              <Image src={avatarSrc} alt="Avatar" width={80} height={80} className="w-full h-full object-cover" unoptimized />
            ) : (
              <span className="text-3xl font-bold text-[#A476FF]">{user?.name?.charAt(0).toUpperCase() ?? "U"}</span>
            )}
          </div>
          <button onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#7C3AED] border-2 border-[#1E293B] flex items-center justify-center text-white hover:bg-[#8D4FFF] transition-colors">
            <Camera className="w-3.5 h-3.5" />
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-slate-100">{user?.name}</span>
            {user?.isVerified && (
              <span title="Email verified" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                <CheckCircle2 className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
          <div className="text-sm text-slate-400">{user?.email}</div>
          <div className={`mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border
            ${user?.plan === "premium" ? "bg-[#7C3AED]/20 border-[#7C3AED]/40 text-[#A476FF]" : "bg-slate-800 border-slate-700 text-slate-400"}`}>
            {user?.plan === "premium" && <Crown className="w-3 h-3 text-[#F59E0B]" />}
            {user?.plan === "premium" ? "Premium" : "Free Plan"}
          </div>
        </div>

        {/* Upload action — only shown when a new file is picked */}
        {avatarFile && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs text-slate-400 truncate max-w-[140px]">{avatarFile.name}</span>
            <button onClick={uploadAvatar} disabled={avatarUploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 transition-all text-white text-sm font-semibold">
              {avatarUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
              {avatarUploading ? "Uploading…" : "Save Photo"}
            </button>
            <button onClick={() => { setAvatarFile(null); setAvatarPreview(null); }}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors">Cancel</button>
          </div>
        )}
      </div>

      {/* 2-column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

        {/* Left: edit profile + password */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-5">
            <h3 className="text-base font-semibold text-slate-100">Edit Profile</h3>

            <InputField label="Full Name" id="name" value={name} onChange={setName} placeholder="Your name" />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Email Address</label>
              <input disabled value={email}
                className="w-full h-11 px-4 rounded-xl bg-[#0F172A]/60 border border-slate-700 text-slate-500 text-sm cursor-not-allowed" />
              <p className="text-xs text-slate-500">Email cannot be changed.</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-300">Target Job Role</label>
              <Dropdown value={role} onChange={setRole} options={roleOptions} />
            </div>

            <button onClick={saveProfile} disabled={saving}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 disabled:opacity-60 transition-all text-white text-sm font-semibold">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saved ? "Saved!" : "Save Changes"}
            </button>
          </div>

          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-5">
            <h3 className="text-base font-semibold text-slate-100">Change Password</h3>
            <InputField label="Current Password" id="cur-pwd" type="password" value={curPwd} onChange={setCurPwd} />
            <InputField label="New Password" id="new-pwd" type="password" placeholder="Min. 8 characters" value={newPwd} onChange={setNewPwd} />
            <InputField label="Confirm New Password" id="conf-pwd" type="password" value={confPwd} onChange={setConfPwd} error={pwdError} />
            <button onClick={savePassword} disabled={pwdSaving}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 active:scale-95 disabled:opacity-60 transition-all text-slate-100 text-sm font-semibold">
              {pwdSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {pwdSaved ? "Updated!" : "Update Password"}
            </button>
          </div>
        </div>

        {/* Right: stats + plan + account */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-4">
            <h3 className="text-base font-semibold text-slate-100">Interview Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Video,  label: "Total Sessions",    value: user?.sessionsUsed ?? 0,  color: "text-[#7C3AED]" },
                { icon: Trophy, label: "Sessions Remaining", value: user?.plan === "premium" ? "∞" : Math.max(0, (user?.sessionsLimit ?? 3) - (user?.sessionsUsed ?? 0)), color: "text-[#10B981]" },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="rounded-xl bg-[#0F172A]/60 border border-slate-800 p-4 flex flex-col gap-2">
                  <Icon className={`w-4 h-4 ${color}`} />
                  <div className={`text-2xl font-bold ${color} tabular-nums`}>{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-100">Subscription</h3>
              {user?.plan === "premium" && <Crown className="w-5 h-5 text-[#F59E0B]" />}
            </div>
            <div className="text-sm text-slate-400">
              {user?.plan === "premium" ? "Premium — Unlimited interviews + PDF reports" : "Free — 3 interviews/month"}
            </div>
            {user?.plan === "free" && (
              <>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Sessions used</span>
                    <span className="text-slate-300 font-semibold tabular-nums">{user?.sessionsUsed ?? 0} / {user?.sessionsLimit ?? 3}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${usedPct}%` }} />
                  </div>
                </div>
                <Link href="/dashboard/upgrade"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-90 active:scale-95 transition-all text-white text-sm font-semibold">
                  <Crown className="w-4 h-4 text-[#F59E0B]" /> Upgrade to Premium
                </Link>
              </>
            )}
          </div>

          <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 p-6 flex flex-col gap-3">
            <h3 className="text-base font-semibold text-slate-100">Account Info</h3>
            {[
              { label: "Member since",   value: "Dec 2026" },
              { label: "Account type",   value: user?.plan === "premium" ? "Premium" : "Free" },
              { label: "Email status",   value: user?.isVerified ? "✓ Verified" : "⚠ Unverified" },
              { label: "Preferred role", value: roles.find(r => r.value === role)?.label ?? "Full Stack" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <span className="text-xs text-slate-500">{label}</span>
                <span className="text-sm font-medium text-slate-300">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
