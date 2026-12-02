"use client";

import { useState } from "react";
import { Code2, Layers, MessageSquare, Network, Server } from "lucide-react";

const ROLES = [
  { id: "frontend", title: "Frontend Developer", topics: "React, CSS, DOM & UI", icon: Code2, iconBg: "bg-[#7C3AED] text-white" },
  { id: "backend", title: "Backend Developer", topics: "APIs, Databases & Auth", icon: Server, iconBg: "bg-cyan-950 text-[#4CD7F6]" },
  { id: "fullstack", title: "Full Stack Developer", topics: "End-to-End Architecture", icon: Layers, iconBg: "bg-[#3F008E] text-[#A476FF]" },
  { id: "system-design", title: "System Design", topics: "Scale, Caching & Queues", icon: Network, iconBg: "bg-amber-950 text-amber-300" },
  { id: "behavioral", title: "HR & Behavioral", topics: "STAR Stories & Leadership", icon: MessageSquare, iconBg: "bg-emerald-950 text-emerald-300" },
];

export function InterviewRolesSection() {
  const [selected, setSelected] = useState("frontend");

  return (
    <section id="roles" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex flex-col items-center text-center gap-2 mb-10">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50">Practice Across Popular Interview Roles</h2>
        <p className="text-base text-slate-300 max-w-prose">Pick a role track to practice realistic technical and behavioral interviews.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
        {ROLES.map(({ id, title, topics, icon: Icon, iconBg }) => (
          <button key={id} type="button" onClick={() => setSelected(id)}
            className={`h-full flex flex-col items-start gap-3 p-5 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] ${
              selected === id
                ? "bg-[#3F008E]/50 border-[#7C3AED] ring-2 ring-[#7C3AED]/40"
                : "bg-[#1E293B]/80 border-slate-800 hover:border-[#06B6D4]"
            }`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
              <Icon className="w-6 h-6" />
            </div>
            <span className="font-semibold text-base text-slate-50">{title}</span>
            <span className="text-sm text-slate-300">{topics}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
