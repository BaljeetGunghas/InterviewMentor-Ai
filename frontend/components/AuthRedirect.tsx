"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

/** Redirects to /dashboard if already authenticated */
export function AuthRedirect({ to = "/dashboard" }: { to?: string }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) router.replace(to);
  }, [isAuthenticated, router, to]);

  return null;
}
