"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CircleX,
  Cpu,
  FileText,
  Info,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { useAuditEvents, useInvoices } from "@/hooks/use-store";
import { authService } from "@/services/authService";
import { formatCurrency, formatDate, timeAgo } from "@/lib/format";
import { getAuditStatusTone, getInvoiceStatusMeta } from "@/lib/status";
import { invoiceService } from "@/services/invoiceService";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const invoices = useInvoices();
  const auditEvents = useAuditEvents();

  const counts = useMemo(() => invoiceService.getSummaryCounts(invoices), [invoices]);
  const errors = counts.total - counts.approved - counts.needsReview - counts.processing - counts.rejected;

  const recentInvoices = useMemo(
    () => [...invoices].sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)).slice(0, 5),
    [invoices]
  );
  const recentActivity = useMemo(() => auditEvents.slice(0, 6), [auditEvents]);

  const firstName = (authService.getCurrentUser()?.name ?? "Jahid Hasan").split(" ")[0];

  const kpis = [
    {
      label: "Total Invoices",
      value: counts.total,
      caption: "All time",
      icon: FileText,
      tile: "from-blue-500 to-blue-700",
      glow: "from-blue-600/12",
    },
    {
      label: "Processed",
      value: counts.processed,
      caption: `${counts.total > 0 ? Math.round((counts.processed / counts.total) * 100) : 0}% of total`,
      icon: Cpu,
      tile: "from-success-500 to-success-700",
      glow: "from-success-600/12",
    },
    {
      label: "Needs Review",
      value: counts.needsReview,
      caption: counts.needsReview > 0 ? "Action required" : "All clear",
      icon: TriangleAlert,
      tile: "from-warning-500 to-warning-700",
      glow: "from-warning-600/12",
    },
    {
      label: "Auto-Approved",
      value: counts.approved,
      caption: `${counts.total > 0 ? Math.round((counts.approved / counts.total) * 100) : 0}% auto-approval`,
      icon: BadgeCheck,
      tile: "from-purple-500 to-purple-700",
      glow: "from-purple-600/12",
    },
  ];

  const distribution = [
    { label: "Approved", count: counts.approved, tone: "bg-success-500" },
    { label: "Needs Review", count: counts.needsReview, tone: "bg-warning-500" },
  ];
  if (counts.processing > 0) distribution.push({ label: "Processing", count: counts.processing, tone: "bg-sky-500" });
  if (counts.rejected > 0) distribution.push({ label: "Rejected", count: counts.rejected, tone: "bg-danger-500" });
  if (errors > 0) distribution.push({ label: "Errors", count: errors, tone: "bg-danger-400" });

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${firstName}. Here's what's happening with your invoices today.`}
        actions={
          <ButtonLink href="/upload">
            <Upload aria-hidden className="h-4 w-4" />
            Upload Invoice
          </ButtonLink>
        }
      />

      {counts.needsReview > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning-200 bg-warning-50 px-5 py-3.5"
        >
          <p className="text-sm text-navy-900">
            <span className="font-semibold">
              {counts.needsReview} invoice{counts.needsReview === 1 ? "" : "s"} need{counts.needsReview === 1 ? "s" : ""} your review.
            </span>{" "}
            <span className="text-gray-600">Discrepancies were detected and are awaiting a decision.</span>
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/invoices/INV-1023"
              className="text-sm font-semibold text-warning-700 underline-offset-4 hover:underline"
            >
              View INV-1023
            </Link>
            <ButtonLink size="sm" variant="warning" href="/approvals">
              Review now <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </div>
      ) : null}

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.label}
              className="group relative overflow-hidden p-5 transition-shadow duration-200 hover:shadow-card-hover"
            >
              <div
                aria-hidden
                className={cn(
                  "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br to-transparent blur-2xl",
                  kpi.glow
                )}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-gray-500">{kpi.label}</p>
                  <p className="text-3xl font-bold tabular-nums tracking-tight text-navy-900">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-gray-400">{kpi.caption}</p>
                </div>
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-200 group-hover:scale-105",
                    kpi.tile
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="flex flex-col gap-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Status Overview</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div aria-hidden className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
                {distribution.map((bucket) =>
                  bucket.count > 0 ? (
                    <span
                      key={bucket.label}
                      className={cn("h-full", bucket.tone)}
                      style={{ width: `${(bucket.count / Math.max(counts.total, 1)) * 100}%` }}
                    />
                  ) : null
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {distribution.map((bucket) => (
                  <span key={bucket.label} className="flex items-center gap-2 text-sm text-gray-600">
                    <span aria-hidden className={cn("h-2.5 w-2.5 rounded-full", bucket.tone)} />
                    {bucket.label}
                    <span className="font-semibold tabular-nums text-navy-900">{bucket.count}</span>
                  </span>
                ))}
              </div>
              <p className="text-xs text-gray-400">
                The AI verifies every invoice against its purchase order. Only mismatches and missing
                POs are routed to human review — everything else is approved automatically.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Recent Invoices</CardTitle>
              <Link
                href="/invoices"
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View all <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <Table>
              <THead>
                <Tr>
                  <Th>Invoice</Th>
                  <Th>Vendor</Th>
                  <Th>Date</Th>
                  <Th className="text-right">Amount</Th>
                  <Th>Status</Th>
                </Tr>
              </THead>
              <TBody>
                {recentInvoices.map((invoice) => {
                  const meta = getInvoiceStatusMeta(invoice.status);
                  return (
                    <Tr key={invoice.id}>
                      <Td>
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="font-semibold text-blue-700 hover:text-blue-800"
                        >
                          {invoice.invoiceNumber}
                        </Link>
                      </Td>
                      <Td className="max-w-[220px] truncate text-gray-600">{invoice.vendor}</Td>
                      <Td className="text-gray-600">
                        {invoice.invoiceDate === "—" ? "—" : formatDate(invoice.invoiceDate)}
                      </Td>
                      <Td className="font-medium tabular-nums text-navy-900">
                        {invoice.totalAmount > 0 ? formatCurrency(invoice.totalAmount, invoice.currency) : "—"}
                      </Td>
                      <Td>
                        <Badge tone={meta.tone} dot>
                          {meta.label}
                        </Badge>
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </Card>
        </section>

        <section className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="flex flex-col">
                {recentActivity.map((event, index) => {
                  const tone = getAuditStatusTone(event.status);
                  const Icon =
                    tone === "success"
                      ? CheckCircle2
                      : tone === "warning"
                        ? TriangleAlert
                        : tone === "danger"
                          ? CircleX
                          : Info;
                  return (
                    <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                      {index < recentActivity.length - 1 ? (
                        <span aria-hidden className="absolute left-[9.5px] top-6 h-[calc(100%-0.75rem)] w-0.5 bg-gray-100" />
                      ) : null}
                      <Icon
                        aria-hidden
                        className={cn(
                          "relative z-10 mt-0.5 h-5 w-5 shrink-0",
                          tone === "success" && "text-success-600",
                          tone === "warning" && "text-warning-600",
                          tone === "danger" && "text-danger-600",
                          tone === "info" && "text-blue-600"
                        )}
                      />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="text-sm font-medium text-navy-900">
                          {event.action}
                          {event.invoiceId ? (
                            <Link
                              href={`/invoices/${event.invoiceId}`}
                              className="ml-1 font-semibold text-blue-700 hover:underline"
                            >
                              {event.invoiceId}
                            </Link>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-gray-500">{event.description}</p>
                        <p className="text-xs text-gray-400">
                          {event.actor} · {timeAgo(event.timestamp)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Link
                href="/upload"
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-navy-900 hover:border-blue-300 hover:bg-blue-50/50"
              >
                <span className="flex items-center gap-2.5">
                  <Upload aria-hidden className="h-4 w-4 text-blue-600" /> Upload an invoice
                </span>
                <ArrowRight aria-hidden className="h-4 w-4 text-gray-400" />
              </Link>
              <Link
                href="/approvals"
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-navy-900 hover:border-blue-300 hover:bg-blue-50/50"
              >
                <span className="flex items-center gap-2.5">
                  <CheckCircle2 aria-hidden className="h-4 w-4 text-success-600" /> Review approvals
                  {counts.needsReview > 0 ? (
                    <span className="rounded-full bg-warning-100 px-2 py-0.5 text-xs font-semibold text-warning-700">
                      {counts.needsReview}
                    </span>
                  ) : null}
                </span>
                <ArrowRight aria-hidden className="h-4 w-4 text-gray-400" />
              </Link>
              <Link
                href="/audit-log"
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-navy-900 hover:border-blue-300 hover:bg-blue-50/50"
              >
                <span className="flex items-center gap-2.5">
                  <FileText aria-hidden className="h-4 w-4 text-navy-600" /> Open the audit log
                </span>
                <ArrowRight aria-hidden className="h-4 w-4 text-gray-400" />
              </Link>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}