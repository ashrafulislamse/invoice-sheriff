/**
 * Invoice Sheriff — Platform types (users, teams, notifications,
 * integrations, settings).
 */

export type UserRole =
  | "Finance Manager"
  | "Accounts Executive"
  | "Approver"
  | "Viewer"
  | "System User";

export type UserStatus = "active" | "invited" | "inactive";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team: string;
  status: UserStatus;
  joinedAt: string;
  lastActive: string;
  reportsTo: string;
  twoFactorEnabled: boolean;
  lastLogin: string;
  avatarInitials: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  members: number;
  createdAt: string;
}

export type NotificationType =
  | "approval"
  | "verified"
  | "uploaded"
  | "approved"
  | "user"
  | "audit"
  | "security"
  | "integration"
  | "rejected"
  | "system";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  muted: boolean;
  module: string;
  link?: string;
}

export type IntegrationStatus =
  | "connected"
  | "disconnected"
  | "error"
  | "pending";

export interface AppIntegration {
  id: string;
  name: string;
  category: "ERP" | "Accounting" | "Storage" | "Communication";
  description: string;
  status: IntegrationStatus;
  lastSync: string | null;
  isSimulated: boolean;
}

export interface GeneralSettings {
  companyName: string;
  companyEmail: string;
  currency: string;
  dateFormat: string;
  timezone: string;
  language: string;
  theme: "light" | "dark";
}

export interface AISettings {
  model: string;
  confidenceThreshold: number;
  autoVerify: boolean;
  capabilities: {
    lineItemExtraction: boolean;
    discrepancyDetection: boolean;
    poMatching: boolean;
    dataValidation: boolean;
  };
}

export interface ProcessingSettings {
  defaultDueDate: string;
  duplicateDetection: boolean;
  poMatchingPreference: string;
  autoArchive: boolean;
}

export interface ApprovalSettings {
  defaultApprovalPath: string;
  approvalTimeout: string;
  escalationRule: string;
  allowRequestChanges: boolean;
}

export interface SystemSettings {
  general: GeneralSettings;
  ai: AISettings;
  processing: ProcessingSettings;
  approval: ApprovalSettings;
}

export interface UserPreferences {
  defaultCurrency: string;
  dateFormat: string;
  pageSize: string;
  numberFormat: string;
  itemsPerPage: number;
  autoLogout: string;
  theme: "light" | "dark";
}

export interface UsageStats {
  accountPlan: string;
  memberSince: string;
  invoicesProcessed: number;
  storageUsed: string;
  apiUsage: string;
}

/** Authenticated session model used by the mock authService. */
export type AuthProvider = "password" | "demo" | "google";

export interface AuthUser {
  name: string;
  email: string;
}

export type AuthStatus = "unauthenticated" | "authenticated";

export interface AuthSession {
  status: AuthStatus;
  user: AuthUser | null;
  provider: AuthProvider | null;
  /** Backend session token — present in API mode, persisted with the session. */
  token?: string;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };
