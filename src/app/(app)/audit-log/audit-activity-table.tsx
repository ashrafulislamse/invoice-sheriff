"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, ScrollText } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { TablePagination } from "@/components/ui/table-pagination";
import { formatDate, formatDateTime, initials } from "@/lib/format";
import type { AuditEvent } from "@/types/invoice";

const STATUS_BADGE_TONE = {
  success: "success",
  warning: "warning",
  error: "danger",
  info: "info",
} as const;

/** Muted second line for the Activity column — short human phrasing
 * instead of the full technical description. Falls back to the
 * description (single constrained line) for unknown actions. */
const ACTIVITY_SUMMARY: Record<string, string> = {
  "User login": "Successful login",
  "Sign in": "Successful sign-in",
  "Sign out": "Session ended",
  "Demo session started": "Demo environment entered",
  "Account created": "New account registered",
  "Password reset requested": "Reset link requested",
  "Invoice verified": "Verification completed",
  "Invoice uploaded": "New invoice uploaded",
  "Upload failed": "Upload error",
  "Processing failed": "Processing error",
  "Price mismatch detected": "Discrepancy found",
  "Purchase order not found": "PO match failed",
  "Approval requested": "Approval workflow started",
  "Downloaded report": "Report downloaded",
  "User added": "New team member added",
  "Integration synced": "Sync completed",
};

/** Secondary text shown under the actor name. */
const ACTOR_ROLE: Record<string, string> = {
  "Ashraful Islam": "Finance Manager",
  "Sarah Lim": "Accounts Executive",
  "Invoice Sheriff AI": "System",
};

function activitySummary(event: AuditEvent): string {
  return ACTIVITY_SUMMARY[event.action] ?? event.description;
}

