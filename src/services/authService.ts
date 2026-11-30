/**
 * authService — authentication.
 *
 * Mock mode: any well-formed credentials are accepted in-browser (demo).
 * API mode: real bcrypt-verified credentials, session tokens, and server-side
 * audit events from the Cloud Run backend; "Continue as Demo" creates a real
 * backend demo session. Persisted sessions keep the token so reloads stay
 * authenticated: localStorage with "Remember me", sessionStorage otherwise.
 */

import { CURRENT_USER } from "@/lib/constants";
import { createStore, simulateLatency } from "@/lib/store";
import type {
  AppIntegration,
  AppNotification,
  AuthResult,
  AuthSession,
  AuthUser,
  SystemSettings,
  Team,
  User,
  UserPreferences,
} from "@/types/platform";
import type { AuditEvent, Invoice as InvoiceRecord } from "@/types/invoice";
import { api, apiEnabled, setAuthToken } from "@/lib/api";
import { auditService } from "./auditService";
import { auditStore } from "./auditService";
import { invoiceStore } from "./invoiceService";
import { notificationStore } from "./notificationService";
import { integrationStore } from "./integrationService";
import { settingsStore, preferencesStore } from "./settingsService";
import { teamsStore, usersStore } from "./userService";

const SESSION_KEY = "invoice-sheriff.session";

function readPersistedSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed.status === "authenticated" && parsed.user) return parsed;
  } catch {
    // corrupted or unavailable storage — treat as signed out
  }
  return null;
}

function persistSession(session: AuthSession, remember: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    if (session.status === "authenticated") {
      const storage = remember ? window.localStorage : window.sessionStorage;
      storage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // storage unavailable — session stays in-memory only
  }
}

