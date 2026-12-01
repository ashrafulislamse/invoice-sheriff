"use client";

import { FileSearch } from "lucide-react";
import { AuthBrandPanel } from "./auth-brand-panel";
import { APP_NAME } from "@/lib/constants";

/**
 * Split-screen authentication layout: brand panel on the left (desktop),
 * single-column form on mobile — the form stays first in DOM order so the
 * tab sequence matches reading order. Mobile gets a compact brand band with
 * the animated trace card, not a cropped copy of the desktop panel.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen bg-background">
      <AuthBrandPanel />
      <section className="flex w-full flex-col items-center justify-center bg-background px-6 py-10 lg:w-[46%]">
        <div className="flex w-full max-w-100 flex-col gap-6 lg:gap-7">
          <div className="auth-reveal flex flex-col gap-4 lg:hidden">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900">
                <FileSearch aria-hidden className="h-4.5 w-4.5 text-brass-300" />
              </span>
              <span className="display-font text-base font-bold tracking-tight text-navy-900">
                {APP_NAME}
              </span>
            </div>
            <p className="text-lg font-medium leading-snug tracking-tight text-navy-900">
              Every invoice verified before a human sees it.
            </p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