/** "11:45 AM" — 12-hour clock for the two-line Time column. */
function formatTime12(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function ActorCell({ event }: { event: AuditEvent }) {
  const isAi = event.actor === "Invoice Sheriff AI";
  const role = ACTOR_ROLE[event.actor] ?? "Team member";
  if (isAi) {
    return (
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700"
        >
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <rect x="4" y="9" width="16" height="11" rx="2" />
            <path d="M12 9V5M9 3h6" strokeLinecap="round" />
            <path d="M9 14.5v.01M15 14.5v.01" strokeLinecap="round" />
          </svg>
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate font-medium text-navy-900">{event.actor}</span>
          <span className="text-xs text-gray-400">{role}</span>
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <Avatar initials={initials(event.actor)} size="md" className="h-8 w-8 text-xs" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-medium text-navy-900">{event.actor}</span>
        <span className="text-xs text-gray-400">{role}</span>
      </span>
    </div>
  );
}

function InvoiceCell({ event }: { event: AuditEvent }) {
  if (!event.invoiceId) return <span className="text-gray-300">—</span>;
  return (
    <Link
      href={`/invoices/${event.invoiceId}`}
      className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
    >
      {event.invoiceId}
    </Link>
  );
}

function TimeCell({ event }: { event: AuditEvent }) {
  return (
    <span className="flex flex-col leading-tight tabular-nums">
      <span className="text-gray-600">{formatDate(event.timestamp)}</span>
      <span className="text-xs text-gray-400">{formatTime12(event.timestamp)}</span>
    </span>
  );
}

interface AuditActivityTableProps {
  /** Filtered events, newest first — rendered in the activity table. */
  events: AuditEvent[];
  /** Total events ignoring filters — distinguishes "no activity" from "no matches". */
  totalCount: number;
  /** Shown on the "no matching activity" state, when filters are active. */
  resetAction?: { label: string; onClick: () => void };
}

export function AuditActivityTable({ events, totalCount, resetAction }: AuditActivityTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<AuditEvent | null>(null);

  // Any change to the filtered result set (filters, search, new events) returns to page 1.
  // Adjusting state during render is the React-recommended pattern for this.
  const [prevEvents, setPrevEvents] = useState(events);
  if (prevEvents !== events) {
    setPrevEvents(events);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(events.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = events.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, events.length);
  const pageEvents = useMemo(
    () => events.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [events, currentPage, pageSize]
  );

  if (events.length === 0) {
    return totalCount === 0 ? (
      <EmptyState
        icon={ScrollText}
        title="No audit activity yet"
        description="When activity occurs, it will appear here."
      />
    ) : (
      <EmptyState
        icon={ScrollText}
        title="No matching activity"
        description="No audit events match your current filters. Try widening the date range or clearing the search."
        primaryAction={resetAction}
      />
    );
  }

  return (
    <>
      {/* Desktop / tablet — full activity table */}
      <div className="hidden md:block">
        <Table>
          <THead>
            <Tr>
              <Th scope="col" className="w-[26%] px-5">Activity</Th>
              <Th scope="col" className="w-[17%] px-5">Actor</Th>
              <Th scope="col" className="w-[12%] px-5">Time</Th>
              <Th scope="col" className="w-[11%] px-5">Module</Th>
              <Th scope="col" className="w-[10%] px-5">Status</Th>
              <Th scope="col" className="w-[9%] px-5">Invoice</Th>
              <Th scope="col" className="w-[6%] px-5 text-right">Details</Th>
            </Tr>
          </THead>
          <TBody>
            {pageEvents.map((event) => (
              <Tr key={event.id} className="hover:bg-gray-50">
                <Td className="px-5 py-4">
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate font-medium text-navy-900">{event.action}</span>
                    <span className="truncate text-xs text-gray-400">{activitySummary(event)}</span>
                  </span>
                </Td>
                <Td className="px-5 py-4">
                  <ActorCell event={event} />
                </Td>
                <Td className="px-5 py-4">
                  <TimeCell event={event} />
                </Td>
                <Td className="px-5 py-4">
                  <Badge tone="neutral">{event.module}</Badge>
                </Td>
                <Td className="px-5 py-4">
                  <Badge tone={STATUS_BADGE_TONE[event.status]} dot>
                    {event.status}
                  </Badge>
                </Td>
                <Td className="px-5 py-4">
                  <InvoiceCell event={event} />
                </Td>
                <Td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    aria-label={`View activity details: ${event.action}`}
                    title="View activity details"
                    onClick={() => setSelected(event)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <ChevronRight aria-hidden className="h-4 w-4" />
                  </button>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>

      {/* Mobile — card transformation instead of a squeezed 7-column table */}
      <div className="flex flex-col md:hidden">
        {pageEvents.map((event) => (
          <div key={event.id} className="flex flex-col gap-3 border-b border-gray-100 p-4 last:border-b-0 hover:bg-gray-50">
            <div className="flex items-center justify-between gap-3">
              <ActorCell event={event} />
              <Badge tone={STATUS_BADGE_TONE[event.status]} dot>
                {event.status}
              </Badge>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-medium text-navy-900">{event.action}</span>
              <span className="text-xs text-gray-400">{activitySummary(event)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-400">
              {event.invoiceId ? (
                <Link
                  href={`/invoices/${event.invoiceId}`}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  {event.invoiceId}
                </Link>
              ) : null}
              {event.invoiceId ? <span aria-hidden>·</span> : null}
              <Badge tone="neutral">{event.module}</Badge>
              <span aria-hidden>·</span>
              <span className="tabular-nums">
                {formatDate(event.timestamp)} · {formatTime12(event.timestamp)}
              </span>
            </div>
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => setSelected(event)}>
                View Details
                <ChevronRight aria-hidden className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination footer */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        start={start}
        end={end}
        total={events.length}
        itemLabel="activities"
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* Activity details drawer — full information that the table de-prioritizes */}
      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Activity Details"
        description={selected ? formatDateTime(selected.timestamp) : undefined}
      >
        {selected ? (
          <dl className="flex flex-col divide-y divide-gray-100">
            <div className="flex flex-col gap-1 py-3 first:pt-0">
              <dt className="text-xs text-gray-500">Action</dt>
              <dd className="text-sm font-medium text-navy-900">{selected.action}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Actor</dt>
              <dd className="text-sm text-navy-900">
                {selected.actor}
                <span className="text-gray-400">
                  {" "}
                  · {ACTOR_ROLE[selected.actor] ?? "Team member"}
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Timestamp</dt>
              <dd className="text-sm tabular-nums text-navy-900">{formatDateTime(selected.timestamp)}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Module</dt>
              <dd>
                <Badge tone="neutral">{selected.module}</Badge>
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Status</dt>
              <dd>
                <Badge tone={STATUS_BADGE_TONE[selected.status]} dot>
                  {selected.status}
                </Badge>
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Invoice</dt>
              <dd>{selected.invoiceId ? <InvoiceCell event={selected} /> : <span className="text-gray-300">—</span>}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">IP Address</dt>
              <dd className="text-sm font-medium tabular-nums text-navy-900">{selected.ipAddress}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-gray-500">Description</dt>
              <dd className="text-sm leading-relaxed text-gray-700">{selected.description}</dd>
            </div>
            <div className="flex flex-col gap-1 py-3 last:pb-0">
              <dt className="text-xs text-gray-500">Event ID</dt>
              <dd className="break-all text-sm font-medium tabular-nums text-gray-500">{selected.id}</dd>
            </div>
          </dl>
        ) : null}
      </Drawer>
    </>
  );
}
