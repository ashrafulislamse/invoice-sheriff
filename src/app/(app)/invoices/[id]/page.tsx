"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleX,
  Cpu,
  Download,
  FileText,
  Info,
  ScrollText,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { ApprovalActions } from "@/components/features/approval-actions";
import { DiscrepancyTable } from "@/components/features/discrepancy-table";
import { InvoiceSummaryCard } from "@/components/features/invoice-summary-card";
import { LineItemComparison } from "@/components/features/line-item-comparison";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { Stepper, type StepperStep } from "@/components/ui/stepper";
import { Timeline } from "@/components/ui/timeline";
import { useToast } from "@/components/ui/toast";
import { useAuditEvents, useInvoiceById } from "@/hooks/use-store";
import type { Invoice } from "@/types/invoice";
import { invoiceService, downloadInvoicePdf } from "@/services/invoiceService";
import { formatCurrency, formatDateTime, formatDate, getConfidenceLabel } from "@/lib/format";
import { getAuditStatusTone, getInvoiceStatusMeta, APPROVAL_STATUS_META } from "@/lib/status";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

const PRIORITY_TEXT: Record<Invoice["approval"]["priority"], string> = {
  low: "Low priority",
  medium: "Medium priority",
  high: "High priority",
};

function lifecycleFor(invoice: Invoice): StepperStep[] {
  const done = invoice.status === "completed" || invoice.status === "approved";
  const inReview =
    invoice.status === "mismatch" ||
    invoice.status === "missing_po" ||
    invoice.status === "pending_approval";
  const rejected = invoice.status === "rejected";
  const processing = invoice.status === "processing";

  return [
    { id: "uploaded", label: "Uploaded", status: "completed" },
    {
      id: "ai",
      label: "AI Processing",
      status: processing ? "active" : "completed",
    },
    {
      id: "verification",
      label: "Verification",
      status: processing ? "pending" : done || inReview || rejected ? "completed" : "pending",
    },
    {
      id: "review",
      label: "Review",
      status: processing ? "pending" : inReview ? "active" : done || rejected ? "completed" : "pending",
    },
    {
      id: "approval",
      label: "Approval",
      status: processing ? "pending" : done ? "completed" : rejected ? "failed" : "pending",
    },
  ];
}

