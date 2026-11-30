/**
 * approvalService — mock approval workflow.
 * approve / reject / request-changes with cross-service side effects
 * (invoice state, audit events, notifications).
 */

import type { ApprovalStatus, Invoice } from "@/types/invoice";
import { simulateLatency } from "@/lib/store";
import { CURRENT_USER } from "@/lib/constants";
import { api, apiEnabled } from "@/lib/api";
import { invoiceService } from "./invoiceService";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

/** API mode: after a decision, re-sync every affected store (the backend
 * wrote the invoice, audit events and notification server-side). */
async function refreshAfterDecision(): Promise<void> {
  await Promise.all([
    invoiceService.refresh(),
    auditService.refresh(),
    notificationService.refresh(),
  ]);
}

function nowIso(): string {
  return new Date().toISOString();
}

function setApproval(
  invoice: Invoice,
  status: ApprovalStatus,
  comment?: string
): Invoice {
  const comments = comment
    ? [...invoice.approval.comments, { author: CURRENT_USER.name, text: comment, at: nowIso() }]
    : invoice.approval.comments;
  return {
    ...invoice,
    approval: {
      ...invoice.approval,
      status,
      decidedAt: nowIso(),
      comments,
    },
  };
}

export const approvalService = {
  /** Invoices currently awaiting an approval decision. */
  getApprovals: (): Invoice[] =>
    invoiceService
      .getInvoices()
      .filter(
        (inv) =>
          inv.approval.status === "pending" || inv.approval.status === "changes_requested"
      ),

  async approve(id: string, comment?: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/approvals/${encodeURIComponent(id)}/approve`, {
        comment: comment ?? null,
      });
      await refreshAfterDecision();
      return;
    }

    await simulateLatency(700);
    const invoice = invoiceService.getInvoice(id);
    if (!invoice) return;

    invoiceService.updateInvoice(id, (inv) => ({
      ...setApproval(inv, "approved", comment),
      status: "approved",
      processingPhase: "done",
    }));
    auditService.addEvent({
      actor: CURRENT_USER.name,
      action: "Invoice approved",
      module: "Approval",
      invoiceId: invoice.id,
      description: `${invoice.invoiceNumber} approved by ${CURRENT_USER.role}${comment ? ` — “${comment}”` : ""}.`,
      status: "success",
    });
    notificationService.add({
      type: "approved",
      title: "Invoice approved",
      description: `${invoice.invoiceNumber} was approved and posted for payment.`,
      module: "Approval",
      link: `/invoices/${invoice.id}`,
    });
  },

  async reject(id: string, comment?: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/approvals/${encodeURIComponent(id)}/reject`, {
        comment: comment ?? null,
      });
      await refreshAfterDecision();
      return;
    }

    await simulateLatency(700);
    const invoice = invoiceService.getInvoice(id);
    if (!invoice) return;

    invoiceService.updateInvoice(id, (inv) => ({
      ...setApproval(inv, "rejected", comment),
      status: "rejected",
    }));
    auditService.addEvent({
      actor: CURRENT_USER.name,
      action: "Invoice rejected",
      module: "Approval",
      invoiceId: invoice.id,
      description: `${invoice.invoiceNumber} rejected${comment ? ` — “${comment}”` : ""}.`,
      status: "error",
    });
    notificationService.add({
      type: "rejected",
      title: "Invoice rejected",
      description: `${invoice.invoiceNumber} was rejected during approval review.`,
      module: "Approval",
      link: `/invoices/${invoice.id}`,
    });
  },

  /** Request Changes requires a comment (validated by the UI). */
  async requestChanges(id: string, comment: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/approvals/${encodeURIComponent(id)}/request-changes`, {
        comment,
      });
      await refreshAfterDecision();
      return;
    }

    await simulateLatency(700);
    const invoice = invoiceService.getInvoice(id);
    if (!invoice) return;

    invoiceService.updateInvoice(id, (inv) => ({
      ...setApproval(inv, "changes_requested", comment),
      status: "pending_approval",
    }));
    auditService.addEvent({
      actor: CURRENT_USER.name,
      action: "Requested changes",
      module: "Approval",
      invoiceId: invoice.id,
      description: `Changes requested on ${invoice.invoiceNumber} — “${comment}”`,
      status: "warning",
    });
    notificationService.add({
      type: "approval",
      title: "Changes requested",
      description: `Changes were requested on ${invoice.invoiceNumber}.`,
      module: "Approval",
      link: `/invoices/${invoice.id}/approval`,
    });
  },
};