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
    () => [...invoices].sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt)).slice(0, 6),
    [invoices]
  );
  const recentActivity = useMemo(() => auditEvents.slice(0, 6), [auditEvents]);

  const firstName = (authService.getCurrentUser()?.name ?? "Ashraful Islam").split(" ")[0];

  // Value under management — the headline figure for a finance tool.
  const totalValue = useMemo(
    () => invoices.reduce((sum, inv) => sum + (inv.totalAmount > 0 ? inv.totalAmount : 0), 0),
    [invoices]
  );
  const reviewValue = useMemo(
    () =>
      invoices
        .filter((inv) => getInvoiceStatusMeta(inv.status).label === "Needs Review")
        .reduce((sum, inv) => sum + inv.totalAmount, 0),
    [invoices]
  );
  const autoApprovalPct =
    counts.total > 0 ? Math.round((counts.approved / counts.total) * 100) : 0;

  const kpis = [
    {
      label: "Processed",
      value: String(counts.processed),
      caption: `${counts.total > 0 ? Math.round((counts.processed / counts.total) * 100) : 0}% of total`,
      icon: Cpu,
      tile: "bg-success-50 text-success-600 ring-success-100",
    },
    {
      label: "Needs Review",
      value: String(counts.needsReview),
      caption: counts.needsReview > 0 ? "Action required" : "All clear",
      icon: TriangleAlert,
      tile: "bg-warning-50 text-warning-600 ring-warning-100",
    },
    {
      label: "Auto-Approved",
      value: String(counts.approved),
      caption: `${autoApprovalPct}% auto-approval rate`,
      icon: BadgeCheck,
      tile: "bg-brass-50 text-brass-600 ring-brass-200",
    },
    {
      label: "Rejected / Errors",
      value: String(counts.rejected + errors),
      caption: "Failed or declined",
      icon: CircleX,
      tile: "bg-danger-50 text-danger-600 ring-danger-100",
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
            <ButtonLink size="sm" variant="warning" href="/approvals">
              Review now <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </div>
      ) : null}

      {/* Hero figure — value under management */}
      <section
        aria-label="Portfolio overview"
        className="relative overflow-hidden rounded-xl bg-navy-950 px-6 py-7 text-white shadow-raised sm:px-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-brass-500/15 blur-3xl"
        />
        <div aria-hidden className="brass-rule absolute inset-x-0 top-0 h-px" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200/60">
              Invoice value under management
            </p>
            <p className="display-font text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">
              {formatCurrency(totalValue, "MYR")}
            </p>
            <p className="text-sm text-blue-100/70">
              across {counts.total} invoices · {formatCurrency(reviewValue, "MYR")} awaiting your review
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-5 py-3.5 ring-1 ring-white/10">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brass-400/15 ring-1 ring-brass-400/40">
              <Cpu aria-hidden className="h-4.5 w-4.5 text-brass-300" />
            </span>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200/60">
                AI agent
              </span>
              <span className="text-sm font-semibold text-white">
                GLM 5.3 Flash · verifying live
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={kpi.label}
              className="group p-5 transition-shadow duration-200 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-gray-500">{kpi.label}</p>
                  <p className="data-num text-3xl font-bold tracking-tight text-navy-900">
                    {kpi.value}
                  </p>
                  <p className="text-xs text-gray-400">{kpi.caption}</p>
                </div>
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 transition-transform duration-200 group-hover:scale-105",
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
                    <span className="data-num font-semibold text-navy-900">{bucket.count}</span>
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
                          className="doc-id font-semibold text-blue-700 hover:text-blue-800"
                        >
                          {invoice.invoiceNumber}
                        </Link>
                      </Td>
                      <Td className="max-w-[220px] truncate text-gray-600">{invoice.vendor}</Td>
                      <Td className="text-gray-600">
                        {invoice.invoiceDate === "—" ? "—" : formatDate(invoice.invoiceDate)}
                      </Td>
                      <Td className="data-num font-medium text-navy-900">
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
                              className="doc-id ml-1 font-semibold text-blue-700 hover:underline"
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
                    <span className="data-num rounded-full bg-warning-100 px-2 py-0.5 text-xs font-semibold text-warning-700">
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
