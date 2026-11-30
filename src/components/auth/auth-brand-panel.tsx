"use client";

import { BadgeCheck, FileSearch, ScrollText } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { apiEnabled } from "@/lib/api";

/** Left marketing panel of the split-screen authentication layout. */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex xl:p-14">
      <div className="relative flex flex-col gap-12">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 ring-1 ring-brass-400/40">
            <FileSearch aria-hidden className="h-5 w-5 text-brass-300" />
          </span>
          <div className="flex flex-col">
            <span className="display-font text-lg font-bold tracking-tight">{APP_NAME}</span>
            <span className="text-xs text-white/60">{APP_TAGLINE}</span>
          </div>
        </div>

        <div className="flex max-w-md flex-col gap-6">
          <h2 className="display-font text-3xl font-bold leading-snug tracking-tight xl:text-4xl">
            Every invoice verified{" "}
            <span className="text-brass-300">before</span> a human sees it.
          </h2>
          <p className="text-sm leading-relaxed text-white/70">
            An autonomous agent reads the PDF, matches every line against the purchase
            order, and auto-approves clean invoices. Only genuine discrepancies reach
            your approval queue.
          </p>

          {/* Live agent trace — what the product actually does */}
          <div className="w-72 rounded-xl border border-white/10 bg-white/[0.06] p-4 shadow-raised">
            <div className="flex items-center justify-between">
              <span className="doc-id text-white/80">INV-1022.pdf</span>
              <span className="rounded-full bg-success-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success-500 ring-1 ring-success-500/30">
                Auto-approved
              </span>
            </div>
            <ol className="mt-3 flex flex-col gap-2 text-xs text-white/70">
              <li className="flex items-center gap-2">
                <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-success-500" />
                Extraction complete — 2 line items, RM 12,400.00
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-success-500" />
                Matched PO-5002 — every line within tolerance
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck aria-hidden className="h-3.5 w-3.5 text-success-500" />
                Confidence 99.3% — approved without human touch
              </li>
            </ol>
          </div>
        </div>
      </div>

      <div className="relative flex flex-col gap-6">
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
            ? "Live on Cloudflare — invoices are verified by the AI agent against real purchase-order data."
            : "Demo build — data is simulated and refreshed on reload."}
        </p>
      </div>
    </aside>
  );
}