function StatusBanner({ invoice }: { invoice: Invoice }) {
  if (invoice.status === "processing") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4" role="status">
        <p className="text-sm font-medium text-navy-900">
          AI verification is in progress for {invoice.invoiceNumber}.
        </p>
        <ButtonLink size="sm" href={`/processing/${invoice.id}`}>
          View Progress <ArrowRight aria-hidden className="h-3.5 w-3.5" />
        </ButtonLink>
      </div>
    );
  }

  if (invoice.status === "completed") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success-200 bg-success-50 px-5 py-4" role="status">
        <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <CheckCircle2 aria-hidden className="h-4 w-4 text-success-600" />
          This invoice matched its purchase order {invoice.poNumber ?? ""} — no discrepancies found. No
          approval required.
        </p>
        <Badge tone="success">Auto-Approved</Badge>
      </div>
    );
  }

  if (invoice.status === "approved") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success-200 bg-success-50 px-5 py-4" role="status">
        <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <CheckCircle2 aria-hidden className="h-4 w-4 text-success-600" />
          Approved by {invoice.approval.assignedTo}
          {invoice.approval.decidedAt ? ` on ${formatDate(invoice.approval.decidedAt)}` : ""} and posted
          for payment.
        </p>
        <Badge tone="success" dot>
          Approved
        </Badge>
      </div>
    );
  }

  if (invoice.status === "rejected") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-200 bg-danger-50 px-5 py-4" role="status">
        <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <CircleX aria-hidden className="h-4 w-4 text-danger-600" />
          This invoice was rejected and sent back to the vendor.
        </p>
        <Badge tone="danger" dot>
          Rejected
        </Badge>
      </div>
    );
  }

  if (invoice.status === "missing_po") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-200 bg-warning-50 px-5 py-4" role="status">
        <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <TriangleAlert aria-hidden className="h-4 w-4 text-warning-600" />
          No matching purchase order was found for this invoice. A manual review is required before it
          can be processed.
        </p>
        <ButtonLink size="sm" variant="warning" href={`/invoices/${invoice.id}/approval`}>
          Review Now <ArrowRight aria-hidden className="h-3.5 w-3.5" />
        </ButtonLink>
      </div>
    );
  }

  if (invoice.approval.status === "changes_requested") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-200 bg-warning-50 px-5 py-4" role="status">
        <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <Info aria-hidden className="h-4 w-4 text-warning-600" />
          Changes were requested on this invoice — the vendor has been asked for a revised copy.
        </p>
        <Badge tone="warning" dot>
          Changes Requested
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger-200 bg-danger-50 px-5 py-4" role="status">
      <p className="flex items-center gap-2 text-sm font-medium text-navy-900">
        <TriangleAlert aria-hidden className="h-4 w-4 text-danger-600" />
        A discrepancy was detected on this invoice — it is awaiting your approval.
      </p>
      <ButtonLink size="sm" variant="danger" href={`/invoices/${invoice.id}/approval`}>
        Review &amp; Approve <ArrowRight aria-hidden className="h-3.5 w-3.5" />
      </ButtonLink>
    </div>
  );
}

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const id = params?.id ?? "";
  const { invoice, loading } = useInvoiceById(id);
  const auditEvents = useAuditEvents();

  const activity = useMemo(() => {
    return auditEvents
      .filter((event) => event.invoiceId === invoice?.id || event.invoiceId === invoice?.invoiceNumber)
      .reverse();
  }, [auditEvents, invoice]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status">
        <p className="text-sm text-gray-500">Loading invoice…</p>
      </div>
    );
  }

  if (!invoice) notFound();

  const meta = getInvoiceStatusMeta(invoice.status);
  const isError = invoice.status === "processing_error" || invoice.status === "upload_error";
  const canApprove =
    invoice.approval.status === "pending" || invoice.approval.status === "changes_requested";

  // The shared Invoice type doesn't declare pdfUri yet — read it defensively
  // (invoice-level, falling back to the first document) so the download button
  // only enables when a PDF location actually exists.
  const pdfUri =
    (invoice as Invoice & { pdfUri?: string }).pdfUri ??
    (invoice.documents[0] as (Invoice["documents"][number] & { pdfUri?: string }) | undefined)?.pdfUri;
  const canDownload = typeof pdfUri === "string" && pdfUri.length > 0;

  const confidence = getConfidenceLabel(invoice.confidenceScore);

  const handleDownload = async () => {
    try {
      await downloadInvoicePdf(invoice);
    } catch (error) {
      toast({
        variant: "error",
        title: "Download failed",
        description: error instanceof ApiError ? error.message : "Please try again.",
      });
    }
  };

  const handleRetry = async () => {
    await invoiceService.retryProcessing(invoice.id);
    toast({
      variant: "info",
      title: "Retry started",
      description: `${invoice.invoiceNumber} is being processed again.`,
    });
    router.push(`/processing/${invoice.id}`);
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => router.push("/invoices")}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-900"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            All Invoices
          </button>
          <PageHeader
            title={invoice.invoiceNumber}
            subtitle={`${invoice.vendor} · ${invoice.vendorTaxId === "—" ? "Tax ID unavailable" : invoice.vendorTaxId}`}
          />
        </div>
        <div className="flex shrink-0 items-center gap-3 pt-2">
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
          <Button variant="outline" size="sm" onClick={handleDownload} disabled={!canDownload}>
            <Download aria-hidden className="h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <StatusBanner invoice={invoice} />

      {!isError ? <Card className="p-5"><Stepper steps={lifecycleFor(invoice)} /></Card> : null}

      {isError ? (
        <Card>
          <CardContent className="p-0">
            <ErrorState
              icon={invoice.status === "upload_error" ? Upload : ScrollText}
              title={
                invoice.error?.type === "UploadError"
                  ? "Upload Failed"
                  : "Processing Failed"
              }
              description={`${invoice.error?.message ?? "An unexpected error occurred."} (${invoice.error?.code ?? "Unknown code"}). ${
                invoice.error?.referenceId ? `Reference: ${invoice.error.referenceId}.` : ""
              }`}
              actions={[
                invoice.status === "upload_error"
                  ? { label: "Try Again", onClick: () => router.push("/upload"), variant: "primary" }
                  : { label: "Retry Processing", onClick: handleRetry, variant: "primary" },
                { label: "Back to Invoices", onClick: () => router.push("/invoices"), variant: "outline" },
              ]}
            />
          </CardContent>
        </Card>
      ) : null}

      {isError && invoice.status === "processing_error" && invoice.processingSteps.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Processing Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline steps={invoice.processingSteps} />
          </CardContent>
        </Card>
      ) : null}

      {!isError ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="flex flex-col gap-4 xl:col-span-2">
            {invoice.lineItems.length > 0 ? (
              <Card>
                <CardHeader className="flex-row items-center justify-between">
                  <CardTitle>PO vs Invoice Comparison</CardTitle>
                  <Badge tone={invoice.status === "completed" ? "success" : "danger"} dot>
                    {invoice.lineItems.filter((li) => li.matchStatus !== "matched").length > 0
                      ? `${invoice.lineItems.filter((li) => li.matchStatus !== "matched").length} flagged`
                      : "All items matched"}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <LineItemComparison lineItems={invoice.lineItems} currency={invoice.currency} />
                </CardContent>
              </Card>
            ) : null}

            {invoice.discrepancies.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Detected Discrepancies</CardTitle>
                </CardHeader>
                <CardContent>
                  <DiscrepancyTable discrepancies={invoice.discrepancies} />
                </CardContent>
              </Card>
            ) : null}

            {invoice.documents.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Documents</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  {invoice.documents.map((document) => (
                    <div
                      key={document.name}
                      className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3"
                    >
                      <FileText aria-hidden className="h-5 w-5 text-danger-500" />
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium text-navy-900">{document.name}</span>
                        <span className="text-xs text-gray-400">
                          {document.size} · {formatDate(document.uploadedAt)}
                        </span>
                      </div>
                      <span className="ml-auto rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold uppercase text-gray-500">
                        PDF
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {activity.length > 0 ? (
                  <ol className="flex flex-col">
                    {activity.map((event, index) => {
                      const tone = getAuditStatusTone(event.status);
                      const Icon =
                        tone === "danger"
                          ? CircleX
                          : tone === "warning"
                            ? TriangleAlert
                            : tone === "info"
                              ? Info
                              : CheckCircle2;
                      return (
                        <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                          {index < activity.length - 1 ? (
                            <span aria-hidden className="absolute left-[10px] top-6 h-[calc(100%-0.75rem)] w-0.5 bg-gray-100" />
                          ) : null}
                          <Icon
                            aria-hidden
                            className={cn(
                              "relative z-10 mt-0.5 h-5 w-5 shrink-0",
                              tone === "danger" && "text-danger-600",
                              tone === "warning" && "text-warning-600",
                              tone === "info" && "text-navy-600",
                              tone === "success" && "text-success-600"
                            )}
                          />
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <p className="text-sm font-medium text-navy-900">{event.action}</p>
                            <p className="text-xs text-gray-500">{event.description}</p>
                            <p className="text-xs text-gray-400">
                              {event.actor} · {formatDateTime(event.timestamp)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="py-6 text-center text-sm text-gray-400">No activity recorded yet.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-4">
            <InvoiceSummaryCard invoice={invoice} />

            <Card className="overflow-hidden border-navy-700/40 bg-navy-950 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brass-400/15 ring-1 ring-brass-400/40">
                    <Cpu aria-hidden className="h-3.5 w-3.5 text-brass-300" />
                  </span>
                  Agent Verdict
                </CardTitle>
              </CardHeader>
              <CardContent className="relative flex flex-col gap-4">
                {invoice.agentSummary ? (
                  <blockquote className="rounded-lg border-l-2 border-brass-400/50 bg-white/[0.05] px-4 py-3 text-sm leading-relaxed text-white/85">
                    <span aria-hidden className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-300">
                      Written by the AI agent
                    </span>
                    {invoice.agentSummary}
                  </blockquote>
                ) : null}
                {invoice.confidenceScore !== null ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={cn(
                          "data-num text-2xl font-semibold tabular-nums",
                          confidence.variant === "success" && "text-success-500",
                          confidence.variant === "warning" && "text-warning-500",
                          confidence.variant === "danger" && "text-danger-500",
                          confidence.variant === "neutral" && "text-gray-400"
                        )}
                      >
                        {invoice.confidenceScore.toFixed(1)}%
                      </span>
                      <span className="text-xs font-medium text-navy-100">{confidence.label}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          confidence.variant === "success" && "bg-success-500",
                          confidence.variant === "warning" && "bg-warning-500",
                          confidence.variant === "danger" && "bg-danger-500"
                        )}
                        style={{ width: `${Math.min(100, invoice.confidenceScore)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-white/55">AI verification unavailable for this invoice.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Approval Status</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Status</span>
                  <Badge tone={APPROVAL_STATUS_META[invoice.approval.status].tone} dot>
                    {APPROVAL_STATUS_META[invoice.approval.status].label}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Assigned to</span>
                  <span className="text-sm font-medium text-navy-900">
                    {invoice.approval.assignedTo} · {invoice.approval.assignedRole}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Priority</span>
                  <span className="text-sm font-medium text-navy-900">
                    {PRIORITY_TEXT[invoice.approval.priority]}
                  </span>
                </div>
                {invoice.approval.reason ? (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5">
                    <p className="text-xs text-gray-500">
                      {invoice.approval.status === "approved" ? "Decision" : "Reason"}
                    </p>
                    <p className="mt-0.5 text-sm text-navy-900">{invoice.approval.reason}</p>
                  </div>
                ) : null}
                {invoice.approval.comments.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {invoice.approval.comments.map((comment, index) => (
                      <div key={index} className="rounded-lg border border-gray-200 px-3.5 py-2.5">
                        <p className="text-xs font-medium text-navy-900">{comment.author}</p>
                        <p className="mt-0.5 text-sm text-gray-700">{comment.text}</p>
                        <p className="mt-1 text-xs text-gray-400">{formatDateTime(comment.at)}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
                {canApprove ? <ApprovalActions invoice={invoice} className="pt-2" /> : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Totals</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Subtotal</span>
                  <span className="text-sm tabular-nums text-navy-900">
                    {formatCurrency(invoice.subtotal, invoice.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Tax</span>
                  <span className="text-sm tabular-nums text-navy-900">
                    {formatCurrency(invoice.taxAmount, invoice.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-gray-100 pt-2.5">
                  <span className="text-sm font-medium text-navy-900">Total</span>
                  <span className="text-base font-bold tabular-nums text-navy-900">
                    {formatCurrency(invoice.totalAmount, invoice.currency)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {invoice.status === "pending_approval" ||
            invoice.status === "mismatch" ||
            invoice.status === "missing_po" ? (
              <Card className="border-gray-200 bg-white">
                <CardContent className="flex flex-col gap-2 py-4">
                  <p className="text-sm font-semibold text-navy-900">Decision needed</p>
                  <p className="text-xs text-gray-600">
                    Compare the flagged line items, then approve, request changes or reject from the
                    review screen.
                  </p>
                  <ButtonLink size="sm" href={`/invoices/${invoice.id}/approval`}>
                    Open Review <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </ButtonLink>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}