export const authStore = createStore<AuthSession>({
  status: "unauthenticated",
  user: null,
  provider: null,
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface BootstrapPayload {
  invoices: InvoiceRecord[];
  auditEvents: AuditEvent[];
  notifications: AppNotification[];
  users: User[];
  teams: Team[];
  integrations: AppIntegration[];
  settings: SystemSettings;
  preferences: UserPreferences;
}

/** API mode: one call after sign-in/restore fills every store from Firestore. */
async function bootstrapBackend(): Promise<void> {
  if (!apiEnabled) return;
  try {
    const data = await api.get<BootstrapPayload>("/api/bootstrap");
    invoiceStore.set(() => data.invoices);
    auditStore.set(() => data.auditEvents);
    notificationStore.set(() => data.notifications);
    usersStore.set(() => data.users);
    teamsStore.set(() => data.teams);
    integrationStore.set(() => data.integrations);
    if (data.settings && Object.keys(data.settings).length > 0) {
      settingsStore.set(() => data.settings);
    }
    if (data.preferences && Object.keys(data.preferences).length > 0) {
      preferencesStore.set(() => data.preferences);
    }
  } catch (error) {
    // Backend briefly unreachable — the stores stay empty until a later refresh.
    console.warn("Invoice Sheriff: bootstrap failed", error);
  }
}

type SignInResponse =
  | { ok: true; user: AuthUser; token: string }
  | { ok: false; error: string };

export const authService = {
  getSession: (): AuthSession => authStore.getSnapshot(),

  getCurrentUser: (): AuthUser | null => authStore.getSnapshot().user,

  /**
   * Restores a persisted session after a full page reload (the store itself is
   * in-memory). Returns true when a session was restored.
   */
  restorePersistedSession(): boolean {
    const persisted = readPersistedSession();
    if (persisted?.token) setAuthToken(persisted.token);
    if (persisted && apiEnabled) void bootstrapBackend();
    if (!persisted || authStore.getSnapshot().status === "authenticated") {
      return authStore.getSnapshot().status === "authenticated";
    }
    authStore.set(() => persisted);
    return true;
  },

  /**
   * Sign in. API mode verifies the credentials against the backend (bcrypt +
   * session token); mock mode accepts any well-formed credentials except the
   * deterministic failure trigger below.
   */
  async signIn(email: string, password: string, remember = false): Promise<AuthResult> {
    if (!EMAIL_PATTERN.test(email) || password.length < 8) {
      return { ok: false, error: "Invalid email or password." };
    }

    if (apiEnabled) {
      let result: SignInResponse;
      try {
        result = await api.post<SignInResponse>("/api/auth/signin", {
          email,
          password,
          remember,
        });
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Sign in failed. Please try again.",
        };
      }
      if (!result.ok) return { ok: false, error: result.error };
      setAuthToken(result.token);
      const session: AuthSession = {
        status: "authenticated",
        user: result.user,
        provider: "password",
        token: result.token,
      };
      authStore.set(() => session);
      persistSession(session, remember);
      void bootstrapBackend();
      return { ok: true, user: result.user };
    }

    await simulateLatency(700);
    if (password === "invalid-password") {
      return { ok: false, error: "Invalid email or password." };
    }
    const user: AuthUser = { name: CURRENT_USER.name, email };
    const session: AuthSession = { status: "authenticated", user, provider: "password" };
    authStore.set(() => session);
    persistSession(session, remember);
    auditService.addEvent({
      actor: user.name,
      action: "Sign in",
      module: "System",
      description: "User signed in to Invoice Sheriff (demo session).",
      status: "success",
    });
    return { ok: true, user };
  },

  /** Sign in with a Google Identity Services ID-token credential (API mode). */
  async signInWithGoogle(credential: string): Promise<AuthResult> {
    if (!apiEnabled) {
      return { ok: false, error: "Google sign-in requires the live API." };
    }
    try {
      const result = await api.post<SignInResponse>("/api/auth/google", { credential });
      if (!result.ok) return { ok: false, error: result.error };
      setAuthToken(result.token);
      const session: AuthSession = {
        status: "authenticated",
        user: result.user,
        provider: "google",
        token: result.token,
      };
      authStore.set(() => session);
      persistSession(session, true);
      void bootstrapBackend();
      return { ok: true, user: result.user };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Google sign-in failed.",
      };
    }
  },

  /** Sign up. API mode persists the account (bcrypt-hashed) in Firestore. */
  async signUp(name: string, email: string, password: string): Promise<AuthResult> {
    if (name.trim().length < 2) {
      return { ok: false, error: "Please enter your full name." };
    }
    if (!EMAIL_PATTERN.test(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    if (password.length < 8) {
      return { ok: false, error: "Password must be at least 8 characters." };
    }

    const user: AuthUser = { name: name.trim(), email };

    if (apiEnabled) {
      try {
        const result = await api.post<AuthResult>("/api/auth/signup", {
          name: name.trim(),
          email,
          password,
        });
        return result.ok ? { ok: true, user } : result;
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Sign up failed. Please try again.",
        };
      }
    }

    await simulateLatency(800);
    auditService.addEvent({
      actor: user.name,
      action: "Account created",
      module: "System",
      description: `New account registered for ${user.email} (demo — not persisted).`,
      status: "success",
    });
    return { ok: true, user };
  },

  async continueAsDemo(): Promise<AuthResult> {
    if (apiEnabled) {
      try {
        const result = await api.post<SignInResponse>("/api/auth/demo");
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        setAuthToken(result.token);
        const session: AuthSession = {
          status: "authenticated",
          user: result.user,
          provider: "demo",
          token: result.token,
        };
        authStore.set(() => session);
        persistSession(session, false);
        void bootstrapBackend();
        return { ok: true, user: result.user };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Could not start the demo session.",
        };
      }
    }

    await simulateLatency(500);
    const user: AuthUser = { name: CURRENT_USER.name, email: CURRENT_USER.email };
    const session: AuthSession = { status: "authenticated", user, provider: "demo" };
    authStore.set(() => session);
    persistSession(session, false);
    auditService.addEvent({
      actor: user.name,
      action: "Demo session started",
      module: "System",
      description: "User entered the demo environment without credentials.",
      status: "info",
    });
    return { ok: true, user };
  },

  async requestPasswordReset(email: string): Promise<AuthResult> {
    if (!EMAIL_PATTERN.test(email)) {
      return { ok: false, error: "Enter a valid email address." };
    }
    if (apiEnabled) {
      try {
        await api.post("/api/auth/reset", { email });
        return { ok: true, user: { name: "", email } };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Could not request a reset link.",
        };
      }
    }
    // Production-like: never reveal whether the account exists.
    await simulateLatency(800);
    auditService.addEvent({
      actor: email,
      action: "Password reset requested",
      module: "System",
      description: "A password reset link was requested (demo — no email was sent).",
      status: "info",
    });
    return { ok: true, user: { name: "", email } };
  },

  signOut(): void {
    const session = authStore.getSnapshot();
    if (apiEnabled) {
      void api.post("/api/auth/signout").catch(() => {});
      setAuthToken(null);
    } else if (session.user) {
      auditService.addEvent({
        actor: session.user.name,
        action: "Sign out",
        module: "System",
        description: "User signed out of Invoice Sheriff.",
        status: "success",
      });
    }
    authStore.set(() => ({ status: "unauthenticated", user: null, provider: null }));
    persistSession({ status: "unauthenticated", user: null, provider: null }, false);
  },
};
