/**
 * Mock invoice data — deterministic, realistic, August 2026 demo dates.
 * Consumed ONLY via services; never imported directly by UI components.
 *
 * Totals intentionally match the dashboard KPIs:
 *   Total 24 = 18 approved + 3 needs-review + 3 errors
 */

import type { Invoice, ProcessingStep } from "@/types/invoice";

const STEP_LABELS = [
  "Invoice Received",
  "Extracting Invoice Data",
  "Finding Purchase Order",
  "Matching & Verification",
  "Checking Discrepancies",
  "Routing for Approval",
];

function completedSteps(): ProcessingStep[] {
  return STEP_LABELS.map((label, i) => ({
    id: `step-${i}`,
    label,
    status: "completed",
  }));
}

function historicalLineItems(seed: number, unitBase: number) {
  const count = 2 + (seed % 3);
  return Array.from({ length: count }, (_, i) => {
    const qty = 1 + ((seed + i * 7) % 8);
    const price = (unitBase * (i + 1)) / 10;
    const rounded = Math.round(price / 10) * 10;
    return {
      id: `li-${seed}-${i}`,
      description: i === 0 ? "Standard Service Package" : `Support & Maintenance — Term ${i + 1}`,
      itemCode: `SVC-0${seed % 10}${i}`,
      poQuantity: qty,
      invoiceQuantity: qty,
      poUnitPrice: rounded,
      invoiceUnitPrice: rounded,
      poAmount: qty * rounded,
      invoiceAmount: qty * rounded,
      matchStatus: "matched" as const,
    };
  });
}

const HISTORICAL_VENDORS = [
  "Apex Manufacturing Sdn. Bhd.",
  "Northern Logistics",
  "Marine Solutions Berhad",
  "Precision Tools Asia",
  "Southern Retail Group",
  "CloudNine Services",
  "Vertex Engineering",
  "Harbour Freight Co.",
  "Sunrise Office Systems",
  "Delta Construction Supplies",
  "Oceanic Distribution",
  "Summit IT Solutions",
  "Palmco Industries",
  "BrightTech Components",
  "Hillside Catering Group",
  "Fusion Electronics",
  "Cedar Facilities Management",
  "Jade Consulting Partners",
];

function historicalInvoice(index: number, invoiceNumber: string): Invoice {
  const vendorIndex = (index - 1) % HISTORICAL_VENDORS.length;
  const day = 1 + ((index * 7919) % 26); // deterministic 1..26
  const poDay = 1 + ((index * 3571) % 25);
  const unitBase = 400 + ((index * 1237) % 2600);
  const lineItems = historicalLineItems(index, unitBase);
  const subtotal = lineItems.reduce((sum, li) => sum + li.invoiceAmount, 0);
  const invoiceDate = `2026-08-${String(day).padStart(2, "0")}T09:30:00+08:00`;
  const dueDate = new Date(Date.parse(invoiceDate) + 30 * 86400000).toISOString();
  const uploadedDay = String(Math.min(day + 1, 27)).padStart(2, "0");
  const confidence = 97.5 + (index % 3) * 0.6; // 97.5..98.7

  return {
    id: invoiceNumber,
    invoiceNumber,
    vendor: HISTORICAL_VENDORS[vendorIndex],
    vendorTaxId: `2018012${String(index).padStart(5, "0")}`,
    poNumber: `PO-${4800 + poDay}`,
    invoiceDate,
    dueDate,
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal,
    taxAmount: 0,
    totalAmount: subtotal,
    status: "completed",
    uploadedBy: "Ashraful Islam",
    uploadedAt: `2026-08-${uploadedDay}T09:14:00+08:00`,
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: confidence,
    discrepancies: [],
    approval: {
      status: "approved",
      assignedTo: "Ashraful Islam",
      assignedRole: "Finance Manager",
      reason: "Invoice verified automatically",
      decidedAt: invoiceDate,
      priority: "low",
      comments: [],
    },
    lineItems,
    documents: [
      {
        name: `invoice_${invoiceNumber}.pdf`,
        size: "412.3 KB",
        uploadedAt: `2026-08-${uploadedDay}T09:14:00+08:00`,
        type: "pdf",
      },
    ],
  };
}

