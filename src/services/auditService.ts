/**
 * auditService — the audit log.
 *
 * Mock mode: seeded in-memory events. API mode: events live in Firestore and
 * are written by the backend (server-side actions) or synced here for
 * client-originated events (CSV exports, settings) using the same event id so
 * no duplicates appear on refresh.
 */

import { mockAuditEvents } from "@/mock-data/audit";
import type { AuditEvent, AuditEventStatus, AuditModule } from "@/types/invoice";
import { createStore } from "@/lib/store";
import { generateId } from "@/lib/format";
import { api, apiEnabled } from "@/lib/api";

export const auditStore = createStore<AuditEvent[]>(
  apiEnabled
    ? []
    : [...mockAuditEvents].sort(
        (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp)
      )
);

export const auditService = {
  getEvents: (): AuditEvent[] => auditStore.getSnapshot(),

  getEvent: (id: string): AuditEvent | undefined =>
    auditStore.getSnapshot().find((event) => event.id === id),

  /** API mode: pull the server-side audit trail into the store. */
  async refresh(): Promise<void> {
    if (!apiEnabled) return;
    const events = await api.get<AuditEvent[]>("/api/audit-events");
    auditStore.set(() => events);
  },

  addEvent: (event: {
    actor: string;
    action: string;
    module: AuditModule;
    invoiceId?: string;
    description: string;
    status?: AuditEventStatus;
  }): AuditEvent => {
    const record: AuditEvent = {
      id: generateId("evt"),
      timestamp: new Date().toISOString(),
      ipAddress: apiEnabled ? "client" : "192.168.10.21",
      status: "success",
      ...event,
    };
    auditStore.set((prev) => [record, ...prev]);
    if (apiEnabled) {
      // Same id on both sides — the optimistic local row is replaced by the
      // server copy on the next refresh instead of duplicating.
      void api.post("/api/audit-events", record).catch(() => {});
    }
    return record;
  },

  /** Filtered listing used by the Audit Log screen. */
  getFilteredEvents: (
    filters?: {
      search?: string;
      module?: string;
      action?: string;
      user?: string;
      from?: string;
      to?: string;
    },
    source?: AuditEvent[]
  ): AuditEvent[] => {
    let events = source ?? auditStore.getSnapshot();
    const f = filters ?? {};
    if (f.search) {
      const q = f.search.toLowerCase();
      events = events.filter(
        (e) =>
          e.action.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          (e.invoiceId ?? "").toLowerCase().includes(q)
      );
    }
    if (f.module && f.module !== "all") {
      events = events.filter((e) => e.module === f.module);
    }
    if (f.action && f.action !== "all") {
      events = events.filter((e) => e.action === f.action);
    }
    if (f.user && f.user !== "all") {
      events = events.filter((e) => e.actor === f.user);
    }
    if (f.from) {
      events = events.filter((e) => Date.parse(e.timestamp) >= Date.parse(f.from!));
    }
    if (f.to) {
      events = events.filter((e) => Date.parse(e.timestamp) <= Date.parse(f.to!));
    }
    return events;
  },
};

export type { Store } from "@/lib/store";
