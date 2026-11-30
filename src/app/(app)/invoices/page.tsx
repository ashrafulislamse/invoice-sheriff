"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FileText, SearchX, Upload } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Tabs } from "@/components/ui/tabs";
import { useInvoices } from "@/hooks/use-store";
import { InvoiceTable } from "./invoice-table";
import type { InvoiceStatus } from "@/types/invoice";

interface TabFilter {
  value: string;
  label: string;
  match: (status: InvoiceStatus) => boolean;
}

const TAB_FILTERS: TabFilter[] = [
  { value: "all", label: "All", match: () => true },
  { value: "processing", label: "Processing", match: (s) => s === "processing" },
  {
    value: "review",
    label: "Needs Review",
    match: (s) => s === "mismatch" || s === "missing_po" || s === "pending_approval",
  },
  { value: "approved", label: "Approved", match: (s) => s === "completed" || s === "approved" },
  {
    value: "errors",
    label: "Errors",
    match: (s) => s === "processing_error" || s === "upload_error",
  },
];

export default function InvoicesPage() {
  const router = useRouter();
  const invoices = useInvoices();
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");

  const activeFilter = TAB_FILTERS.find((t) => t.value === tab) ?? TAB_FILTERS[0];

  const counts = useMemo(() => {
    const count = (match: (s: InvoiceStatus) => boolean) => invoices.filter((i) => match(i.status)).length;
    return TAB_FILTERS.map((filter) => ({ value: filter.value, count: count(filter.match) }));
  }, [invoices]);

  const rows = useMemo(() => {
    let list = invoices.filter((invoice) => activeFilter.match(invoice.status));
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (invoice) =>
          invoice.invoiceNumber.toLowerCase().includes(q) ||
          invoice.vendor.toLowerCase().includes(q) ||
          (invoice.poNumber ?? "").toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt));
  }, [invoices, activeFilter, search]);

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Invoices"
        subtitle="Every invoice uploaded to Invoice Sheriff, with its live verification status."
        actions={
          <ButtonLink href="/upload">
            <Upload aria-hidden className="h-4 w-4" />
            Upload Invoice
          </ButtonLink>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          tabs={TAB_FILTERS.map((filter) => {
            const count = counts.find((c) => c.value === filter.value)?.count ?? 0;
            return { value: filter.value, label: filter.label, count };
          })}
          value={tab}
          onChange={setTab}
          className="flex-1 sm:flex-none"
        />
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search invoice, vendor or PO…"
          wrapperClassName="w-full sm:w-72"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <EmptyState
              icon={search ? SearchX : FileText}
              title={search ? "No matching invoices" : "No invoices in this view"}
              description={
                search
                  ? `Nothing matches “${search}” under the ${activeFilter.label.toLowerCase()} tab. Try changing your search or switch tabs.`
                  : `There are no invoices with the “${activeFilter.label}” status right now.`
              }
              primaryAction={
                search
                  ? { label: "Clear search", onClick: () => setSearch("") }
                  : { label: "Upload an invoice", onClick: () => router.push("/upload") }
              }
            />
          ) : (
            <InvoiceTable rows={rows} />
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-gray-400">
        Confidence reflects the AI match strength; anything below 85% is routed for review.
      </p>
    </div>
  );
}