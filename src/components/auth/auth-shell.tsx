"use client";

import { FileSearch } from "lucide-react";
import { AuthBrandPanel } from "./auth-brand-panel";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

/**
 * Split-screen authentication layout: brand panel on the left (desktop),
 * single-column centered card on mobile. Reused by all auth screens.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen bg-background">
      <AuthBrandPanel />
      <section className="flex w-full flex-col items-center justify-center bg-background p-6 lg:w-1/2">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex flex-col gap-2 lg:hidden">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900">
                <FileSearch aria-hidden className="h-4.5 w-4.5 text-white" />
              </span>
              <span className="text-base font-bold tracking-tight text-navy-900">{APP_NAME}</span>
            </div>
            <p className="text-xs text-gray-500">{APP_TAGLINE}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
