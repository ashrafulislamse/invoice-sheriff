"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CircleDollarSign,
  Download,
  FileText,
  ListFilter,
  Scale,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useToast } from "@/components/ui/toast";
import { useInvoices } from "@/hooks/use-store";
import { CURRENT_USER } from "@/lib/constants";
import { formatCurrency, formatCurrencyCompact, formatDate } from "@/lib/format";
import { getInvoiceStatusMeta } from "@/lib/status";
import { auditService } from "@/services/auditService";
import type { Invoice } from "@/types/invoice";

// Buckets group uploads by day-of-month (1–7, 8–14, …); the {mon} placeholder
// is filled from the invoice data so no calendar month is hardcoded.
const WEEK_PATTERNS = ["1–7 {mon}", "8–14 {mon}", "15–21 {mon}", "22–28 {mon}", "29+ {mon}"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const STATUS_BAR_TONES: Record<string, string> = {
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger: "bg-danger-500",
  info: "bg-blue-500",
  purple: "bg-purple-500",
  processing: "bg-sky-500",
  neutral: "bg-gray-400",
};

function weekBucket(iso: string): number {
  const day = new Date(iso).getUTCDate();
  return Math.min(Math.floor((day - 1) / 7), 4);
}

function buildCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? "");
          return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(",")
    )
    .join("\r\n");
}