/** Historical records (INV-1001..INV-1018). Index 17 becomes the review case. */
const historical: Invoice[] = Array.from({ length: 18 }, (_, i) =>
  historicalInvoice(i + 1, `INV-${String(1001 + i)}`)
);

// INV-1017: deterministic quantity-mismatch review record.
const reviewRecord = historical[16];
const flaggedLine = reviewRecord.lineItems.find((li) => li.poQuantity === 8);
const quantityOverage = flaggedLine ? flaggedLine.poUnitPrice * 2 : 0;
if (flaggedLine) {
  flaggedLine.invoiceQuantity = 10;
  flaggedLine.invoiceAmount = flaggedLine.poAmount + quantityOverage;
  flaggedLine.matchStatus = "quantity_mismatch";
  flaggedLine.discrepancy = "Invoiced quantity exceeds purchase order quantity.";
}
historical[16] = {
  ...reviewRecord,
  status: "mismatch",
  subtotal: reviewRecord.subtotal + quantityOverage,
  taxAmount: 0,
  totalAmount: reviewRecord.subtotal + quantityOverage,
  discrepancies: [
    {
      type: "quantity",
      description: "Invoiced quantity exceeds the purchase order quantity.",
      expectedValue: "8 units",
      actualValue: "10 units",
      difference: "2 units",
      severity: "medium",
    },
  ],
  approval: {
    status: "pending",
    assignedTo: "Ashraful Islam",
    assignedRole: "Finance Manager",
    reason: "Quantity mismatch detected",
    requestedAt: reviewRecord.uploadedAt,
    priority: "medium",
    comments: [],
  },
  confidenceScore: 94.1,
};

