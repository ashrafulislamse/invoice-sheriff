"use client";

import { BadgeCheck, FileSearch, ScrollText } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { apiEnabled } from "@/lib/api";

/**
 * Brand panel of the split-screen auth layout — one message, one proof
 * object. The agent trace card self-animates (CSS only, opacity/transform;
 * freezes on the final frame under prefers-reduced-motion) so the panel
 * shows the product working instead of claiming it.
 */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden w-[54%] flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex xl:p-14">
      <div className="auth-reveal relative flex flex-col gap-12">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 ring-1 ring-brass-400/40">
            <FileSearch aria-hidden className="h-5 w-5 text-brass-300" />
          </span>
          <div className="flex flex-col">
            <span className="display-font text-lg font-bold tracking-tight">{APP_NAME}</span>
            <span className="text-xs text-white/60">Autonomous Invoice Verification</span>
          </div>
        </div>

        <div className="flex max-w-md flex-col gap-6">
          <h2 className="display-font text-3xl font-medium leading-snug tracking-tight xl:text-4xl">
            Every invoice verified before a human sees it.
          </h2>
          <p className="text-sm leading-relaxed text-white/70">
            An autonomous agent reads the PDF, matches every line against the purchase
            order, and auto-approves clean invoices. Only genuine discrepancies reach
            your approval queue.
          </p>

          {/* Live agent trace — what the product actually does */}
          <div className="w-80 max-w-full rounded-xl border border-white/10 bg-white/6 p-4 shadow-raised">
            <div className="flex items-center justify-between">
              <span className="doc-id text-white/80">INV-1022.pdf</span>
              <span className="trace-check-3 rounded-full bg-success-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success-500 ring-1 ring-success-500/30">
                Auto-approved
              </span>
            </div>
            <ol className="mt-3 flex flex-col gap-2 text-xs text-white/70">
              <li className="trace-row trace-row-1 flex items-center gap-2 rounded-md px-1.5 py-1">
                <BadgeCheck aria-hidden className="trace-check-1 h-3.5 w-3.5 text-success-500" />
                Extraction complete — 2 line items, $12,400.00
              </li>
              <li className="trace-row trace-row-2 flex items-center gap-2 rounded-md px-1.5 py-1">
                <BadgeCheck aria-hidden className="trace-check-2 h-3.5 w-3.5 text-success-500" />
                Matched PO-5002 — every line within tolerance
              </li>
              <li className="trace-row trace-row-3 flex items-center gap-2 rounded-md px-1.5 py-1">
                <BadgeCheck aria-hidden className="trace-check-3 h-3.5 w-3.5 text-success-500" />
                Confidence 99.3% — approved without human touch
              </li>
            </ol>
          </div>
        </div>
      </div>

      <div className="auth-reveal auth-reveal-1 relative flex flex-col gap-6">
        <div className="flex items-center gap-6 text-xs font-medium text-white/60">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-success-500" />
            Real extraction + matching engine
          </span>
          <span className="flex items-center gap-1.5">
            <ScrollText aria-hidden className="h-3.5 w-3.5 text-white/55" />
            Tamper-evident audit trail
          </span>
        </div>
        <p className="border-t border-white/10 pt-5 text-xs text-white/55">
          {apiEnabled
            ? "Live deployment — uploads are verified end to end by the AI agent."
            : "Demo build — data is simulated and refreshed on reload."}
        </p>
      </div>
    </aside>
  );
}
