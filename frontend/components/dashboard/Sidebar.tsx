"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, ChevronLeft, ChevronRight, Crown,
  LayoutDashboard, LogOut, Mic, Sparkles, User, VideoIcon,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const NAV = [
  { href: "/dashboard",          icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/interview",icon: Mic,              label: "New Interview" },
  { href: "/dashboard/sessions", icon: VideoIcon,        label: "My Sessions" },
  { href: "/dashboard/profile",  icon: User,             label: "Profile" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); router.push("/login"); };

  return (
    <aside className={`relative flex flex-col bg-[#1E293B] border-r border-slate-700/80 transition-all duration-300 ${collapsed ? "w-16" : "w-60"} shrink-0 h-screen sticky top-0`}>

      {/* Logo */}
      <div className={`flex items-center gap-2.5 px-4 py-5 border-b border-slate-700/60 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-lg bg-[#7C3AED] flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="text-base font-bold text-slate-50 tracking-tight whitespace-nowrap">
            InterviewMentor <span className="text-[#7C3AED]">AI</span>
          </span>
        )}
      </div>

      {/* Collapse toggle */}
      <button onClick={() => setCollapsed(p => !p)}
        className="absolute -right-3 top-[4.5rem] z-10 w-6 h-6 rounded-full bg-[#1E293B] border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-100 hover:border-[#7C3AED] transition-all">
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Nav */}
      <nav className="flex flex-col gap-1 px-2 py-4 flex-1 overflow-y-auto">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active
                  ? "bg-[#7C3AED]/20 text-[#A476FF] border border-[#7C3AED]/30"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"}
                ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? label : undefined}>
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}

        {/* Upgrade */}
        {user?.plan === "free" && (
          <Link href="/dashboard/upgrade"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all mt-2
              bg-gradient-to-r from-[#7C3AED]/20 to-[#06B6D4]/10 text-[#A476FF] border border-[#7C3AED]/30
              hover:from-[#7C3AED]/30 hover:to-[#06B6D4]/20
              ${collapsed ? "justify-center" : ""}`}
            title={collapsed ? "Upgrade to Premium" : undefined}>
            <Crown className="w-4 h-4 shrink-0 text-[#F59E0B]" />
            {!collapsed && <span>Upgrade to Premium</span>}
          </Link>
        )}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-slate-700/60 px-2 py-3 flex flex-col gap-1">
        <div className={`flex items-center gap-3 px-3 py-2 rounded-xl ${collapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-full bg-[#7C3AED]/30 border border-[#7C3AED]/50 flex items-center justify-center shrink-0 overflow-hidden">
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              : <span className="text-xs font-bold text-[#A476FF]">{user?.name?.charAt(0).toUpperCase() ?? "U"}</span>
            }
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-slate-100 truncate">{user?.name ?? "User"}</span>
              <span className="text-xs text-slate-400 truncate">{user?.email ?? ""}</span>
            </div>
          )}
        </div>
        <button onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all
            ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "Logout" : undefined}>
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
