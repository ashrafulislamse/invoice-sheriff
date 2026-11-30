"use client";

import { useState } from "react";
import { Check, MessageSquareWarning, X } from "lucide-react";
import type { Invoice } from "@/types/invoice";
import { approvalService } from "@/services/approvalService";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

export type ApprovalAction = "approve" | "reject" | "request_changes";

interface ApprovalActionsProps {
  invoice: Invoice;
  onActionComplete?: (action: ApprovalAction) => void;
  className?: string;
  compact?: boolean;
}

/**
 * Approval controls — Approve / Request Changes / Reject.
 * Each action: confirmation → service call → audit event → toast feedback.
 */
export function ApprovalActions({ invoice, onActionComplete, className, compact }: ApprovalActionsProps) {
  const { toast } = useToast();
  const [pendingAction, setPendingAction] = useState<ApprovalAction | null>(null);
  const [requestChangesOpen, setRequestChangesOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState<ApprovalAction | null>(null);

  const disabled = invoice.approval.status === "approved" || invoice.approval.status === "rejected";

  const runAction = async (action: ApprovalAction, commentValue?: string) => {
    setBusy(action);
    try {
      if (action === "approve") {
        await approvalService.approve(invoice.id, commentValue);
        toast({ variant: "success", title: "Invoice approved", description: `${invoice.invoiceNumber} has been approved and an audit event was recorded.` });
      } else if (action === "reject") {
        await approvalService.reject(invoice.id, commentValue);
        toast({ variant: "warning", title: "Invoice rejected", description: `${invoice.invoiceNumber} was rejected.` });
      } else if (action === "request_changes") {
        await approvalService.requestChanges(invoice.id, commentValue ?? "");
        toast({ variant: "info", title: "Changes requested", description: `The reviewer has been notified about ${invoice.invoiceNumber}.` });
      }
      onActionComplete?.(action);
    } catch (error) {
      toast({
        variant: "error",
        title: "Action failed",
        description: error instanceof ApiError ? error.message : "Please try again.",
      });
    } finally {
      setBusy(null);
      setPendingAction(null);
      setRequestChangesOpen(false);
      setComment("");
    }
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {!compact ? (
        <div className="flex flex-col gap-3">
          <Button
            variant="success"
            size="lg"
            icon={<Check aria-hidden className="h-4 w-4" />}
            onClick={() => setPendingAction("approve")}
            disabled={disabled}
          >
            Approve Invoice
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              icon={<MessageSquareWarning aria-hidden className="h-4 w-4" />}
              onClick={() => setRequestChangesOpen(true)}
              disabled={disabled}
            >
              Request Changes
            </Button>
            <Button
              variant="outline"
              className="text-danger-700 hover:border-danger-300 hover:bg-danger-50"
              icon={<X aria-hidden className="h-4 w-4" />}
              onClick={() => setPendingAction("reject")}
              disabled={disabled}
            >
              Reject
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="success" onClick={() => setPendingAction("approve")} disabled={disabled}>
            Approve
          </Button>
          <Button size="sm" variant="outline" onClick={() => setRequestChangesOpen(true)} disabled={disabled}>
            Request Changes
          </Button>
          <Button size="sm" variant="danger" onClick={() => setPendingAction("reject")} disabled={disabled}>
            Reject
          </Button>
        </div>
      )}

      {disabled ? (
        <p className="text-xs text-gray-400">
          This invoice has already been {invoice.approval.status === "approved" ? "approved" : "rejected"}.
        </p>
      ) : null}

      <ConfirmDialog
        open={pendingAction === "approve"}
        onClose={() => setPendingAction(null)}
        onConfirm={() => runAction("approve", comment || undefined)}
        title="Approve invoice?"
        description={`${invoice.invoiceNumber} will be marked as approved and posted for payment. This action is recorded in the audit log.`}
        confirmLabel="Approve Invoice"
        tone="success"
        loading={busy === "approve"}
      />

      <ConfirmDialog
        open={pendingAction === "reject"}
        onClose={() => setPendingAction(null)}
        onConfirm={() => runAction("reject", comment || undefined)}
        title="Reject invoice?"
        description={`${invoice.invoiceNumber} will be rejected and sent back to the vendor. This action is recorded in the audit log.`}
        confirmLabel="Reject Invoice"
        tone="danger"
        loading={busy === "reject"}
      />

      <Modal
        open={requestChangesOpen}
        onClose={() => setRequestChangesOpen(false)}
        title="Request changes"
        description={`Describe the changes required for ${invoice.invoiceNumber}. A comment is required.`}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="change-comment" className="text-xs font-medium text-gray-700">
              Comment
            </label>
            <textarea
              id="change-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              placeholder="e.g. Please provide an updated quotation matching the PO unit price…"
              className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-navy-900 placeholder:text-gray-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-brass-500/30"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setRequestChangesOpen(false)} disabled={busy !== null}>
              Cancel
            </Button>
            <Button
              variant="warning"
              onClick={() => runAction("request_changes", comment)}
              loading={busy === "request_changes"}
              disabled={busy !== null || comment.trim().length === 0}
            >
              Submit Request
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}