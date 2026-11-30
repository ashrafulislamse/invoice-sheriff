"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/table";
import { useInvoices } from "@/hooks/use-store";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { APPROVAL_STATUS_META } from "@/lib/status";
import type { Invoice } from "@/types/invoice";

const PRIORITY_BADGE: Record<Invoice["approval"]["priority"], { label: string; tone: "neutral" | "warning" | "danger" }> = {
  low: { label: "Low", tone: "neutral" },
  medium: { label: "Medium", tone: "warning" },
  high: { label: "High", tone: "danger" },
};

function issueLabel(invoice: Invoice): string {
  if (invoice.status === "missing_po") return "Missing PO";
  const hasPrice = invoice.discrepancies.some((d) => d.type === "price");
  const hasQuantity = invoice.discrepancies.some((d) => d.type === "quantity");
  if (hasPrice && hasQuantity) return "Price & quantity";
  if (hasPrice) return "Price mismatch";
  if (hasQuantity) return "Quantity mismatch";
  return "Manual review";
}

export default function ApprovalsPage() {
  const invoices = useInvoices();
  const [tab, setTab] = useState<string>("pending");

  const pending = useMemo(
    () => invoices.filter((inv) => inv.approval.status === "pending" || inv.approval.status === "changes_requested"),
    [invoices]
  );
  const reviewed = useMemo(
    () => invoices.filter((inv) => inv.approval.status === "approved" || inv.approval.status === "rejected"),
    [invoices]
  );

  const rows = tab === "pending" ? pending : reviewed;

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Approvals"
        subtitle="Invoices that the AI flagged for review — approve, request changes, or reject them here."
      />

      <Tabs
        tabs={[
          { value: "pending", label: "Pending Review", count: pending.length },
          { value: "reviewed", label: "Reviewed", count: reviewed.length },
        ]}
        value={tab}
        onChange={setTab}
        className="w-fit"
      />

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <EmptyState
              icon={tab === "pending" ? CheckCircle2 : FileText}
              title={tab === "pending" ? "You're all caught up" : "Nothing reviewed yet"}
              description={
                tab === "pending"
                  ? "There are no invoices waiting for your decision. New discrepancies will appear here automatically."
                  : "Decisions you make — approvals and rejections — will be listed here for reference."
              }
            />
          ) : (
            <Table>
              <THead>
                <Tr>
                  <Th>Invoice</Th>
                  <Th>Vendor</Th>
                  <Th>{tab === "pending" ? "Issue" : "Status"}</Th>
                  <Th>Priority</Th>
                  <Th className="text-right">Amount</Th>
                  <Th>Requested</Th>
                  <Th className="text-right">Action</Th>
                </Tr>
              </THead>
              <TBody>
                {rows.map((invoice) => {
                  const approvalMeta = APPROVAL_STATUS_META[invoice.approval.status];
                  return (
                    <Tr key={invoice.id} className="hover:bg-gray-50">
                      <Td>
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="doc-id font-semibold text-navy-800 hover:text-navy-900"
                        >
                          {invoice.invoiceNumber}
                        </Link>
                      </Td>
                      <Td className="max-w-[220px] truncate text-gray-600">{invoice.vendor}</Td>
                      <Td>
                        {tab === "pending" ? (
                          <span className="text-sm text-gray-700">{issueLabel(invoice)}</span>
                        ) : (
                          <Badge tone={approvalMeta.tone} dot>
                            {approvalMeta.label}
                          </Badge>
                        )}
                      </Td>
                      <Td>
                        <Badge tone={PRIORITY_BADGE[invoice.approval.priority].tone}>
                          {PRIORITY_BADGE[invoice.approval.priority].label}
                        </Badge>
                      </Td>
                      <Td className="text-right font-medium tabular-nums text-navy-900">
                        {formatCurrency(invoice.totalAmount, invoice.currency)}
                      </Td>
                      <Td className="text-gray-600">
                        {invoice.approval.requestedAt
                          ? formatDateTime(invoice.approval.requestedAt)
                          : invoice.approval.decidedAt
                            ? formatDateTime(invoice.approval.decidedAt)
                            : "—"}
                      </Td>
                      <Td className="text-right">
                        <ButtonLink
                          size="sm"
                          variant={tab === "pending" ? "primary" : "outline"}
                          href={`/invoices/${invoice.id}/approval`}
                        >
                          {tab === "pending" ? "Review" : "View Decision"}
                        </ButtonLink>
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}