/**
 * settingsService — mock settings, preferences & usage.
 */

import { mockSystemSettings, mockUserPreferences } from "@/mock-data/settings";
import type { SystemSettings, UsageStats, UserPreferences } from "@/types/platform";
import { createStore, simulateLatency } from "@/lib/store";
import { CURRENT_USER } from "@/lib/constants";
import { api, apiEnabled } from "@/lib/api";
import { auditService } from "./auditService";

export const settingsStore = createStore<SystemSettings>(mockSystemSettings);
export const preferencesStore = createStore<UserPreferences>(mockUserPreferences);

export const settingsService = {
  getSettings: (): SystemSettings => settingsStore.getSnapshot(),

  getPreferences: (): UserPreferences => preferencesStore.getSnapshot(),

  async saveSettings(next: SystemSettings): Promise<SystemSettings> {
    if (apiEnabled) {
      await api.put("/api/settings", next);
      settingsStore.set(() => next);
      preferencesStore.patch({ theme: next.general.theme });
      void auditService.refresh();
      return next;
    }

    await simulateLatency(650);
    settingsStore.set(() => next);
    preferencesStore.patch({ theme: next.general.theme });
    auditService.addEvent({
      actor: CURRENT_USER.name,
      action: "Settings updated",
      module: "System",
      description: "System configuration settings were updated.",
      status: "info",
    });
    return next;
  },

  async savePreferences(next: UserPreferences): Promise<UserPreferences> {
    if (apiEnabled) {
      await api.put("/api/preferences", next);
      preferencesStore.set(() => next);
      return next;
    }

    await simulateLatency(650);
    preferencesStore.set(() => next);
    return next;
  },

  getProfile: () => ({
    user: { ...CURRENT_USER },
    preferences: preferencesStore.getSnapshot(),
    usage: {
      accountPlan: "Business (Demo)",
      memberSince: "4 Nov 2025",
      invoicesProcessed: 24,
      storageUsed: "38.4 MB of 5 GB",
      apiUsage: "412 / 1,000 calls",
    } satisfies UsageStats,
  }),
};