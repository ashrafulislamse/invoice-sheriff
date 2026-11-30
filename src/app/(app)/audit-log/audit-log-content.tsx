"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { useAuditEvents } from "@/hooks/use-store";
import { formatDateTime } from "@/lib/format";
import { auditService } from "@/services/auditService";
import { AuditActivityTable } from "./audit-activity-table";

export function AuditLogContent({ initialSearch = "" }: { initialSearch?: string }) {
  const events = useAuditEvents();
  const { toast } = useToast();

  const [search, setSearch] = useState(initialSearch);
  const [module, setModule] = useState("all");
  const [action, setAction] = useState("all");
  const [user, setUser] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const modules = useMemo(
    () => [...new Set(events.map((e) => e.module))].sort(),
    [events]
  );
  const actions = useMemo(
    () => [...new Set(events.map((e) => e.action))].sort(),
    [events]
  );
  const actors = useMemo(
    () => [...new Set(events.map((e) => e.actor))].sort(),
    [events]
  );

  const filtered = useMemo(
    () =>
      auditService.getFilteredEvents(
        {
          search: search.trim() || undefined,
          module,
          action,
          user,
          from: from || undefined,
          to: to ? `${to}T23:59:59` : undefined,
        },
        events
      ),
    [events, search, module, action, user, from, to]
  );

  const hasFilters =
    search.trim() !== "" || module !== "all" || action !== "all" || user !== "all" || from !== "" || to !== "";

  const resetFilters = () => {
    setSearch("");
    setModule("all");
    setAction("all");
    setUser("all");
    setFrom("");
    setTo("");
  };

  const exportCsv = () => {
    const header = ["Timestamp", "Actor", "Action", "Module", "Invoice", "Status", "IP Address", "Description"];
    const lines = filtered.map((event) =>
      [
        formatDateTime(event.timestamp),
        event.actor,
        event.action,
        event.module,
        event.invoiceId ?? "",
        event.status,
        event.ipAddress,
        `"${event.description.replaceAll('"', '""')}"`,
      ].join(",")
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `invoice-sheriff-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast({
      variant: "success",
      title: "Audit log exported",
      description: `${filtered.length} event${filtered.length === 1 ? "" : "s"} exported to CSV.`,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Audit Log"
        subtitle="Every action across the platform — uploads, AI decisions, approvals and more."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download aria-hidden className="h-4 w-4" />
            Export CSV
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
            <SearchInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search actions, descriptions, invoices…"
              wrapperClassName="sm:col-span-2 xl:col-span-3"
            />
            <Select
              aria-label="Filter by module"
              value={module}
              onChange={(event) => setModule(event.target.value)}
              options={[
                { value: "all", label: "All modules" },
                ...modules.map((m) => ({ value: m, label: m })),
              ]}
            />
            <Select
              aria-label="Filter by action"
              value={action}
              onChange={(event) => setAction(event.target.value)}
              options={[
                { value: "all", label: "All actions" },
                ...actions.map((a) => ({ value: a, label: a })),
              ]}
            />
            <Select
              aria-label="Filter by user"
              value={user}
              onChange={(event) => setUser(event.target.value)}
              options={[
                { value: "all", label: "All users" },
                ...actors.map((a) => ({ value: a, label: a })),
              ]}
            />
            <Input
              type="date"
              aria-label="From date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
            <Input
              type="date"
              aria-label="To date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400" aria-live="polite">
              {filtered.length} event{filtered.length === 1 ? "" : "s"}
              {hasFilters ? " matching your filters" : " recorded"}
            </p>
            {hasFilters ? (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                Reset filters
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <AuditActivityTable
            events={filtered}
            totalCount={events.length}
            resetAction={hasFilters ? { label: "Reset filters", onClick: resetFilters } : undefined}
          />
        </CardContent>
      </Card>
    </div>
  );
}