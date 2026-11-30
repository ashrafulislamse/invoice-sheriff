/**
 * notificationService — the notification center.
 *
 * Mock mode: seeded in-memory notifications. API mode: notifications are
 * created server-side by the verification pipeline and approval flow.
 */

import { mockNotifications } from "@/mock-data/notifications";
import type { AppNotification, NotificationType } from "@/types/platform";
import { createStore } from "@/lib/store";
import { generateId } from "@/lib/format";
import { api, apiEnabled } from "@/lib/api";

export const notificationStore = createStore<AppNotification[]>(
  apiEnabled ? [] : mockNotifications
);

export const notificationService = {
  getNotifications: (): AppNotification[] => notificationStore.getSnapshot(),

  getUnreadCount: (): number =>
    notificationStore.getSnapshot().filter((n) => !n.read).length,

  /** API mode: pull server-side notifications into the store. */
  async refresh(): Promise<void> {
    if (!apiEnabled) return;
    const notifications = await api.get<AppNotification[]>("/api/notifications");
    notificationStore.set(() => notifications);
  },

  add: (notification: {
    type: NotificationType;
    title: string;
    description: string;
    module: string;
    link?: string;
  }): AppNotification => {
    const record: AppNotification = {
      id: generateId("ntf"),
      timestamp: new Date().toISOString(),
      read: false,
      muted: false,
      ...notification,
    };
    notificationStore.set((prev) => [record, ...prev]);
    return record;
  },

  markRead: (id: string): void => {
    notificationStore.set((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    if (apiEnabled) void api.post(`/api/notifications/${encodeURIComponent(id)}/read`).catch(() => {});
  },

  markAllRead: (): void => {
    notificationStore.set((prev) => prev.map((n) => ({ ...n, read: true })));
    if (apiEnabled) void api.post("/api/notifications/read-all").catch(() => {});
  },
};
