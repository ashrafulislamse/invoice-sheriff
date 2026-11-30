/**
 * invoiceService — the invoice workflow.
 *
 * Mock mode: upload → extraction → PO lookup → matching → discrepancy
 * detection → approval routing is simulated in-browser with seeded demo
 * outcomes. API mode: the same function signatures hit the Cloudflare Workers
 * backend (Fireworks agent + D1 + R2); the live processing page polls
 * `advanceProcessing`, which syncs the real backend state into the store.
 */

import { sortedMockInvoices } from "@/mock-data/invoices";
import type { Invoice, ProcessingStep, UploadedFile } from "@/types/invoice";
import { createStore, simulateLatency } from "@/lib/store";
import { generateId } from "@/lib/format";
import { CURRENT_USER } from "@/lib/constants";
import { api, apiEnabled } from "@/lib/api";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

type DemoOutcome = "matched" | "mismatch" | "missing_po" | "error";

export const invoiceStore = createStore<Invoice[]>(
  apiEnabled ? [] : sortedMockInvoices
);

/** Module-private: maps invoice id → simulated outcome for processing. */
const outcomeMap = new Map<string, DemoOutcome>();
invoiceStore.getSnapshot().forEach((inv) => {
  outcomeMap.set(inv.id, outcomeFromStatus(inv));
});

function outcomeFromStatus(inv: Invoice): DemoOutcome {
  switch (inv.status) {
    case "completed":
    case "approved":
      return "matched";
    case "mismatch":
    case "pending_approval":
      return "mismatch";
    case "missing_po":
      return "missing_po";
    default:
      return "error";
  }
}

/**
 * Demo-mode outcome resolver. Filenames map to known demo invoices so the
 * four hackathon journeys can be reliably demonstrated.
 */
function resolveOutcome(name: string, nextNumber: string): { outcome: DemoOutcome; invoiceNumber: string } {
  const n = name.toUpperCase();
  if (n.includes("1023")) return { outcome: "mismatch", invoiceNumber: "INV-1023" };
  if (n.includes("1022")) return { outcome: "matched", invoiceNumber: "INV-1022" };
  if (n.includes("1047")) return { outcome: "missing_po", invoiceNumber: "INV-1047" };
  if (n.includes("1053")) return { outcome: "error", invoiceNumber: "INV-1053" };
  if (n.includes("1054")) return { outcome: "matched", invoiceNumber: "INV-1054" };
  if (n.includes("1055")) return { outcome: "matched", invoiceNumber: "INV-1055" };
  if (n.includes("1056")) return { outcome: "mismatch", invoiceNumber: "INV-1056" };
  if (n.includes("1057")) return { outcome: "error", invoiceNumber: "INV-1057" };
  if (n.includes("1058")) return { outcome: "matched", invoiceNumber: "INV-1058" };
  if (n.includes("1024")) return { outcome: "error", invoiceNumber: "INV-1024" };
  if (n.includes("1025")) return { outcome: "error", invoiceNumber: "INV-1025" };
  if (/(bad|corrupt|broken|error)/.test(n)) {
    return { outcome: "error", invoiceNumber: nextNumber };
  }
  return { outcome: "matched", invoiceNumber: nextNumber };
}

let nextInvoiceNumber = 1060;

function freshSteps(): ProcessingStep[] {
  const labels = [
    "Invoice Received",
    "Extracting Invoice Data",
    "Finding Purchase Order",
    "Matching & Verification",
    "Checking Discrepancies",
    "Routing for Approval",
  ];
  return labels.map((label, i) => ({
    id: `step-${i}`,
    label,
    status: i === 0 ? "active" : "pending",
  }));
}

function freshStepsAllPending(): ProcessingStep[] {
  return freshSteps().map((s, i) => ({ ...s, status: i === 0 ? "active" : ("pending" as const) }));
}

