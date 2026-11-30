"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CircleX,
  Info,
  MessageSquareWarning,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { ApprovalActions, type ApprovalAction } from "@/components/features/approval-actions";
import { DiscrepancyTable } from "@/components/features/discrepancy-table";
import { InvoiceSummaryCard } from "@/components/features/invoice-summary-card";
import { LineItemComparison } from "@/components/features/line-item-comparison";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ConfidenceScore } from "@/components/ui/confidence-score";
import { useInvoiceById } from "@/hooks/use-store";
import { formatDateTime } from "@/lib/format";
import { APPROVAL_STATUS_META } from "@/lib/status";

const RESULT_META: Record<
  ApprovalAction,
  { title: string; description: string; icon: typeof CheckCircle2; panel: string }
> = {
  approve: {
    title: "Invoice approved",
    description: "This invoice was approved and posted for payment. The decision has been recorded in the audit log.",
    icon: CheckCircle2,
    panel: "border-success-200 bg-success-50",
  },
  request_changes: {
    title: "Changes requested",
    description: "The reviewer has been asked for a revised copy. This invoice will stay in review until it is resubmitted.",
    icon: MessageSquareWarning,
    panel: "border-gray-200 bg-gray-50",
  },
  reject: {
    title: "Invoice rejected",
    description: "This invoice was rejected and sent back to the vendor. The decision has been recorded in the audit log.",
    icon: CircleX,
    panel: "border-danger-200 bg-danger-50",
  },
};

export default function ApprovalPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";
  const { invoice, loading } = useInvoiceById(id);
  const [decided, setDecided] = useState<ApprovalAction | null>(null);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status">
        <p className="text-sm text-gray-500">Loading invoice…</p>
      </div>
    );
  }

  if (!invoice) notFound();

  const approvalMeta = APPROVAL_STATUS_META[invoice.approval.status];
  const decisionDone = decided !== null || invoice.approval.status === "approved" || invoice.approval.status === "rejected";
  const resultAction: ApprovalAction | null =
    decided ??
    (invoice.approval.status === "approved" ? "approve" : invoice.approval.status === "rejected" ? "reject" : null);
  const ResultIcon = resultAction ? RESULT_META[resultAction].icon : CheckCircle2;

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => router.push(`/invoices/${invoice.id}`)}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-navy-900"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back to {invoice.invoiceNumber}
        </button>
        <PageHeader
          title="Approval Review"
          subtitle={`${invoice.invoiceNumber} · ${invoice.vendor} · Priority: ${invoice.approval.priority}`}
          actions={
            <Badge tone={approvalMeta.tone} dot>
              {approvalMeta.label}
            </Badge>
          }
        />
      </div>

      {resultAction ? (
        <div
          role="status"
          className={`flex flex-wrap items-center gap-4 rounded-xl border px-5 py-4 ${RESULT_META[resultAction].panel}`}
        >
          <ResultIcon
            aria-hidden
            className={
              resultAction === "approve"
                ? "h-8 w-8 text-success-600"
                : resultAction === "reject"
                  ? "h-8 w-8 text-danger-600"
                  : "h-8 w-8 text-navy-700"
            }
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-sm font-semibold text-navy-900">{RESULT_META[resultAction].title}</p>
            <p className="text-xs text-gray-600">{RESULT_META[resultAction].description}</p>
          </div>
          <div className="flex gap-3">
            <ButtonLink size="sm" variant="outline" href={`/invoices/${invoice.id}`}>
              View Invoice
            </ButtonLink>
            <ButtonLink size="sm" href="/approvals">
              Go to Approvals
            </ButtonLink>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Why this invoice needs review</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {invoice.status === "missing_po" ? (
                <p className="flex items-start gap-2.5 text-sm text-gray-700">
                  <ShieldAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-warning-600" />
                  No purchase order matching this vendor, date and amount exists in your ERP. The line
                  items cannot be verified against an agreed order, so the invoice needs a manual
                  review before payment.
                </p>
              ) : invoice.discrepancies.length > 0 ? (
                <>
                  <DiscrepancyTable discrepancies={invoice.discrepancies} />
                  <p className="text-xs text-gray-400">
                    The AI detected the issues above during line-item matching against{" "}
                    {invoice.poNumber ?? "the purchase order"}.
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-700">
                  This invoice is waiting for a decision before it can continue to payment.
                </p>
              )}
              {invoice.approval.reason ? (
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-xs text-gray-500">Routing reason</p>
                  <p className="mt-0.5 text-sm font-medium text-navy-900">{invoice.approval.reason}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Line Item Comparison</CardTitle>
              {invoice.lineItems.length > 0 ? (
                <Badge tone={invoice.lineItems.some((li) => li.matchStatus !== "matched") ? "danger" : "success"} dot>
                  {invoice.lineItems.some((li) => li.matchStatus !== "matched") ? "Mismatches found" : "All matched"}
                </Badge>
              ) : null}
            </CardHeader>
            <CardContent>
              <LineItemComparison lineItems={invoice.lineItems} currency={invoice.currency} />
            </CardContent>
          </Card>

          {invoice.approval.comments.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Comments</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {invoice.approval.comments.map((comment, index) => (
                  <div key={index} className="rounded-lg border border-gray-200 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-700 text-[9px] font-bold text-white">
                        {comment.author
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span className="text-xs font-semibold text-navy-900">{comment.author}</span>
                      <span className="text-xs text-gray-400">{formatDateTime(comment.at)}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-700">{comment.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4">
          <InvoiceSummaryCard invoice={invoice} />

          <Card>
            <CardHeader>
              <CardTitle>AI Confidence</CardTitle>
            </CardHeader>
            <CardContent>
              <ConfidenceScore score={invoice.confidenceScore} />
            </CardContent>
          </Card>

          <Card className={decisionDone ? undefined : "border-gray-200"}>
            <CardHeader>
              <CardTitle>{decisionDone ? "Decision" : "Your Decision"}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {!decisionDone ? (
                <>
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                    <TriangleAlert aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning-600" />
                    Your decision is recorded in the audit log and the vendor is informed automatically.
                    Use Request Changes to send the invoice back for corrections.
                  </p>
                  <ApprovalActions
                    invoice={invoice}
                    onActionComplete={(action) => setDecided(action)}
                  />
                </>
              ) : (
                <p className="flex items-center gap-2 text-sm text-gray-600">
                  <Info aria-hidden className="h-4 w-4 text-gray-400" />
                  {invoice.approval.status === "changes_requested"
                    ? "Changes requested — this invoice remains in review."
                    : `This invoice was ${invoice.approval.status} — no further action on this page.`}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}