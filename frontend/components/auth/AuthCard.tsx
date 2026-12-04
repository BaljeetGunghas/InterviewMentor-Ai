import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  showBack?: boolean;
}

export function AuthCard({ title, subtitle, children, footer, showBack = true }: AuthCardProps) {
  return (
    <div className="w-full max-w-md">
      {/* Back to home */}
      {showBack && (
        <div className="mb-5">
          <Link href="/" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-sm transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to home
          </Link>
        </div>
      )}

      {/* Logo */}
      <div className="flex justify-center mb-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#7C3AED] flex items-center justify-center shadow-lg group-hover:bg-[#8D4FFF] transition-colors">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-50 tracking-tight">InterviewMentor <span className="text-[#7C3AED]">AI</span></span>
        </Link>
      </div>

      {/* Card */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-700/80 shadow-2xl p-8">
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold text-slate-50 mb-1.5">{title}</h1>
          <p className="text-slate-400 text-sm">{subtitle}</p>
        </div>
        {children}
      </div>

      <div className="mt-5 text-center text-sm text-slate-400">{footer}</div>
    </div>
  );
}
