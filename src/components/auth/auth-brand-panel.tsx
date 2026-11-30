"use client";

import {
  BadgeCheck,
  FileSearch,
  ScanLine,
  ScrollText,
  ShieldAlert,
} from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { apiEnabled } from "@/lib/api";

const FEATURES = [
  { icon: ScanLine, title: "Smart Invoice Extraction" },
  { icon: FileSearch, title: "PO Matching" },
  { icon: ShieldAlert, title: "Discrepancy Detection" },
  { icon: BadgeCheck, title: "Approval Routing" },
  { icon: ScrollText, title: "Audit Trail" },
] as const;

/** Compact document illustration — subtle, on-brand, no external asset. */
function InvoiceIllustration() {
  return (
    <div
      aria-hidden
      className="card-sheen w-44 rounded-xl border border-white/20 bg-white/10 p-3.5 shadow-raised backdrop-blur-sm"
    >
      <div className="flex items-center justify-between">
        <span className="h-2.5 w-2.5 rounded-sm bg-sky-300/90" />
        <span className="h-2.5 w-14 rounded-full bg-white/30" />
      </div>
      <div className="mt-3.5 flex flex-col gap-1.5">
        <span className="h-1.5 w-full rounded-full bg-white/25" />
        <span className="h-1.5 w-4/5 rounded-full bg-white/20" />
        <span className="h-1.5 w-3/5 rounded-full bg-white/15" />
      </div>
      <div className="mt-3.5 flex items-end justify-between">
        <div className="flex w-2/3 flex-col gap-1">
          <span className="h-1.5 w-full rounded-full bg-white/20" />
          <span className="h-1.5 w-5/6 rounded-full bg-white/15" />
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 ring-2 ring-blue-400/40">
          <BadgeCheck className="h-3.5 w-3.5 text-white" />
        </span>
      </div>
    </div>
  );
}

/** Left marketing panel of the split-screen authentication layout. */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex xl:p-14">
      {/* Layered background: navy gradient + blue glow + fine grid */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 520px at 85% -10%, rgb(37 99 235 / 0.35), transparent 60%)," +
            "radial-gradient(700px 500px at -15% 110%, rgb(58 130 246 / 0.14), transparent 55%)," +
            "linear-gradient(160deg, #0c1626 0%, #14253f 55%, #10203a 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 30% 30%, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 30% 30%, black 30%, transparent 75%)",
        }}
      />
      <div
        aria-hidden
        className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-12">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <FileSearch aria-hidden className="h-5 w-5 text-white" />
          </span>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
            <span className="text-xs text-navy-200">{APP_TAGLINE}</span>
          </div>
        </div>

        <div className="flex max-w-md flex-col gap-5">
          <h2 className="text-3xl font-bold leading-snug tracking-tight xl:text-4xl">
            AI-Powered Invoice Verification Agent
          </h2>
          <p className="text-sm leading-relaxed text-navy-200">
            Automatically verify invoices, match them with purchase orders, detect
            discrepancies, and streamline approvals.
          </p>
          <InvoiceIllustration />
        </div>
      </div>

      <div className="relative flex flex-col gap-8">
        <ul className="flex max-w-md flex-col gap-3.5">
          {FEATURES.map(({ icon: Icon, title }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10">
                <Icon aria-hidden className="h-3.5 w-3.5 text-sky-300" />
              </span>
              <span className="text-sm font-medium">{title}</span>
            </li>
          ))}
        </ul>
        <p className="border-t border-white/10 pt-5 text-xs text-navy-300">
          {apiEnabled
            ? "Live on Cloudflare — invoices are verified by the AI agent against real purchase-order data."
            : "Demo build for the hackathon — data is simulated and refreshed on reload."}
        </p>
      </div>
    </aside>
  );
}
