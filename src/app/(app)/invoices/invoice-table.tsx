"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { TablePagination } from "@/components/ui/table-pagination";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, getConfidenceLabel, timeAgo } from "@/lib/format";
import type { Invoice, InvoiceStatus } from "@/types/invoice";

/** Muted second line in the Invoice column — one-word state hint. */
const INVOICE_STATE_HINT: Record<InvoiceStatus, string> = {
  processing: "Processing",
  matched: "Verified",
  mismatch: "Review",
  missing_po: "Review",
  pending_approval: "Review",
  approved: "Verified",
  rejected: "Rejected",
  processing_error: "Failed",
  upload_error: "Failed",
  completed: "Verified",
};

/** Quiet status — semantic 6px dot + plain 12.5px label, no pill. */
const STATUS_DOT: Record<InvoiceStatus, string> = {
  processing: "bg-gray-400 animate-pulse",
  matched: "bg-success-500",
  mismatch: "bg-warning-500",
  missing_po: "bg-warning-500",
  pending_approval: "bg-warning-500",
  approved: "bg-success-500",
  rejected: "bg-danger-500",
  processing_error: "bg-danger-500",
  upload_error: "bg-danger-500",
  completed: "bg-success-500",
};

const SHORT_STATUS: Record<InvoiceStatus, string> = {
  processing: "Processing",
  matched: "Verified",
  mismatch: "Mismatch",
  missing_po: "Missing PO",
  pending_approval: "Pending approval",
  approved: "Approved",
  rejected: "Rejected",
  processing_error: "Processing error",
  upload_error: "Upload error",
  completed: "Completed",
};

function StatusCell({ status }: { status: InvoiceStatus }) {
  return (
    <span className="flex items-center gap-2 text-[12.5px] text-gray-700">
      <span aria-hidden className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[status])} />
      {SHORT_STATUS[status]}
    </span>
  );
}

function StateHint({ status }: { status: InvoiceStatus }) {
  return <span className="text-xs text-gray-400">{INVOICE_STATE_HINT[status]}</span>;
}

function DateCell({ invoice }: { invoice: Invoice }) {
  if (invoice.invoiceDate === "—") return <span className="text-gray-300">—</span>;
  return (
    <span className="flex flex-col leading-tight tabular-nums">
      <span className="text-gray-600">{formatDate(invoice.invoiceDate)}</span>
      <span className="text-xs text-gray-400">{timeAgo(invoice.invoiceDate)}</span>
    </span>
  );
}

/** Compact confidence meter — percentage + label + tinted bar. Reuses the
 * shared threshold logic from getConfidenceLabel; color is never the only
 * signal (the numeric score and label are always rendered as text). */
function ConfidenceCell({ invoice }: { invoice: Invoice }) {
  const score = invoice.confidenceScore;
  if (score === null) {
    return (
      <span className="flex flex-col leading-tight">
        <span className="text-gray-300">—</span>
        <span className="text-xs text-gray-400">Unavailable</span>
      </span>
    );
  }
  const { label, variant } = getConfidenceLabel(score);
  const barTone =
    variant === "success" ? "bg-success-500" : variant === "warning" ? "bg-warning-500" : "bg-danger-500";
  return (
    <div className="flex w-full flex-col gap-1">
      <p className="flex items-baseline justify-between gap-2 leading-none">
        <span className="text-sm font-semibold tabular-nums text-navy-900">{score.toFixed(1)}%</span>
        <span className="text-xs text-gray-400">{label.replace(" Confidence", "")}</span>
      </p>
      <div className="h-1 w-full overflow-hidden rounded-full bg-gray-100">
        <div className={cn("h-full rounded-full", barTone)} style={{ width: `${Math.min(100, score)}%` }} />
      </div>
    </div>
  );
}

interface InvoiceTableProps {
  /** Filtered + sorted invoices, newest first. */
  rows: Invoice[];
}

