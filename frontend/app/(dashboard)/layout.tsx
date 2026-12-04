"use client";

import { Suspense, useState } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { TopBar } from "@/components/dashboard/TopBar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="h-screen bg-[#0F172A] flex overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-20 bg-black/60 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar — desktop always visible, mobile slide-in */}
      <div className={`fixed inset-y-0 left-0 z-30 md:relative md:flex transition-transform duration-300
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <Suspense fallback={<div className="w-60 bg-[#1E293B] h-screen shrink-0" />}>
          <Sidebar />
        </Suspense>
      </div>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Suspense fallback={<div className="h-14 bg-[#1E293B] shrink-0" />}>
          <TopBar onMenuClick={() => setMobileOpen(p => !p)} />
        </Suspense>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
