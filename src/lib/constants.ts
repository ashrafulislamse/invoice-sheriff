/**
 * Application-wide constants and navigation configuration.
 */

export const APP_NAME = "Invoice Sheriff";
export const APP_TAGLINE = "Autonomous Invoice Verification";

export const CURRENT_USER = {
  name: "Ashraful Islam",
  initials: "AI",
  email: "ashraful.islam@invoicesheriff.io",
  team: "Finance Team",
  role: "Finance Manager",
} as const;

export const DEMO_ENV_VARS = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080",
} as const;

export type NavItem = {
  label: string;
  href: string;
  icon: string;
};

export const SIDEBAR_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { label: "Invoices", href: "/invoices", icon: "file-text" },
  { label: "Approvals", href: "/approvals", icon: "check-square" },
  { label: "Audit Log", href: "/audit-log", icon: "scroll-text" },
  { label: "Reports", href: "/reports", icon: "bar-chart-3" },
  { label: "Integrations", href: "/integrations", icon: "plug-2" },
  { label: "Settings", href: "/settings", icon: "settings" },
] as const;

export const SETTINGS_SUBNAV = [
  { label: "General", href: "/settings" },
  { label: "AI Verification", href: "/settings?section=ai-verification" },
  { label: "Invoice Processing", href: "/settings?section=invoice-processing" },
  { label: "Approval Workflow", href: "/settings?section=approval-workflow" },
  { label: "Profile & Preferences", href: "/settings/profile" },
  { label: "Users & Teams", href: "/users-teams" },
  { label: "Notifications", href: "/notifications" },
  { label: "Integrations", href: "/integrations" },
  { label: "Security", href: "/settings?section=security" },
  { label: "Billing & Subscription", href: "/settings?section=billing" },
  { label: "Audit & Compliance", href: "/settings?section=audit-compliance" },
] as const;

export const PROCESSING_STEP_LABELS = [
  "Invoice Received",
  "Extracting Invoice Data",
  "Finding Purchase Order",
  "Matching & Verification",
  "Checking Discrepancies",
  "Routing for Approval",
] as const;

export const INVOICE_LIFECYCLE_STEPS = [
  "Uploaded",
  "AI Processing",
  "Verification",
  "Review",
  "Approval",
] as const;