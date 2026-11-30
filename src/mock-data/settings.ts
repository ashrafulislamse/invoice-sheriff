/**
 * Mock settings & preferences.
 */

import type { SystemSettings, UserPreferences } from "@/types/platform";

export const mockSystemSettings: SystemSettings = {
  general: {
    companyName: "Invoice Sheriff Sdn. Bhd.",
    companyEmail: "finance@invoicesheriff.io",
    currency: "MYR",
    dateFormat: "DD MMM YYYY",
    timezone: "Asia/Kuala_Lumpur (GMT+8)",
    language: "English",
    theme: "light",
  },
  ai: {
    model: "GLM 5.3 Flash (Fireworks AI)",
    confidenceThreshold: 85,
    autoVerify: true,
    capabilities: {
      lineItemExtraction: true,
      discrepancyDetection: true,
      poMatching: true,
      dataValidation: true,
    },
  },
  processing: {
    defaultDueDate: "Net 30",
    duplicateDetection: true,
    poMatchingPreference: "Auto-match by PO number",
    autoArchive: true,
  },
  approval: {
    defaultApprovalPath: "Finance Manager → CFO",
    approvalTimeout: "48 hours",
    escalationRule: "Escalate to CFO after timeout",
    allowRequestChanges: true,
  },
};

export const mockUserPreferences: UserPreferences = {
  defaultCurrency: "MYR",
  dateFormat: "DD MMM YYYY",
  pageSize: "A4",
  numberFormat: "1,234.56",
  itemsPerPage: 10,
  autoLogout: "30 minutes",
  theme: "light",
};