/** Generic record used when an unknown file is uploaded in the demo. */
function genericInvoice(invoiceNumber: string, fileName: string): Invoice {
  const now = new Date().toISOString();
  return {
    id: invoiceNumber,
    invoiceNumber,
    vendor: "Acme Office Systems",
    vendorTaxId: "201901998877",
    poNumber: "PO-5058",
    invoiceDate: "2026-08-27T00:00:00+08:00",
    dueDate: "2026-09-26T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 5200,
    taxAmount: 0,
    totalAmount: 5200,
    status: "processing",
    uploadedBy: CURRENT_USER.name,
    uploadedAt: now,
    processingPhase: "received",
    processingSteps: freshSteps(),
    confidenceScore: null,
    discrepancies: [],
    approval: {
      status: "not_required",
      assignedTo: "—",
      assignedRole: "—",
      priority: "low",
      comments: [],
    },
    lineItems: [
      {
        id: "li-new-1",
        description: "Ergonomic Office Chairs",
        itemCode: "FUR-CHR-01",
        poQuantity: 8,
        invoiceQuantity: 8,
        poUnitPrice: 400,
        invoiceUnitPrice: 400,
        poAmount: 3200,
        invoiceAmount: 3200,
        matchStatus: "matched",
      },
      {
        id: "li-new-2",
        description: "Standing Desk Converters",
        itemCode: "FUR-DSK-02",
        poQuantity: 5,
        invoiceQuantity: 5,
        poUnitPrice: 400,
        invoiceUnitPrice: 400,
        poAmount: 2000,
        invoiceAmount: 2000,
        matchStatus: "matched",
      },
    ],
    documents: [
      {
        name: fileName,
        size: "614.2 KB",
        uploadedAt: now,
        type: "pdf",
      },
    ],
  };
}

