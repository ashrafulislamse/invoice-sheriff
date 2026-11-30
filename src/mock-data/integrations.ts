/**
 * Mock integrations — Simulated states only (no real services are connected
 * in demo mode; the UI states this explicitly).
 */

import type { AppIntegration } from "@/types/platform";

export const mockIntegrations: AppIntegration[] = [
  {
    id: "int-01",
    name: "SAP S/4HANA",
    category: "ERP",
    description: "Synchronise purchase orders and vendor master data.",
    status: "connected",
    lastSync: "2026-08-17T12:04:40+08:00",
    isSimulated: true,
  },
  {
    id: "int-02",
    name: "Microsoft Dynamics 365",
    category: "ERP",
    description: "Import POs and approval hierarchies from Finance & Operations.",
    status: "connected",
    lastSync: "2026-08-16T09:31:12+08:00",
    isSimulated: true,
  },
  {
    id: "int-03",
    name: "Oracle NetSuite",
    category: "ERP",
    description: "Two-way sync of invoices and payment status.",
    status: "disconnected",
    lastSync: "2026-08-02T15:20:00+08:00",
    isSimulated: true,
  },
  {
    id: "int-04",
    name: "Xero",
    category: "Accounting",
    description: "Push verified invoices to Xero for payment runs.",
    status: "connected",
    lastSync: "2026-08-18T08:12:55+08:00",
    isSimulated: true,
  },
  {
    id: "int-05",
    name: "QuickBooks Online",
    category: "Accounting",
    description: "Export approved invoices and reconciliation data.",
    status: "error",
    lastSync: "2026-08-15T11:47:02+08:00",
    isSimulated: true,
  },
  {
    id: "int-06",
    name: "Google Drive",
    category: "Storage",
    description: "Watch folders for incoming invoice PDFs.",
    status: "connected",
    lastSync: "2026-08-19T07:55:18+08:00",
    isSimulated: true,
  },
  {
    id: "int-07",
    name: "Dropbox",
    category: "Storage",
    description: "Watch Dropbox folders for invoice attachments.",
    status: "disconnected",
    lastSync: null,
    isSimulated: true,
  },
  {
    id: "int-08",
    name: "Slack",
    category: "Communication",
    description: "Send approval requests and alerts to team channels.",
    status: "connected",
    lastSync: "2026-08-20T10:05:44+08:00",
    isSimulated: true,
  },
  {
    id: "int-09",
    name: "Microsoft Teams",
    category: "Communication",
    description: "Post verification summaries to finance channels.",
    status: "disconnected",
    lastSync: null,
    isSimulated: true,
  },
  {
    id: "int-10",
    name: "AWS S3",
    category: "Storage",
    description: "Archive processed invoice documents to S3 buckets.",
    status: "connected",
    lastSync: "2026-08-21T03:30:00+08:00",
    isSimulated: true,
  },
];