export default function ReportsPage() {
  const invoices = useInvoices();
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);

  const stats = useMemo(() => {
    const approved = invoices.filter(
      (i) => i.status === "completed" || i.status === "approved"
    );
    const needsReview = invoices.filter(
      (i) =>
        i.status === "pending_approval" ||
        i.status === "mismatch" ||
        i.status === "missing_po"
    );
    const totalValue = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
    const scored = invoices.filter((i) => i.confidenceScore !== null);
    const avgConfidence = scored.length
      ? scored.reduce((sum, i) => sum + (i.confidenceScore ?? 0), 0) / scored.length
      : null;
    return {
      total: invoices.length,
      approved: approved.length,
      needsReview: needsReview.length,
      totalValue,
      avgConfidence,
      reviewValue: needsReview.reduce((sum, i) => sum + i.totalAmount, 0),
    };
  }, [invoices]);

  const byWeek = useMemo(() => {
    const buckets = [0, 0, 0, 0, 0];
    for (const invoice of invoices) buckets[weekBucket(invoice.uploadedAt)] += 1;
    const max = Math.max(1, ...buckets);
    return buckets.map((count) => ({ count, pct: Math.round((count / max) * 100) }));
  }, [invoices]);

  const byStatus = useMemo(() => {
    const counts = new Map<string, number>();
    let max = 1;
    for (const invoice of invoices) {
      const next = (counts.get(invoice.status) ?? 0) + 1;
      counts.set(invoice.status, next);
      max = Math.max(max, next);
    }
    return Array.from(counts.entries())
      .map(([status, count]) => ({
        status,
        count,
        pct: Math.round((count / max) * 100),
        meta: getInvoiceStatusMeta(status as Invoice["status"]),
      }))
      .sort((a, b) => b.count - a.count);
  }, [invoices]);

  const byVendor = useMemo(() => {
    const totals = new Map<string, number>();
    for (const invoice of invoices) {
      totals.set(invoice.vendor, (totals.get(invoice.vendor) ?? 0) + invoice.totalAmount);
    }
    const list = Array.from(totals.entries())
      .map(([vendor, total]) => ({ vendor, total }))
      .sort((a, b) => b.total - a.total);
    const max = list[0]?.total ?? 1;
    return list.slice(0, 5).map((entry) => ({
      ...entry,
      pct: Math.round((entry.total / max) * 100),
    }));
  }, [invoices]);

  const { weekLabels, weekCaption } = useMemo(() => {
    const monthCounts = new Map<string, number>();
    for (const invoice of invoices) {
      const date = new Date(invoice.uploadedAt);
      if (Number.isNaN(date.getTime())) continue;
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
    }
    let bestKey: string | null = null;
    let bestCount = 0;
    for (const [key, count] of monthCounts) {
      if (count > bestCount) {
        bestKey = key;
        bestCount = count;
      }
    }
    if (!bestKey) {
      return {
        weekLabels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"],
        weekCaption: "Uploads by week of the month",
      };
    }
    const [year, month] = bestKey.split("-").map(Number);
    const mon = MONTHS_SHORT[month] ?? "";
    return {
      weekLabels: WEEK_PATTERNS.map((pattern) => pattern.replace("{mon}", mon)),
      weekCaption: `Uploads in ${mon} ${year}`,
    };
  }, [invoices]);

  const exportCsv = () => {
    setExporting(true);
    // Defer so the button reflects its busy state before the download fires.
    window.setTimeout(() => {
      const rows: string[][] = [
        ["Invoice No", "Vendor", "PO Number", "Invoice Date", "Uploaded", "Status", "Confidence", "Amount (MYR)"],
        ...invoices.map((invoice) => [
          invoice.invoiceNumber,
          invoice.vendor,
          invoice.poNumber ?? "—",
          formatDate(invoice.invoiceDate),
          formatDate(invoice.uploadedAt),
          getInvoiceStatusMeta(invoice.status).label,
          invoice.confidenceScore !== null ? `${invoice.confidenceScore.toFixed(1)}%` : "—",
          invoice.totalAmount.toFixed(2),
        ]),
      ];
      const blob = new Blob([buildCsv(rows)], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `invoice-sheriff-summary-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      auditService.addEvent({
        actor: CURRENT_USER.name,
        action: "Report exported",
        module: "Report",
        description: `Invoice summary CSV exported (${invoices.length} records).`,
        status: "info",
      });
      toast({
        variant: "success",
        title: "Report exported",
        description: `${invoices.length} invoices written to CSV.`,
      });
      setExporting(false);
    }, 250);
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Reports"
        subtitle="Verification performance, spend overview and status breakdown — computed live from demo data."
        actions={
          <>
            <ButtonLink href="/audit-log" variant="outline">
              <ListFilter aria-hidden className="h-4 w-4" />
              Audit Log
            </ButtonLink>
            <Button onClick={exportCsv} loading={exporting}>
              <Download aria-hidden className="h-4 w-4" />
              Export CSV
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50">
              <CircleDollarSign aria-hidden className="h-5 w-5 text-purple-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">
                {formatCurrency(stats.totalValue)}
              </span>
              <span className="text-xs text-gray-500">Invoice Value Tracked</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50">
              <FileText aria-hidden className="h-5 w-5 text-navy-700" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{stats.total}</span>
              <span className="text-xs text-gray-500">Invoices Tracked</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50">
              <BadgeCheck aria-hidden className="h-5 w-5 text-success-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{stats.approved}</span>
              <span className="text-xs text-gray-500">Auto-Approved</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-warning-50">
              <TriangleAlert aria-hidden className="h-5 w-5 text-warning-600" />
            </span>
            <div className="flex flex-col">
              <span className="data-num text-2xl font-bold text-navy-900">{stats.needsReview}</span>
              <span className="text-xs text-gray-500">Needs Review</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Invoices Processed by Week</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex h-48 items-end gap-3 border-b border-t border-gray-100 px-2 pt-4">
              {byWeek.map((bucket, index) => (
                <div key={weekLabels[index]} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="data-num text-xs font-semibold text-gray-600">{bucket.count}</span>
                  <div
                    className="w-full max-w-14 rounded-t-md bg-navy-800 transition-colors hover:bg-navy-700"
                    style={{ height: `${Math.max(bucket.pct, bucket.count > 0 ? 6 : 2)}%` }}
                  />
                  <span className="text-xs text-gray-400">{weekLabels[index]}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400">
              {weekCaption} — recalculated as invoices move through verification.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {byStatus.map(({ status, count, pct, meta }) => (
              <div key={status} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Badge tone={meta.tone} dot>
                    {meta.label}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {count} invoice{count === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${STATUS_BAR_TONES[meta.tone] ?? "bg-gray-400"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spend by Vendor</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {byVendor.map(({ vendor, total, pct }) => (
              <div key={vendor} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-4">
                  <span className="truncate text-sm font-medium text-navy-900">{vendor}</span>
                  <span className="shrink-0 text-sm font-semibold text-gray-600">
                    {formatCurrencyCompact(total)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-navy-700" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verification Quality</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50">
                <Scale aria-hidden className="h-5 w-5 text-navy-700" />
              </span>
              <div className="flex flex-col">
                <span className="data-num text-2xl font-bold text-navy-900">
                  {stats.avgConfidence !== null ? `${stats.avgConfidence.toFixed(1)}%` : "—"}
                </span>
                <span className="text-xs text-gray-500">Average AI Confidence</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Value awaiting review</span>
                <span className="data-num text-sm font-semibold text-navy-900">
                  {formatCurrencyCompact(stats.reviewValue)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Auto-approval rate</span>
                <span className="data-num text-sm font-semibold text-navy-900">
                  {stats.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}%` : "—"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}