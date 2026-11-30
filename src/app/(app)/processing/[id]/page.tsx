"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  FileText,
  Loader2,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Timeline } from "@/components/ui/timeline";
import { useInvoices } from "@/hooks/use-store";
import type { ProcessingPhase } from "@/types/invoice";
import { invoiceService } from "@/services/invoiceService";
import { formatDateTime } from "@/lib/format";
import { CURRENT_USER } from "@/lib/constants";
import { apiEnabled } from "@/lib/api";

const PHASE_MESSAGES: Record<Exclude<ProcessingPhase, "done" | "failed" | "queued">, string> = {
  received: "Invoice received — queuing for AI extraction…",
  extracting: "Reading the PDF and extracting vendor, line items and totals…",
  po_lookup: "Searching your ERP for the matching purchase order…",
  matching: "Comparing every line item against the purchase order…",
  discrepancy_check: "Scanning for pricing and quantity discrepancies…",
  routing: "Preparing the verification result and routing decision…",
};

const STEP_DELAY_MS = 1600;

export default function ProcessingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";
  const invoices = useInvoices();
  const invoice = useMemo(
    () => invoices.find((inv) => inv.id === id || inv.invoiceNumber === id),
    [invoices, id]
  );

  const phase = invoice?.processingPhase;
  const terminal = phase === "done" || phase === "failed";
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!invoice || terminal) return;
    const timer = window.setInterval(() => {
      const next = invoiceService.advanceProcessing(id);
      if (next === "done" || next === "failed") {
        window.clearInterval(timer);
        setRedirecting(true);
        window.setTimeout(() => router.replace(`/invoices/${id}`), 1100);
      }
    }, STEP_DELAY_MS);
    return () => window.clearInterval(timer);
  }, [id, invoice, terminal, router]);

  useEffect(() => {
    if (terminal) return;
    const timer = window.setTimeout(() => {
      setRedirecting(true);
      router.replace(`/invoices/${id}`);
    }, 30_000);
    return () => window.clearTimeout(timer);
  }, [id, terminal, router]);

  // In API mode the store syncs from the backend poll rather than the
  // advance() return value — redirect whenever the synced record is terminal.
  useEffect(() => {
    if (!invoice || !terminal || redirecting) return;
    const timer = window.setTimeout(() => {
      setRedirecting(true);
      router.replace(`/invoices/${id}`);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [invoice, terminal, redirecting, id, router]);

  if (!invoice) notFound();

  const completed = invoice.processingSteps.filter((s) => s.status === "completed").length;
  const total = Math.max(invoice.processingSteps.length, 1);
  const progress = Math.round((completed / total) * 100);
  const activeStep = invoice.processingSteps.find((s) => s.status === "active");
  const failedStep = invoice.processingSteps.find((s) => s.status === "failed");
  const statusLine = failedStep
    ? `Failed at “${failedStep.label}”`
    : terminal
      ? "Analysis complete — opening the result…"
      : activeStep
        ? activeStep.label
        : PHASE_MESSAGES[phase as keyof typeof PHASE_MESSAGES] ?? "Processing…";

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Processing Invoice"
        subtitle={`${invoice.invoiceNumber} · ${invoice.documents[0]?.name ?? "Uploaded PDF"}`}
      />

      <Card className="overflow-hidden border-navy-900/50 bg-navy-950 text-white">
        <div aria-hidden className="brass-rule absolute inset-x-0 top-0 z-10 h-px" />
        <CardContent className="relative flex flex-col items-center gap-4 py-10 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-blue-600/25 blur-3xl"
          />
          <div className="relative">
            <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brass-400/30" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-navy-700 to-navy-900 ring-1 ring-brass-400/40 shadow-lg shadow-brass-500/10">
              <ShieldCheck aria-hidden className="h-8 w-8 text-brass-300" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="display-font text-lg font-semibold text-white" aria-live="polite">
              The agent is verifying your invoice
            </h2>
            <p className="text-sm text-blue-100/70" aria-live="polite">
              {terminal && redirecting ? "Redirecting…" : statusLine}
            </p>
          </div>
          <ProgressBar
            value={terminal ? 100 : progress}
            className="w-full max-w-xs [&::-webkit-slider-thumb]:hidden"
          />
          <p className="max-w-sm text-xs leading-relaxed text-blue-100/50">
            {failedStep?.detail ??
              (apiEnabled
                ? "Reading the PDF, matching the purchase order and verifying every line item — usually under a minute."
                : "This usually takes under a minute (simulated in demo mode).")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verification Steps</CardTitle>
        </CardHeader>
        <CardContent>
          <Timeline steps={invoice.processingSteps} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload Details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p className="flex items-start justify-between gap-4">
              <span className="text-gray-500">File</span>
              <span className="flex items-center gap-1.5 font-medium text-navy-900">
                <FileText aria-hidden className="h-3.5 w-3.5 text-danger-500" />
                {invoice.documents[0]?.name ?? "No file recorded"}
              </span>
            </p>
            <p className="flex items-start justify-between gap-4">
              <span className="text-gray-500">Uploaded by</span>
              <span className="font-medium text-navy-900">{invoice.uploadedBy || CURRENT_USER.name}</span>
            </p>
            <p className="flex items-start justify-between gap-4">
              <span className="text-gray-500">Uploaded at</span>
              <span className="font-medium text-navy-900">
                {invoice.uploadedAt === "—" ? "—" : formatDateTime(invoice.uploadedAt)}
              </span>
            </p>
            <p className="flex items-start justify-between gap-4">
              <span className="text-gray-500">Vendor</span>
              <span className="text-right font-medium text-navy-900">{invoice.vendor}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>What happens next</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {terminal ? (
              <>
                <p className="text-sm text-gray-500">
                  Verification finished. The result — an automatic approval or a review request —
                  is now on the invoice page.
                </p>
                <div className="flex gap-3 pt-1">
                  <ButtonLink href={`/invoices/${invoice.id}`}>
                    <ArrowRight aria-hidden className="h-4 w-4" />
                    View Result
                  </ButtonLink>
                  <Button variant="outline" onClick={() => router.push("/upload")}>
                    <UploadCloud aria-hidden className="h-4 w-4" />
                    Upload Another
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-500">
                  Each step streams live: extraction, PO lookup, line-item matching and discrepancy
                  checks. You can close this page — processing continues and the result appears in
                  your invoice list.
                </p>
                <p className="flex items-center gap-2 pt-1 text-xs text-gray-400">
                  <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />
                  {apiEnabled
                    ? "Streaming live from the AI verification pipeline."
                    : `Step advances every ~${STEP_DELAY_MS / 1000}s in demo mode.`}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}