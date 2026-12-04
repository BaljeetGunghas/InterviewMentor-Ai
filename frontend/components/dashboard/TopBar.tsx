"use client";

import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

const TITLES: Record<string, string> = {
  "/dashboard":          "Dashboard",
  "/dashboard/sessions": "My Sessions",
  "/dashboard/profile":  "Profile",
  "/dashboard/upgrade":  "Upgrade Plan",
  "/dashboard/interview":"New Interview",
};

interface TopBarProps { onMenuClick: () => void; }

export function TopBar({ onMenuClick }: TopBarProps) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const title = Object.entries(TITLES)
    .sort((a, b) => b[0].length - a[0].length)
    .find(([k]) => pathname.startsWith(k))?.[1] ?? "Dashboard";

  return (
    <header className="h-14 bg-[#1E293B]/80 backdrop-blur border-b border-slate-700/60 flex items-center px-4 md:px-6 gap-4 shrink-0">
      <button onClick={onMenuClick} className="md:hidden text-slate-400 hover:text-slate-100 transition-colors">
        <Menu className="w-5 h-5" />
      </button>
      <h1 className="text-base font-semibold text-slate-100 flex-1">{title}</h1>
      <div className="flex items-center gap-3">
        <button className="relative text-slate-400 hover:text-slate-100 transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-[#7C3AED]/30 border border-[#7C3AED]/50 flex items-center justify-center overflow-hidden">
          {user?.avatar
            ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            : <span className="text-xs font-bold text-[#A476FF]">{user?.name?.charAt(0).toUpperCase() ?? "U"}</span>
          }
        </div>
      </div>
    </header>
  );
}
