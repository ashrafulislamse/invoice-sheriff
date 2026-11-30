"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthSession } from "@/hooks/use-store";
import { authService } from "@/services/authService";

/**
 * Mock route protection for the demo build: unauthenticated visitors of the
 * (app) group are redirected to /login. A persisted session (from
 * "Remember me" or an earlier sign-in in this tab) is restored first. Swap
 * authService for a real provider later and this guard keeps working
 * unchanged.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const session = useAuthSession();
  const router = useRouter();

  useEffect(() => {
    if (session.status === "unauthenticated" && !authService.restorePersistedSession()) {
      router.replace("/login");
    }
  }, [session.status, router]);

  if (session.status === "unauthenticated") return null;

  return <>{children}</>;
}
