"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

function ReactivateContent() {
  const params = useSearchParams();
  const token  = params.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!token) { setStatus("error"); setMsg("No token provided."); return; }
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/reactivate/${token}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) setStatus("success");
        else { setStatus("error"); setMsg(d.message || "Invalid or expired link."); }
      })
      .catch(() => { setStatus("error"); setMsg("Something went wrong."); });
  }, [token]);

  return (
    <div className="min-h-screen bg-[#060D1F] flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#1E293B] border border-slate-700/80 p-8 flex flex-col items-center gap-5 text-center shadow-2xl">
        {status === "loading" && (
          <>
            <Loader2 className="w-10 h-10 text-[#7C3AED] animate-spin" />
            <p className="text-slate-400 text-sm">Reactivating your account…</p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50 mb-1">Account Reactivated!</h2>
              <p className="text-slate-400 text-sm">Your account is active again. You can now sign in.</p>
            </div>
            <Link href="/login"
              className="w-full h-11 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] text-white font-semibold text-sm flex items-center justify-center transition-all active:scale-95">
              Sign In
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50 mb-1">Link Invalid</h2>
              <p className="text-slate-400 text-sm">{msg}</p>
            </div>
            <Link href="/login"
              className="text-sm text-[#7C3AED] hover:text-[#A476FF] transition-colors">
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function ReactivatePage() {
  return <Suspense><ReactivateContent /></Suspense>;
}
