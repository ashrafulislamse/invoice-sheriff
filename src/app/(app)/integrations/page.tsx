"use client";

import { useMemo, useState } from "react";
import { Cable, CircleX, Plug, PlugZap, RefreshCw, Unplug } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { useIntegrations } from "@/hooks/use-store";
import { apiEnabled } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { integrationService } from "@/services/integrationService";
import type { AppIntegration, IntegrationStatus } from "@/types/platform";
import { cn } from "@/lib/utils";

const STATUS_META: Record<IntegrationStatus, { label: string; tone: "success" | "neutral" | "danger" | "processing" }> = {
  connected: { label: "Connected", tone: "success" },
  disconnected: { label: "Disconnected", tone: "neutral" },
  error: { label: "Connection Error", tone: "danger" },
  pending: { label: "Connecting…", tone: "processing" },
};

const CATEGORIES: AppIntegration["category"][] = ["ERP", "Accounting", "Storage", "Communication"];

function initials(name: string): string {
  return name
    .split(" ")
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function IntegrationsPage() {
  const integrations = useIntegrations();
  const { toast } = useToast();
  const [busy, setBusy] = useState<Record<string, string>>({});

  const counts = useMemo(
    () => ({
      connected: integrations.filter((i) => i.status === "connected").length,
      disconnected: integrations.filter((i) => i.status === "disconnected").length,
      errors: integrations.filter((i) => i.status === "error").length,
    }),
    [integrations]
  );

  const run = async (integration: AppIntegration, action: "connect" | "disconnect" | "sync") => {
    setBusy((prev) => ({ ...prev, [integration.id]: action }));
    try {
      if (action === "connect") {
        await integrationService.connect(integration.id);
        toast({
          variant: "success",
          title: "Connected",
          description: `${integration.name} connected successfully.`,
        });
      } else if (action === "disconnect") {
        await integrationService.disconnect(integration.id);
        toast({
          variant: "warning",
          title: "Disconnected",
          description: `${integration.name} was disconnected.`,
        });
      } else {
        await integrationService.reconnect(integration.id);
        toast({
          variant: "success",
          title: "Sync complete",
          description: `${integration.name} synced just now.`,
        });
      }
    } catch (error) {
      toast({
        variant: "error",
        title: action === "connect" ? "Connection failed" : action === "disconnect" ? "Disconnect failed" : "Sync failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy((prev) => {
        const next = { ...prev };
        delete next[integration.id];
        return next;
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Integrations"
        subtitle="Connect Invoice Sheriff to your ERP, accounting and communication tools."
      />

      {!apiEnabled ? (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-5 py-3.5"
        >
          <Cable aria-hidden className="h-4 w-4 text-gray-500" />
          <p className="text-sm text-navy-900">
            <span className="font-semibold">Demo mode.</span> All connections below are simulated —
            no external services are contacted. Connect or disconnect to see the workflow.
          </p>
        </div>
      ) : null}

      <section aria-label="Integration counts" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">Connected</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-navy-900">
            <span className="data-num">{counts.connected}</span>
            <Plug aria-hidden className="h-5 w-5 text-success-600" />
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">Disconnected</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-navy-900">
            <span className="data-num">{counts.disconnected}</span>
            <Unplug aria-hidden className="h-5 w-5 text-gray-400" />
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">Errors</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-navy-900">
            <span className="data-num">{counts.errors}</span>
            <CircleX aria-hidden className="h-5 w-5 text-danger-600" />
          </p>
        </Card>
      </section>

      <div className="flex flex-col gap-6">
        {CATEGORIES.map((category) => {
          const items = integrations.filter((i) => i.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} aria-label={`${category} integrations`} className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                {category}
              </h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {items.map((integration) => {
                  const meta = STATUS_META[integration.status];
                  const busyAction = busy[integration.id];
                  const connecting = integration.status === "pending";
                  return (
                    <Card key={integration.id} className="p-5">
                      <div className="flex items-start gap-4">
                        <div
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                            integration.status === "connected"
                              ? "bg-success-50 text-success-700"
                              : integration.status === "error"
                                ? "bg-danger-50 text-danger-700"
                                : "bg-gray-100 text-gray-600"
                          )}
                          aria-hidden
                        >
                          {initials(integration.name)}
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-navy-900">
                              {integration.name}
                            </h3>
                            <Badge tone={meta.tone} dot>
                              {connecting ? "Connecting…" : meta.label}
                            </Badge>
                          </div>
                          <p className="text-xs leading-relaxed text-gray-500">
                            {integration.description}
                          </p>
                          <p className="text-xs text-gray-400">
                            {integration.lastSync
                              ? `Last sync: ${formatDateTime(integration.lastSync)}`
                              : "Never synced"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                        {integration.status === "connected" ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              loading={busyAction === "sync"}
                              onClick={() => run(integration, "sync")}
                            >
                              <RefreshCw aria-hidden className="h-3.5 w-3.5" />
                              Sync now
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              loading={busyAction === "disconnect"}
                              onClick={() => run(integration, "disconnect")}
                            >
                              Disconnect
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant={integration.status === "error" ? "warning" : "outline"}
                              loading={busyAction === "connect"}
                              onClick={() => run(integration, "connect")}
                            >
                              <PlugZap aria-hidden className="h-3.5 w-3.5" />
                              {integration.status === "error" ? "Reconnect" : "Connect"}
                            </Button>
                            {integration.status === "error" ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled
                                className="text-gray-400"
                              >
                                Last sync failed — see audit log
                              </Button>
                            ) : null}
                          </>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}