/** Hero demo invoices — exact per specification. */
const heroInvoices: Invoice[] = [
  // Screen 07 — Perfect match (INV-1022 / XYZ Technologies / PO-5002)
  {
    id: "INV-1022",
    invoiceNumber: "INV-1022",
    vendor: "XYZ Technologies",
    vendorTaxId: "201901234560",
    poNumber: "PO-5002",
    invoiceDate: "2026-08-19T00:00:00+08:00",
    dueDate: "2026-09-18T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 12400,
    taxAmount: 0,
    totalAmount: 12400,
    status: "completed",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-19T09:14:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 99.3,
    discrepancies: [],
    approval: {
      status: "approved",
      assignedTo: "—",
      assignedRole: "—",
      reason: "No approval required — invoice matched the purchase order",
      decidedAt: "2026-08-19T09:16:42+08:00",
      priority: "low",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1022-1",
        description: "Cisco Catalyst 9200L Switch",
        itemCode: "HWR-C9200L-24P",
        poQuantity: 2,
        invoiceQuantity: 2,
        poUnitPrice: 4800,
        invoiceUnitPrice: 4800,
        poAmount: 9600,
        invoiceAmount: 9600,
        matchStatus: "matched",
      },
      {
        id: "li-1022-2",
        description: "10G SFP+ Transceiver Modules",
        itemCode: "NET-SFP10G",
        poQuantity: 4,
        invoiceQuantity: 4,
        poUnitPrice: 700,
        invoiceUnitPrice: 700,
        poAmount: 2800,
        invoiceAmount: 2800,
        matchStatus: "matched",
      },
    ],
    documents: [
      { name: "invoice_INV1022.pdf", size: "388.1 KB", uploadedAt: "2026-08-19T09:14:00+08:00", type: "pdf" },
    ],
  },
  // Screen 06 — Price mismatch (INV-1023 / ABC Supplies / PO-5001)
  {
    id: "INV-1023",
    invoiceNumber: "INV-1023",
    vendor: "ABC Supplies",
    vendorTaxId: "202001012345",
    poNumber: "PO-5001",
    invoiceDate: "2026-08-20T00:00:00+08:00",
    dueDate: "2026-09-19T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 35000,
    taxAmount: 0,
    totalAmount: 35000,
    status: "mismatch",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-20T11:02:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 98.6,
    discrepancies: [
      {
        type: "price",
        description: "Unit price on line item exceeds the purchase order price.",
        expectedValue: "RM 3,000.00",
        actualValue: "RM 3,500.00",
        difference: "RM 5,000.00",
        severity: "high",
      },
    ],
    approval: {
      status: "pending",
      assignedTo: "Ashraful Islam",
      assignedRole: "Finance Manager",
      reason: "Price mismatch detected",
      requestedAt: "2026-08-20T11:03:10+08:00",
      priority: "high",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1023-1",
        description: "Laptop Dell Latitude 5440",
        itemCode: "DL-5440-I7",
        poQuantity: 10,
        invoiceQuantity: 10,
        poUnitPrice: 3000,
        invoiceUnitPrice: 3500,
        poAmount: 30000,
        invoiceAmount: 35000,
        matchStatus: "price_mismatch",
        discrepancy: "Price mismatch — RM 500.00 over PO unit price",
      },
    ],
    documents: [
      { name: "invoice_INV1023.pdf", size: "402.7 KB", uploadedAt: "2026-08-20T11:02:00+08:00", type: "pdf" },
    ],
  },
  // Screen 08 — Missing PO (INV-1047 / Global Tech Solutions)
  {
    id: "INV-1047",
    invoiceNumber: "INV-1047",
    vendor: "Global Tech Solutions Sdn. Bhd.",
    vendorTaxId: "201701223344",
    poNumber: null,
    invoiceDate: "2026-08-18T00:00:00+08:00",
    dueDate: "2026-09-17T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 8600,
    taxAmount: 688,
    totalAmount: 9288,
    status: "missing_po",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-18T15:40:00+08:00",
    processingPhase: "done",
    processingSteps: [
      { id: "step-0", label: "Invoice Received", status: "completed" },
      { id: "step-1", label: "Extracting Invoice Data", status: "completed" },
      { id: "step-2", label: "Finding Purchase Order", status: "completed" },
      { id: "step-3", label: "Matching & Verification", status: "completed" },
      { id: "step-4", label: "Checking Discrepancies", status: "active" },
      { id: "step-5", label: "Routing for Approval", status: "pending" },
    ],
    confidenceScore: 42,
    discrepancies: [
      {
        type: "missing_po",
        description: "No matching purchase order was found for this invoice.",
        expectedValue: "PO required",
        actualValue: "Not found",
        difference: "RM 9,288.00",
        severity: "critical",
      },
    ],
    approval: {
      status: "pending",
      assignedTo: "Ashraful Islam",
      assignedRole: "Finance Manager",
      reason: "No Purchase Order found",
      requestedAt: "2026-08-18T15:42:00+08:00",
      priority: "high",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1047-1",
        description: "Cloud Migration Consulting",
        itemCode: "CNS-CLOUD",
        poQuantity: 0,
        invoiceQuantity: 1,
        poUnitPrice: 0,
        invoiceUnitPrice: 6000,
        poAmount: 0,
        invoiceAmount: 6000,
        matchStatus: "not_in_po",
        discrepancy: "No PO record — cannot verify",
      },
      {
        id: "li-1047-2",
        description: "Data Centre Setup",
        itemCode: "CNS-DC01",
        poQuantity: 0,
        invoiceQuantity: 1,
        poUnitPrice: 0,
        invoiceUnitPrice: 2600,
        poAmount: 0,
        invoiceAmount: 2600,
        matchStatus: "not_in_po",
        discrepancy: "No PO record — cannot verify",
      },
    ],
    documents: [
      { name: "invoice_INV1047.pdf", size: "2.1 MB", uploadedAt: "2026-08-18T15:40:00+08:00", type: "pdf" },
    ],
  },
  // Processing error (INV-1024)
  {
    id: "INV-1024",
    invoiceNumber: "INV-1024",
    vendor: "—",
    vendorTaxId: "—",
    poNumber: null,
    invoiceDate: "—",
    dueDate: "—",
    paymentTerms: "—",
    currency: "MYR",
    subtotal: 0,
    taxAmount: 0,
    totalAmount: 0,
    status: "processing_error",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-21T10:22:00+08:00",
    processingPhase: "failed",
    processingSteps: [
      { id: "step-0", label: "Invoice Received", status: "completed" },
      { id: "step-1", label: "Extracting Invoice Data", status: "completed" },
      { id: "step-2", label: "Finding Purchase Order", status: "failed" },
      { id: "step-3", label: "Matching & Verification", status: "pending" },
      { id: "step-4", label: "Checking Discrepancies", status: "pending" },
      { id: "step-5", label: "Routing for Approval", status: "pending" },
    ],
    confidenceScore: null,
    discrepancies: [],
    approval: { status: "not_required", assignedTo: "—", assignedRole: "—", priority: "low", comments: [] },
    lineItems: [],
    documents: [
      { name: "invoice_INV1024.pdf", size: "1.4 MB", uploadedAt: "2026-08-21T10:22:00+08:00", type: "pdf" },
    ],
    error: {
      code: "PROC-501",
      type: "ExtractionError",
      message: "An unexpected error occurred while processing this invoice.",
      timestamp: "2026-08-21T10:23:45+08:00",
      referenceId: "REF-20260821-1024",
    },
  },
  // Upload error (INV-1025)
  {
    id: "INV-1025",
    invoiceNumber: "INV-1025",
    vendor: "—",
    vendorTaxId: "—",
    poNumber: null,
    invoiceDate: "—",
    dueDate: "—",
    paymentTerms: "—",
    currency: "MYR",
    subtotal: 0,
    taxAmount: 0,
    totalAmount: 0,
    status: "upload_error",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-22T08:05:00+08:00",
    processingPhase: "failed",
    processingSteps: [],
    confidenceScore: null,
    discrepancies: [],
    approval: { status: "not_required", assignedTo: "—", assignedRole: "—", priority: "low", comments: [] },
    lineItems: [],
    documents: [],
    error: {
      code: "UPLOAD-403",
      type: "UploadError",
      message: "The selected file could not be uploaded. Please try again.",
      timestamp: "2026-08-22T08:05:12+08:00",
      referenceId: "REF-20260822-1025",
    },
  },
  // Processing error (INV-1053) — Phase 3 hero error screen
  {
    id: "INV-1053",
    invoiceNumber: "INV-1053",
    vendor: "Summit Office Solutions",
    vendorTaxId: "202201889900",
    poNumber: "PO-5053",
    invoiceDate: "2026-08-24T00:00:00+08:00",
    dueDate: "2026-09-23T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 0,
    taxAmount: 0,
    totalAmount: 0,
    status: "processing_error",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-24T14:12:00+08:00",
    processingPhase: "failed",
    processingSteps: [
      { id: "step-0", label: "Invoice Received", status: "completed" },
      { id: "step-1", label: "Extracting Invoice Data", status: "completed" },
      { id: "step-2", label: "Finding Purchase Order", status: "failed" },
      { id: "step-3", label: "Matching & Verification", status: "pending" },
      { id: "step-4", label: "Checking Discrepancies", status: "pending" },
      { id: "step-5", label: "Routing for Approval", status: "pending" },
    ],
    confidenceScore: null,
    discrepancies: [],
    approval: { status: "not_required", assignedTo: "—", assignedRole: "—", priority: "low", comments: [] },
    lineItems: [],
    documents: [
      { name: "invoice_INV1053.pdf", size: "918.5 KB", uploadedAt: "2026-08-24T14:12:00+08:00", type: "pdf" },
    ],
    error: {
      code: "PROC-500",
      type: "ProcessingError",
      message: "An unexpected error occurred while processing this invoice.",
      timestamp: "2026-08-24T14:13:02+08:00",
      referenceId: "REF-20260824-1053",
    },
  },
  // Multi-page (INV-1054 / XYZ Technologies / PO-5002) — 3-page scan, auto-approved
  {
    id: "INV-1054",
    invoiceNumber: "INV-1054",
    vendor: "XYZ Technologies",
    vendorTaxId: "201901234560",
    poNumber: "PO-5002",
    invoiceDate: "2026-08-27T00:00:00+08:00",
    dueDate: "2026-09-26T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 12400,
    taxAmount: 0,
    totalAmount: 12400,
    status: "completed",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-27T10:05:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 99.1,
    discrepancies: [],
    approval: {
      status: "approved",
      assignedTo: "—",
      assignedRole: "—",
      reason: "No approval required — invoice matched the purchase order",
      decidedAt: "2026-08-27T10:07:12+08:00",
      priority: "low",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1054-1",
        description: "Cisco Catalyst 9200L Switch",
        itemCode: "HWR-C9200L-24P",
        poQuantity: 2,
        invoiceQuantity: 2,
        poUnitPrice: 4800,
        invoiceUnitPrice: 4800,
        poAmount: 9600,
        invoiceAmount: 9600,
        matchStatus: "matched",
      },
      {
        id: "li-1054-2",
        description: "10G SFP+ Transceiver Modules",
        itemCode: "NET-SFP10G",
        poQuantity: 4,
        invoiceQuantity: 4,
        poUnitPrice: 700,
        invoiceUnitPrice: 700,
        poAmount: 2800,
        invoiceAmount: 2800,
        matchStatus: "matched",
      },
    ],
    documents: [
      { name: "invoice_INV1054.pdf", size: "1.2 KB", uploadedAt: "2026-08-27T10:05:00+08:00", type: "pdf" },
    ],
  },
  // USD perfect match (INV-1055 / Singapore Cloud / PO-5010)
  {
    id: "INV-1055",
    invoiceNumber: "INV-1055",
    vendor: "Singapore Cloud Pte. Ltd.",
    vendorTaxId: "201812345K",
    poNumber: "PO-5010",
    invoiceDate: "2026-08-27T00:00:00+08:00",
    dueDate: "2026-09-26T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "USD",
    subtotal: 3000,
    taxAmount: 0,
    totalAmount: 3000,
    status: "completed",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-27T11:20:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 98.8,
    discrepancies: [],
    approval: {
      status: "approved",
      assignedTo: "—",
      assignedRole: "—",
      reason: "No approval required — invoice matched the purchase order",
      decidedAt: "2026-08-27T11:22:41+08:00",
      priority: "low",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1055-1",
        description: "Managed Cloud Rental - Zone 2",
        itemCode: "CLD-RNT2",
        poQuantity: 3,
        invoiceQuantity: 3,
        poUnitPrice: 900,
        invoiceUnitPrice: 900,
        poAmount: 2700,
        invoiceAmount: 2700,
        matchStatus: "matched",
      },
      {
        id: "li-1055-2",
        description: "Automated Backups - Standard",
        itemCode: "BKP-STD",
        poQuantity: 1,
        invoiceQuantity: 1,
        poUnitPrice: 300,
        invoiceUnitPrice: 300,
        poAmount: 300,
        invoiceAmount: 300,
        matchStatus: "matched",
      },
    ],
    documents: [
      { name: "invoice_INV1055.pdf", size: "412 bytes", uploadedAt: "2026-08-27T11:20:00+08:00", type: "pdf" },
    ],
  },
  // EUR price mismatch (INV-1056 / Euro Logistik / PO-5011)
  {
    id: "INV-1056",
    invoiceNumber: "INV-1056",
    vendor: "Euro Logistik GmbH",
    vendorTaxId: "DE812345678",
    poNumber: "PO-5011",
    invoiceDate: "2026-08-27T00:00:00+08:00",
    dueDate: "2026-09-26T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "EUR",
    subtotal: 3050,
    taxAmount: 0,
    totalAmount: 3050,
    status: "mismatch",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-27T14:44:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 97.9,
    discrepancies: [
      {
        type: "price",
        description: "Unit price on \u201cSea Freight Port Klang - Hamburg\u201d exceeds the purchase order price.",
        expectedValue: "EUR 2,400.00",
        actualValue: "EUR 3,050.00",
        difference: "EUR 650.00",
        severity: "high",
      },
    ],
    approval: {
      status: "pending",
      assignedTo: "Ashraful Islam",
      assignedRole: "Finance Manager",
      reason: "Price mismatch detected",
      requestedAt: "2026-08-27T14:45:20+08:00",
      priority: "high",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1056-1",
        description: "Sea Freight Port Klang - Hamburg",
        itemCode: "FRT-HAMB",
        poQuantity: 1,
        invoiceQuantity: 1,
        poUnitPrice: 2400,
        invoiceUnitPrice: 3050,
        poAmount: 2400,
        invoiceAmount: 3050,
        matchStatus: "price_mismatch",
        discrepancy: "Price mismatch — EUR 650.00 over PO unit price",
      },
    ],
    documents: [
      { name: "invoice_INV1056.pdf", size: "340 bytes", uploadedAt: "2026-08-27T14:44:00+08:00", type: "pdf" },
    ],
  },
  // Scanned image (INV-1057) — valid PDF, no text layer, honest extraction failure
  {
    id: "INV-1057",
    invoiceNumber: "INV-1057",
    vendor: "Unknown Vendor",
    vendorTaxId: "—",
    poNumber: null,
    invoiceDate: "—",
    dueDate: "—",
    paymentTerms: "—",
    currency: "MYR",
    subtotal: 0,
    taxAmount: 0,
    totalAmount: 0,
    status: "processing_error",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-27T15:30:00+08:00",
    processingPhase: "failed",
    processingSteps: [
      { id: "step-0", label: "Invoice Received", status: "completed" },
      { id: "step-1", label: "Extracting Invoice Data", status: "failed" },
      { id: "step-2", label: "Finding Purchase Order", status: "pending" },
      { id: "step-3", label: "Matching & Verification", status: "pending" },
      { id: "step-4", label: "Checking Discrepancies", status: "pending" },
      { id: "step-5", label: "Routing for Approval", status: "pending" },
    ],
    confidenceScore: null,
    discrepancies: [],
    approval: { status: "not_required", assignedTo: "—", assignedRole: "—", priority: "low", comments: [] },
    lineItems: [],
    documents: [
      { name: "invoice_INV1057.pdf", size: "6.1 KB", uploadedAt: "2026-08-27T15:30:00+08:00", type: "pdf" },
    ],
    error: {
      code: "EXT-422",
      type: "ExtractionError",
      message: "The PDF has no extractable text (a scanned image without a text layer?).",
      timestamp: "2026-08-27T15:31:05+08:00",
      referenceId: "REF-20260827-1057",
    },
  },
  // Bilingual (INV-1058 / Teknologi Gemilang / PO-5005) — Bahasa + 中文, matched via item codes
  {
    id: "INV-1058",
    invoiceNumber: "INV-1058",
    vendor: "Teknologi Gemilang Sdn. Bhd.",
    vendorTaxId: "202312998877",
    poNumber: "PO-5005",
    invoiceDate: "2026-08-28T00:00:00+08:00",
    dueDate: "2026-09-27T00:00:00+08:00",
    paymentTerms: "Net 30",
    currency: "MYR",
    subtotal: 7690,
    taxAmount: 0,
    totalAmount: 7690,
    status: "completed",
    uploadedBy: "Ashraful Islam",
    uploadedAt: "2026-08-28T09:41:00+08:00",
    processingPhase: "done",
    processingSteps: completedSteps(),
    confidenceScore: 96.4,
    discrepancies: [],
    approval: {
      status: "approved",
      assignedTo: "—",
      assignedRole: "—",
      reason: "No approval required — invoice matched the purchase order",
      decidedAt: "2026-08-28T09:43:38+08:00",
      priority: "low",
      comments: [],
    },
    lineItems: [
      {
        id: "li-1058-1",
        description: "Kertas A4 Premium (Sebekas) / 高级A4纸",
        itemCode: "PP-A4C",
        poQuantity: 40,
        invoiceQuantity: 40,
        poUnitPrice: 88,
        invoiceUnitPrice: 88,
        poAmount: 3520,
        invoiceAmount: 3520,
        matchStatus: "matched",
      },
      {
        id: "li-1058-2",
        description: "Toner Hitam Kekal / 黑色碳粉",
        itemCode: "TN-BLKH",
        poQuantity: 12,
        invoiceQuantity: 12,
        poUnitPrice: 320,
        invoiceUnitPrice: 320,
        poAmount: 3840,
        invoiceAmount: 3840,
        matchStatus: "matched",
      },
      {
        id: "li-1058-3",
        description: "Pengapit Berat / 重型订书机",
        itemCode: "ST-HD01",
        poQuantity: 6,
        invoiceQuantity: 6,
        poUnitPrice: 55,
        invoiceUnitPrice: 55,
        poAmount: 330,
        invoiceAmount: 330,
        matchStatus: "matched",
      },
    ],
    documents: [
      { name: "invoice_INV1058.pdf", size: "516 bytes", uploadedAt: "2026-08-28T09:41:00+08:00", type: "pdf" },
    ],
  },
];

export const mockInvoices: Invoice[] = [...historical, ...heroInvoices];

// Order most-recent-first for list rendering.
export const sortedMockInvoices: Invoice[] = [...mockInvoices].sort(
  (a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)
);