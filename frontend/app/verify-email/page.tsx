"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { updateUser, isAuthenticated } = useAuthStore();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) { setStatus("error"); setMessage("No verification token found."); return; }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify/${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          updateUser({ isVerified: true });
          setStatus("success");
        } else {
          setStatus("error");
          setMessage(data.message || "Verification failed.");
        }
      })
      .catch(() => { setStatus("error"); setMessage("Something went wrong."); });
  }, [searchParams, updateUser]);

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#1E293B] border border-slate-700/80 p-8 flex flex-col items-center gap-5 text-center">
        {status === "loading" && (
          <>
            <Loader2 className="w-12 h-12 text-[#7C3AED] animate-spin" />
            <p className="text-slate-300 font-medium">Verifying your email…</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle2 className="w-12 h-12 text-[#10B981]" />
            <h2 className="text-xl font-bold text-slate-50">Email Verified!</h2>
            <p className="text-slate-400 text-sm">Your account is now verified. You have full access.</p>
            <Link href={isAuthenticated ? "/dashboard" : "/login"}
              className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] transition-all text-white font-semibold text-sm">
              {isAuthenticated ? "Go to Dashboard" : "Sign In"}
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="w-12 h-12 text-red-400" />
            <h2 className="text-xl font-bold text-slate-50">Verification Failed</h2>
            <p className="text-slate-400 text-sm">{message}</p>
            <Link href={isAuthenticated ? "/dashboard/profile" : "/login"}
              className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all text-slate-100 font-semibold text-sm">
              {isAuthenticated ? "Go to Profile" : "Sign In"}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense><VerifyEmailContent /></Suspense>;
}