export function InvoiceTable({ rows }: InvoiceTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Any change to the filtered result set (tab, search, new uploads) returns to page 1.
  // Adjusting state during render is the React-recommended pattern for this.
  const [prevRows, setPrevRows] = useState(rows);
  if (prevRows !== rows) {
    setPrevRows(rows);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, rows.length);
  const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <>
      {/* Desktop / tablet — full invoice table */}
      <div className="hidden md:block">
        <Table>
          <THead>
            <Tr>
              <Th scope="col" className="w-[18%] px-5">Invoice</Th>
              <Th scope="col" className="w-[25%] px-5">Vendor</Th>
              <Th scope="col" className="w-[13%] px-5">Date</Th>
              <Th scope="col" className="w-[14%] px-5 text-right">Amount</Th>
              <Th scope="col" className="w-[16%] px-5">Status</Th>
              <Th scope="col" className="w-[10%] px-5">Confidence</Th>
              <Th scope="col" className="w-[4%] px-5 text-right">Details</Th>
            </Tr>
          </THead>
          <TBody>
            {pageRows.map((invoice) => {
              return (
                <Tr key={invoice.id} className="hover:bg-gray-50">
                  <Td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-100 bg-gray-50 text-gray-500"
                      >
                        <FileText className="h-4 w-4" />
                      </span>
                      <span className="flex min-w-0 flex-col leading-tight">
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="doc-id truncate font-semibold text-navy-800 hover:text-navy-900 hover:underline"
                        >
                          {invoice.invoiceNumber}
                        </Link>
                        <StateHint status={invoice.status} />
                      </span>
                    </div>
                  </Td>
                  <Td className="max-w-[280px] px-5 py-4">
                    {invoice.vendor === "—" ? (
                      <span className="text-gray-300">—</span>
                    ) : (
                      <span className="block truncate text-gray-600" title={invoice.vendor}>
                        {invoice.vendor}
                      </span>
                    )}
                  </Td>
                  <Td className="px-5 py-4">
                    <DateCell invoice={invoice} />
                  </Td>
                  <Td className="px-5 py-4 text-right">
                    {invoice.totalAmount > 0 ? (
                      <span className="data-num font-semibold text-navy-900">
                        {formatCurrency(invoice.totalAmount, invoice.currency)}
                      </span>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </Td>
                  <Td className="px-5 py-4">
                    <StatusCell status={invoice.status} />
                  </Td>
                  <Td className="px-5 py-4">
                    <ConfidenceCell invoice={invoice} />
                  </Td>
                  <Td className="px-5 py-4 text-right">
                    <Link
                      href={`/invoices/${invoice.id}`}
                      aria-label={`View invoice ${invoice.invoiceNumber}`}
                      title="View invoice"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                      <ChevronRight aria-hidden className="h-4 w-4" />
                    </Link>
                  </Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      </div>

      {/* Mobile — compact stacked record instead of a squeezed 7-column table */}
      <div className="flex flex-col md:hidden">
        {pageRows.map((invoice) => {
          return (
            <div
              key={invoice.id}
              className="flex flex-col gap-3 border-b border-gray-100 p-4 last:border-b-0 hover:bg-gray-50"
            >
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={`/invoices/${invoice.id}`}
                  className="doc-id font-semibold text-navy-800 hover:text-navy-900 hover:underline"
                >
                  {invoice.invoiceNumber}
                </Link>
                <StatusCell status={invoice.status} />
              </div>
              <p className="text-sm text-gray-600">{invoice.vendor}</p>
              <p className="flex items-center gap-2 text-sm">
                {invoice.totalAmount > 0 ? (
                  <span className="data-num font-semibold text-navy-900">
                    {formatCurrency(invoice.totalAmount, invoice.currency)}
                  </span>
                ) : (
                  <span className="text-gray-300">—</span>
                )}
                {invoice.invoiceDate !== "—" ? (
                  <span className="tabular-nums text-gray-400">· {formatDate(invoice.invoiceDate)}</span>
                ) : null}
              </p>
              <p className="text-xs text-gray-400">
                {invoice.confidenceScore !== null
                  ? `${invoice.confidenceScore.toFixed(1)}% · ${getConfidenceLabel(invoice.confidenceScore).label.replace(" Confidence", "")} confidence`
                  : "Confidence unavailable"}
              </p>
              <div className="flex justify-end">
                <Link
                  href={`/invoices/${invoice.id}`}
                  aria-label={`View invoice ${invoice.invoiceNumber}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-navy-800 hover:text-navy-900 hover:underline"
                >
                  View Invoice
                  <ChevronRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination footer */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        start={start}
        end={end}
        total={rows.length}
        itemLabel="invoices"
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </>
  );
}
