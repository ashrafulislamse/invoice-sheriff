"use client";

import { useSyncExternalStore } from "react";
import type { Store } from "@/lib/store";
import { authStore } from "@/services/authService";
import { auditStore } from "@/services/auditService";
import { integrationStore } from "@/services/integrationService";
import { invoiceStore } from "@/services/invoiceService";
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

export function useUser(id: string) {
  const users = useUsers();
  return users.find((u) => u.id === id);
}