export const invoiceService = {
  getInvoices: (): Invoice[] => invoiceStore.getSnapshot(),

  getInvoice: (id: string): Invoice | undefined =>
    invoiceStore.getSnapshot().find((inv) => inv.id === id || inv.invoiceNumber === id),

  getOutcome: (id: string): DemoOutcome => outcomeMap.get(id) ?? "matched",

  /** API mode: pull the latest invoice list from the backend. */
  async refresh(): Promise<void> {
    if (!apiEnabled) return;
    const invoices = await api.get<Invoice[]>("/api/invoices");
    invoiceStore.set(() => invoices);
  },

  /** API mode: pull one invoice's live processing state into the store. */
  async refreshInvoice(id: string): Promise<void> {
    if (!apiEnabled) return;
    try {
      const remote = await api.get<Invoice>(
        `/api/invoices/${encodeURIComponent(id)}/state`
      );
      invoiceStore.set((prev) => {
        const exists = prev.some((inv) => inv.id === remote.id);
        return exists
          ? prev.map((inv) => (inv.id === remote.id ? remote : inv))
          : [remote, ...prev];
      });
    } catch {
      // transient poll failure — the next tick retries
    }
  },

  getSummaryCounts: (source?: Invoice[]) => {
    const invoices = source ?? invoiceStore.getSnapshot();
    const total = invoices.length;
    const approved = invoices.filter(
      (i) => i.status === "completed" || i.status === "approved"
    ).length;
    const needsReview = invoices.filter(
      (i) => i.status === "mismatch" || i.status === "missing_po" || i.status === "pending_approval"
    ).length;
    const processed = invoices.filter(
      (i) =>
        i.status === "completed" ||
        i.status === "processing_error" ||
        i.status === "upload_error"
    ).length;
    const processing = invoices.filter((i) => i.status === "processing").length;
    const rejected = invoices.filter((i) => i.status === "rejected").length;
    return { total, processed, approved, needsReview, processing, rejected };
  },

  /**
   * Upload flow: validates simulation, creates/resets the invoice record and
   * moves it to "processing", then emits audit + notification events.
   * Returns the processing route id.
   */
  async uploadInvoice(
    file: UploadedFile | { name: string; size: number; type: string; lastModified: number; file?: File }
  ): Promise<{ id: string }> {
    if (!/\.(pdf)$/i.test(file.name)) {
      throw new Error("Only PDF files are supported.");
    }

    if (apiEnabled) {
      const form = new FormData();
      if (file.file instanceof File) {
        form.append("file", file.file, file.name);
      } else {
        form.append("file_name", file.name);
      }
      const result = await api.post<{ id: string }>("/api/invoices/upload", form);
      await invoiceService.refresh();
      return result;
    }

    await simulateLatency(800);

    const nextNumber = `INV-${nextInvoiceNumber++}`;
    const { outcome, invoiceNumber } = resolveOutcome(file.name, nextNumber);
    const existing = invoiceStore.getSnapshot().find(
      (inv) => inv.invoiceNumber === invoiceNumber
    );

    const now = new Date().toISOString();
    let record: Invoice;
    if (existing) {
      // Re-upload of a known demo invoice resets it to the processing state.
      record = {
        ...existing,
        status: "processing",
        uploadedAt: now,
        processingPhase: "received",
        processingSteps: freshSteps(),
        error: undefined,
        documents: [{ name: file.name, size: "400 KB", uploadedAt: now, type: "pdf" }],
      };
      invoiceStore.set((prev) => prev.map((inv) => (inv.id === existing.id ? record : inv)));
    } else {
      record = genericInvoice(invoiceNumber, file.name);
      invoiceStore.set((prev) => [record, ...prev]);
    }
    outcomeMap.set(record.id, outcome);

    auditService.addEvent({
      actor: CURRENT_USER.name,
      action: "Invoice uploaded",
      module: "Invoice",
      invoiceId: record.id,
      description: `${file.name} uploaded for processing.`,
      status: "success",
    });
    notificationService.add({
      type: "uploaded",
      title: "Invoice uploaded",
      description: `${file.name} was uploaded and queued for processing.`,
      module: "Invoices",
      link: `/invoices/${record.id}`,
    });

    return { id: record.id };
  },

  /**
   * Advances the processing view.
   *
   * API mode: the backend pipeline drives itself — this triggers a state poll
   * and returns the invoice's current phase; the store sync lands a moment
   * later and the page re-renders. Mock mode: the original step simulation.
   */
  advanceProcessing(id: string): Invoice["processingPhase"] {
    if (apiEnabled) {
      void invoiceService.refreshInvoice(id);
      const local = invoiceStore
        .getSnapshot()
        .find((inv) => inv.id === id || inv.invoiceNumber === id);
      return local?.processingPhase ?? "received";
    }

    const invoice = invoiceStore.getSnapshot().find((inv) => inv.id === id || inv.invoiceNumber === id);
    if (!invoice) return "failed";

    const outcome = outcomeMap.get(invoice.id) ?? "matched";
    const phaseOrder: Invoice["processingPhase"][] = [
      "received",
      "extracting",
      "po_lookup",
      "matching",
      "discrepancy_check",
      "routing",
      "done",
    ];
    const currentIndex = phaseOrder.indexOf(invoice.processingPhase);
    const nextIndex = currentIndex + 1;

    const failStep = (): Invoice["processingPhase"] => {
      const steps = invoice.processingSteps.map((s, i) => {
        if (i < 2) return { ...s, status: "completed" as const };
        if (i === 2)
          return { ...s, status: "failed" as const, detail: "No response from extraction service" };
        return s;
      });
      const failed: Invoice = {
        ...invoice,
        status: "processing_error",
        processingPhase: "failed",
        processingSteps: steps,
        error: {
          code: "PROC-500",
          type: "ProcessingError",
          message: "An unexpected error occurred while processing this invoice.",
          timestamp: new Date().toISOString(),
          referenceId: `REF-${generateId("").toUpperCase().slice(0, 12)}`,
        },
      };
      invoiceStore.set((prev) => prev.map((inv) => (inv.id === id || inv.invoiceNumber === id ? failed : inv)));
      auditService.addEvent({
        actor: "Invoice Sheriff AI",
        action: "Processing failed",
        module: "Processing",
        invoiceId: invoice.id,
        description: `Processing error PROC-500 while processing invoice ${invoice.invoiceNumber}.`,
        status: "error",
      });
      notificationService.add({
        type: "security",
        title: "Processing error",
        description: `${invoice.invoiceNumber} failed during processing. Retry is available.`,
        module: "Invoices",
        link: `/invoices/${invoice.id}`,
      });
      return "failed";
    };

    // Error outcome fails when reaching "Finding Purchase Order" (step 2).
    if (outcome === "error" && nextIndex >= 2) {
      return failStep();
    }

    if (nextIndex >= phaseOrder.length - 1) {
      // Finalize — reach the resolution state.
      const steps = invoice.processingSteps.map((s) => ({ ...s, status: "completed" as const }));
      const finalStatus = outcome === "matched" ? "completed" : outcome === "mismatch" ? "mismatch" : "missing_po";
      const resolved: Invoice = {
        ...invoice,
        status: finalStatus,
        processingPhase: "done",
        processingSteps: steps,
        confidenceScore: outcome === "matched" ? 99.1 : outcome === "mismatch" ? 98.6 : 42,
      };
      invoiceStore.set((prev) => prev.map((inv) => (inv.id === id || inv.invoiceNumber === id ? resolved : inv)));

      if (outcome === "matched") {
        auditService.addEvent({
          actor: "Invoice Sheriff AI",
          action: "Invoice verified",
          module: "Invoice",
          invoiceId: invoice.id,
          description: `Invoice ${invoice.invoiceNumber} matched purchase order ${invoice.poNumber ?? "—"} — no discrepancies found.`,
          status: "success",
        });
        notificationService.add({
          type: "verified",
          title: "Invoice verified",
          description: `${invoice.invoiceNumber} matched ${invoice.poNumber ?? "the purchase order"} — no discrepancies found.`,
          module: "Invoices",
          link: `/invoices/${invoice.id}`,
        });
      } else if (outcome === "mismatch") {
        auditService.addEvent({
          actor: "Invoice Sheriff AI",
          action: "Price mismatch detected",
          module: "Processing",
          invoiceId: invoice.id,
          description: "Line item price exceeds the purchase order price.",
          status: "warning",
        });
        auditService.addEvent({
          actor: "Invoice Sheriff AI",
          action: "Approval requested",
          module: "Approval",
          invoiceId: invoice.id,
          description: `${invoice.invoiceNumber} routed for approval — mismatch detected.`,
          status: "warning",
        });
        notificationService.add({
          type: "approval",
          title: "Invoice requires approval",
          description: `${invoice.invoiceNumber} has a mismatch and is awaiting your approval.`,
          module: "Approval",
          link: `/invoices/${invoice.id}/approval`,
        });
      } else {
        auditService.addEvent({
          actor: "Invoice Sheriff AI",
          action: "Purchase order not found",
          module: "Processing",
          invoiceId: invoice.id,
          description: `No matching purchase order found for invoice ${invoice.invoiceNumber}.`,
          status: "warning",
        });
        notificationService.add({
          type: "approval",
          title: "Purchase order not found",
          description: `${invoice.invoiceNumber} has no matching purchase order.`,
          module: "Invoices",
          link: `/invoices/${invoice.id}`,
        });
      }
      return "done";
    }

    const nextPhase = phaseOrder[nextIndex];
    const steps = invoice.processingSteps.map((s, i) => {
      if (i === nextIndex)
        return { ...s, status: "active" as const, startedAt: new Date().toISOString() };
      if (i < nextIndex)
        return { ...s, status: "completed" as const, completedAt: new Date().toISOString() };
      return s;
    });
    invoiceStore.set((prev) =>
      prev.map((inv) =>
        inv.id === id || inv.invoiceNumber === id
          ? { ...inv, processingPhase: nextPhase, processingSteps: steps }
          : inv
      )
    );
    return nextPhase;
  },

  /** Retry flow. API mode re-runs the real backend pipeline; mock succeeds on the second attempt. */
  async retryProcessing(id: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/invoices/${encodeURIComponent(id)}/retry`);
      await invoiceService.refreshInvoice(id);
      return;
    }

    await simulateLatency(500);
    const invoice = invoiceStore.getSnapshot().find((inv) => inv.id === id || inv.invoiceNumber === id);
    if (!invoice) return;
    outcomeMap.set(invoice.id, "matched");
    invoiceStore.set((prev) =>
      prev.map((inv) =>
        inv.id === id || inv.invoiceNumber === id
          ? {
              ...inv,
              status: "processing" as const,
              processingPhase: "received" as const,
              processingSteps: freshStepsAllPending(),
              error: undefined,
              totalAmount: inv.totalAmount > 0 ? inv.totalAmount : 4400,
              subtotal: inv.subtotal > 0 ? inv.subtotal : 4400,
              lineItems:
                inv.lineItems.length > 0
                  ? inv.lineItems
                  : [
                      {
                        id: "li-retry-1",
                        description: "Office Printers — Multifunction",
                        itemCode: "OF-PRN-770",
                        poQuantity: 4,
                        invoiceQuantity: 4,
                        poUnitPrice: 1100,
                        invoiceUnitPrice: 1100,
                        poAmount: 4400,
                        invoiceAmount: 4400,
                        matchStatus: "matched",
                      },
                    ],
            }
          : inv
      )
    );
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "Retry started",
      module: "Processing",
      invoiceId: invoice.id,
      description: `Processing retried for ${invoice.invoiceNumber}.`,
      status: "info",
    });
  },

  /** Internal updater — used by approvalService for state transitions. */
  updateInvoice: (id: string, updater: (inv: Invoice) => Invoice): void => {
    invoiceStore.set((prev) => prev.map((inv) => (inv.id === id || inv.invoiceNumber === id ? updater(inv) : inv)));
  },

  /** Timeline of activity related to one invoice (demo-composed). */
  getActivityLog: (id: string) =>
    auditService
      .getEvents()
      .filter((e) => e.invoiceId === id)
      .reverse(),
};

/**
 * Downloads the original stored PDF for one invoice (API mode). Resolves once
 * the browser has started the download; rejects with ApiError/Error otherwise.
 */
export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  // pdfUri lives on the API record but the shared Invoice type omits it.
  const uri = (invoice as Invoice & { pdfUri?: string }).pdfUri;
  if (!uri) {
    throw new Error("No original PDF was stored for this invoice.");
  }
  const blob = await api.getBlob(`/api/invoices/${invoice.id}/pdf`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = invoice.documents?.[0]?.name || `${invoice.invoiceNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the click a tick to start the download before freeing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}