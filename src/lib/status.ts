/**
 * Central status presentation map — one consistent badge treatment app-wide.
 */

import type { AuditEventStatus, InvoiceStatus, StepStatus } from "@/types/invoice";

export type Tone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple"
  | "processing";

export interface StatusMeta {
  label: string;
  tone: Tone;
  dot: boolean;
}

export const INVOICE_STATUS_META: Record<InvoiceStatus, StatusMeta> = {
  processing: { label: "AI Processing", tone: "processing", dot: true },
  matched: { label: "Matched", tone: "success", dot: true },
  mismatch: { label: "Mismatch Detected", tone: "danger", dot: true },
  missing_po: { label: "Missing PO", tone: "warning", dot: true },
  pending_approval: { label: "Pending Approval", tone: "warning", dot: true },
  approved: { label: "Approved", tone: "success", dot: true },
  rejected: { label: "Rejected", tone: "danger", dot: true },
  processing_error: { label: "Processing Error", tone: "danger", dot: true },
  upload_error: { label: "Upload Error", tone: "danger", dot: true },
  completed: { label: "Completed", tone: "success", dot: true },
};

export const APPROVAL_STATUS_META: Record<
  "not_required" | "pending" | "approved" | "rejected" | "changes_requested",
  StatusMeta
> = {
  not_required: { label: "No Approval Required", tone: "neutral", dot: false },
  pending: { label: "Pending Approval", tone: "warning", dot: true },
  approved: { label: "Approved", tone: "success", dot: true },
  rejected: { label: "Rejected", tone: "danger", dot: true },
  changes_requested: { label: "Changes Requested", tone: "warning", dot: true },
};

export const STEP_STATUS_META: Record<StepStatus, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "neutral" },
  active: { label: "In Progress", tone: "processing" },
  completed: { label: "Completed", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
};

export function getInvoiceStatusMeta(status: InvoiceStatus): StatusMeta {
  return INVOICE_STATUS_META[status] ?? { label: status, tone: "neutral", dot: true };
}

export function getAuditStatusTone(status: AuditEventStatus): Tone {
  switch (status) {
    case "success":
      return "success";
    case "warning":
      return "warning";
    case "error":
      return "danger";
    default:
      return "info";
  }
}