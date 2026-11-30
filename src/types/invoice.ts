/**
 * Invoice Sheriff — Core domain types.
 * Shared across services, mock data, and UI.
 */

export type Currency = "MYR" | "USD" | "SGD" | "EUR" | "GBP";

export type InvoiceStatus =
  | "processing"
  | "matched"
  | "mismatch"
  | "missing_po"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "processing_error"
  | "upload_error"
  | "completed";

export type StepStatus = "pending" | "active" | "completed" | "failed";

export interface ProcessingStep {
  id: string;
  label: string;
  status: StepStatus;
  detail?: string;
  startedAt?: string;
  completedAt?: string;
}

export type MatchStatus =
  | "matched"
  | "price_mismatch"
  | "quantity_mismatch"
  | "not_in_po"
  | "not_in_invoice";

export interface LineItem {
  id: string;
  description: string;
  itemCode: string;
  poQuantity: number;
  invoiceQuantity: number;
  poUnitPrice: number;
  invoiceUnitPrice: number;
  poAmount: number;
  invoiceAmount: number;
  matchStatus: MatchStatus;
  discrepancy?: string;
}

export type DiscrepancyType = "price" | "quantity" | "total" | "missing_po" | "other";
export type DiscrepancySeverity = "low" | "medium" | "high" | "critical";

export interface Discrepancy {
  type: DiscrepancyType;
  description: string;
  expectedValue: string;
  actualValue: string;
  difference: string;
  severity: DiscrepancySeverity;
}

export type ApprovalStatus =
  | "not_required"
  | "pending"
  | "approved"
  | "rejected"
  | "changes_requested";

export interface ApprovalComment {
  author: string;
  text: string;
  at: string;
}

export interface Approval {
  status: ApprovalStatus;
  assignedTo: string;
  assignedRole: string;
  reason?: string;
  requestedAt?: string;
  decidedAt?: string;
  priority: "low" | "medium" | "high";
  comments: ApprovalComment[];
}

export type AuditEventStatus = "success" | "warning" | "error" | "info";

export type AuditModule =
  | "Invoice"
  | "Processing"
  | "Approval"
  | "System"
  | "Report"
  | "Integration"
  | "User";

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  module: AuditModule;
  invoiceId?: string;
  description: string;
  status: AuditEventStatus;
  ipAddress: string;
}

export interface InvoiceDocument {
  name: string;
  size: string;
  uploadedAt: string;
  type: "pdf";
}

export type ProcessingPhase =
  | "queued"
  | "received"
  | "extracting"
  | "po_lookup"
  | "matching"
  | "discrepancy_check"
  | "routing"
  | "done"
  | "failed";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  vendorTaxId: string;
  poNumber: string | null;
  invoiceDate: string;
  dueDate: string;
  paymentTerms: string;
  currency: Currency;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  uploadedBy: string;
  uploadedAt: string;
  processingPhase: ProcessingPhase;
  processingSteps: ProcessingStep[];
  confidenceScore: number | null;
  /** The AI agent's written verdict (API mode). */
  agentSummary?: string | null;
  discrepancies: Discrepancy[];
  approval: Approval;
  lineItems: LineItem[];
  documents: InvoiceDocument[];
  error?: {
    code: string;
    type: string;
    message: string;
    timestamp: string;
    referenceId: string;
  };
}

export interface PORecord {
  poNumber: string;
  vendor: string;
  totalAmount: number;
  status: "open" | "closed" | "received";
  issuedDate: string;
}

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  /** The actual PDF bytes — present when a real file was picked or fetched;
   * forwarded to the backend in API mode, unused in mock mode. */
  file?: File;
}

export interface InvoiceSummaryCounts {
  total: number;
  processed: number;
  needsReview: number;
  approved: number;
  rejected: number;
  processing: number;
}