"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Store } from "@/lib/store";
import type { Invoice } from "@/types/invoice";
import { authStore } from "@/services/authService";
import { auditStore } from "@/services/auditService";
import { apiEnabled } from "@/lib/api";
import { integrationStore } from "@/services/integrationService";
import { invoiceStore, invoiceService } from "@/services/invoiceService";
import { notificationStore } from "@/services/notificationService";
import { preferencesStore, settingsStore } from "@/services/settingsService";
import { teamsStore, usersStore } from "@/services/userService";

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

export function useInvoices() {
  return useStore(invoiceStore);
}

export function useAuditEvents() {
  return useStore(auditStore);
}

export function useNotifications() {
  return useStore(notificationStore);
}

export function useIntegrations() {
  return useStore(integrationStore);
}

export function useUsers() {
  return useStore(usersStore);
}

export function useTeams() {
  return useStore(teamsStore);
}

export function useSettings() {
  return useStore(settingsStore);
}

export function usePreferences() {
  return useStore(preferencesStore);
}

export function useAuthSession() {
  return useStore(authStore);
}

/**
 * Resolves one invoice by id or invoice number. A hard refresh starts with an
 * empty store while the async bootstrap is in flight, so "not found yet" must
 * not be treated as a 404 — pages render a loading state instead and this hook
 * retries the backend fetch once per mount.
 */
export function useInvoiceById(id: string): { invoice: Invoice | undefined; loading: boolean } {
  const invoices = useInvoices();
  const invoice = invoices.find((inv) => inv.id === id || inv.invoiceNumber === id);
  const loading = !invoice && invoices.length === 0;
  useEffect(() => {
    if (loading && apiEnabled) void invoiceService.refresh();
  }, [loading]);
  return { invoice, loading };
}

export function useUser(id: string) {
  const users = useUsers();
  return users.find((u) => u.id === id);
}