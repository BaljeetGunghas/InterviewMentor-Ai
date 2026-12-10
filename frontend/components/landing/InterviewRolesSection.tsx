"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useRoles } from "@/hooks/useRoles";

const VISIBLE = 5;

// Accent colour per role for icon bg
const ICON_COLOR: Record<string, string> = {
  frontend:    "bg-violet-600/20 border-violet-500/30",
  backend:     "bg-cyan-600/20   border-cyan-500/30",
  fullstack:   "bg-indigo-600/20 border-indigo-500/30",
  systemdesign:"bg-amber-600/20  border-amber-500/30",
  hr:          "bg-emerald-600/20 border-emerald-500/30",
  dsa:         "bg-orange-600/20 border-orange-500/30",
};

export function InterviewRolesSection() {
  const { roles, loading } = useRoles();
  const [selected, setSelected] = useState<string | null>(null);
  const router = useRouter();

  const visible = roles.slice(0, VISIBLE);
  const hasMore = roles.length > VISIBLE;
  const active  = selected ?? visible[0]?.value ?? null;

  return (
    <section id="roles" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-2 mb-10">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">
          Practice Across Popular Interview Roles
        </h2>
        <p className="text-base text-slate-300 max-w-prose">
          Pick a role track to practice realistic technical and behavioral interviews.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: VISIBLE }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-[#1E293B]/60 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {visible.map((role) => {
              const isActive = active === role.value;
              const iconCls  = ICON_COLOR[role.value] ?? "bg-slate-700/30 border-slate-600/30";
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelected(role.value)}
                  className={`flex flex-col gap-4 p-5 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] ${
                    isActive
                      ? "bg-[#3F008E]/40 border-[#7C3AED] ring-2 ring-[#7C3AED]/30 shadow-lg shadow-[#7C3AED]/10"
                      : "bg-[#1E293B]/80 border-slate-800 hover:border-slate-600 hover:bg-[#1E293B]"
                  }`}
                >
                  {/* Icon */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center border text-xl shrink-0 ${iconCls}`}>
                    {role.icon || "💼"}
                  </div>

                  {/* Title + description */}
                  <div className="flex flex-col gap-1 flex-1">
                    <span className="font-semibold text-sm text-slate-50 leading-snug">{role.label}</span>
                    {role.description && (
                      <span className="text-xs text-slate-500 leading-relaxed line-clamp-2">{role.description}</span>
                    )}
                  </div>

                  {/* Topic pills — max 4 */}
                  {role.topics?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {role.topics.slice(0, 4).map(t => (
                        <span key={t}
                          className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                            isActive
                              ? "bg-[#7C3AED]/20 border-[#7C3AED]/40 text-violet-300"
                              : "bg-slate-800 border-slate-700 text-slate-500"
                          }`}>
                          {t}
                        </span>
                      ))}
                      {role.topics.length > 4 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full border bg-slate-800 border-slate-700 text-slate-600">
                          +{role.topics.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => router.push("/signup")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-700 bg-[#1E293B]/80 hover:bg-[#1E293B] hover:border-[#7C3AED] text-slate-300 hover:text-white text-sm font-semibold transition-all active:scale-95">
                View all {roles.length} roles
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
