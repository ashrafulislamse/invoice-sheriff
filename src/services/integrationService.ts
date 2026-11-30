/**
 * integrationService — mock integrations (simulated connection states).
 */

import { mockIntegrations } from "@/mock-data/integrations";
import type { AppIntegration, IntegrationStatus } from "@/types/platform";
import { createStore, simulateLatency } from "@/lib/store";
import { api, apiEnabled } from "@/lib/api";
import { auditService } from "./auditService";
import { notificationService } from "./notificationService";

export const integrationStore = createStore<AppIntegration[]>(
  apiEnabled ? [] : mockIntegrations
);

function nowIso(): string {
  return new Date().toISOString();
}

async function refreshAll(): Promise<void> {
  await Promise.all([
    integrationService.refresh(),
    auditService.refresh(),
    notificationService.refresh(),
  ]);
}

export const integrationService = {
  getIntegrations: (): AppIntegration[] => integrationStore.getSnapshot(),

  getIntegration: (id: string): AppIntegration | undefined =>
    integrationStore.getSnapshot().find((i) => i.id === id),

  /** API mode: pull integrations from the backend. */
  async refresh(): Promise<void> {
    if (!apiEnabled) return;
    const integrations = await api.get<AppIntegration[]>("/api/integrations");
    integrationStore.set(() => integrations);
  },

  /** Connects an integration. API mode records it server-side (audited). */
  async connect(id: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/integrations/${encodeURIComponent(id)}/connect`);
      await refreshAll();
      return;
    }

    await simulateLatency(900);
    const integration = integrationStore.getSnapshot().find((i) => i.id === id);
    if (!integration) return;
    integrationStore.set((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: "connected" as IntegrationStatus, lastSync: nowIso() } : i
      )
    );
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "Integration connected",
      module: "Integration",
      description: `${integration.name} connected (simulated demo connection).`,
      status: "success",
    });
    notificationService.add({
      type: "integration",
      title: "Integration connected",
      description: `${integration.name} was connected successfully (simulated).`,
      module: "Integrations",
      link: "/integrations",
    });
  },

  async disconnect(id: string): Promise<void> {
    if (apiEnabled) {
      await api.post(`/api/integrations/${encodeURIComponent(id)}/disconnect`);
      await refreshAll();
      return;
    }

    await simulateLatency(700);
    const integration = integrationStore.getSnapshot().find((i) => i.id === id);
    if (!integration) return;
    integrationStore.set((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: "disconnected" as IntegrationStatus, lastSync: null } : i
      )
    );
    auditService.addEvent({
      actor: "Ashraful Islam",
      action: "Integration disconnected",
      module: "Integration",
      description: `${integration.name} disconnected.`,
      status: "warning",
    });
    notificationService.add({
      type: "integration",
      title: "Integration disconnected",
      description: `${integration.name} was disconnected.`,
      module: "Integrations",
      link: "/integrations",
    });
  },

  reconnect: (id: string): Promise<void> => integrationService.connect(id),
};