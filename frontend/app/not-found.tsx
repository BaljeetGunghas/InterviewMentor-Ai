import Link from "next/link";
import { Sparkles, LayoutDashboard, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen hero-animated-bg flex flex-col justify-between px-4 py-8">

      {/* Header */}
      <header className="max-w-lg w-full mx-auto flex items-center justify-center">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center cta-glow">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold text-slate-50 tracking-tight">InterviewMentor <span className="text-[#7C3AED]">AI</span></span>
        </Link>
      </header>

      {/* Card */}
      <main className="max-w-lg w-full mx-auto my-auto py-6">
        <div className="rounded-2xl bg-[#1E293B]/90 backdrop-blur-md border border-slate-700/70 p-8 shadow-2xl text-center flex flex-col items-center gap-6">

          <div className="w-16 h-16 rounded-2xl bg-[#3F008E]/70 border border-[#7C3AED]/40 text-[#4CD7F6] flex items-center justify-center">
            <span className="text-4xl">🔍</span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-[#3F008E] text-[#EADDFF] text-xs font-semibold tabular-nums">
              Error 404
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 text-balance">
              Page Not Found
            </h1>
            <p className="text-sm text-slate-400 max-w-prose text-pretty">
              The page you&apos;re looking for doesn&apos;t exist or may have been moved. Jump back to your dashboard or return to the home page.
            </p>
          </div>

          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#8D4FFF] active:scale-95 transition-all text-white font-semibold text-sm cta-glow">
              <LayoutDashboard className="w-4 h-4" />
              Go to Dashboard
            </Link>
            <Link href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#283044] border border-slate-700 hover:border-[#06B6D4] hover:text-[#4CD7F6] active:scale-95 transition-all text-slate-100 font-semibold text-sm">
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-lg w-full mx-auto text-center">
        <p className="text-xs text-slate-500">Copyright © 2026 InterviewMentor AI</p>
      </footer>
    </div>
  );
}
