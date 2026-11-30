import { CheckCircle2, TriangleAlert } from "lucide-react";
import type { LineItem } from "@/types/invoice";
import { formatCurrency, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/table";

const MATCH_META: Record<LineItem["matchStatus"], { label: string; tone: "success" | "warning" | "danger" | "info" }> = {
  matched: { label: "Matched", tone: "success" },
  price_mismatch: { label: "Price Mismatch", tone: "danger" },
  quantity_mismatch: { label: "Quantity Mismatch", tone: "danger" },
  not_in_po: { label: "Not in PO", tone: "warning" },
  not_in_invoice: { label: "Not in Invoice", tone: "warning" },
};

/**
 * PO vs Invoice line-item comparison — the core verification surface.
 * Mismatched rows are highlighted with expected/actual/difference context.
 */
export function LineItemComparison({
  lineItems,
  currency = "MYR",
  className,
}: {
  lineItems: LineItem[];
  currency?: string;
  className?: string;
}) {
  const poTotal = lineItems.reduce((sum, li) => sum + li.poAmount, 0);
  const invoiceTotal = lineItems.reduce((sum, li) => sum + li.invoiceAmount, 0);
  const difference = invoiceTotal - poTotal;
  const hasMismatch = lineItems.some((li) => li.matchStatus !== "matched");

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <Table>
        <THead>
          <Tr>
            <Th>Item</Th>
            <Th className="text-right">PO Qty</Th>
            <Th className="text-right">Invoice Qty</Th>
            <Th className="text-right">PO Unit Price</Th>
            <Th className="text-right">Invoice Unit Price</Th>
            <Th className="text-right">PO Amount</Th>
            <Th className="text-right">Invoice Amount</Th>
            <Th>Result</Th>
          </Tr>
        </THead>
        <TBody>
          {lineItems.map((li) => {
            const mismatched = li.matchStatus !== "matched";
            const meta = MATCH_META[li.matchStatus];
            return (
              <Tr key={li.id} className={cn(mismatched && "bg-danger-50/50")}>
                <Td className="max-w-[240px]">
                  <div className="flex flex-col">
                    <span className="whitespace-normal text-sm font-medium text-navy-900">
                      {li.description}
                    </span>
                    <span className="text-xs text-gray-400">{li.itemCode}</span>
                  </div>
                </Td>
                <Td className="tabular-nums text-right">{li.poQuantity}</Td>
                <Td className="tabular-nums text-right">{li.invoiceQuantity}</Td>
                <Td className="tabular-nums text-right">
                  {li.poUnitPrice > 0 ? formatCurrency(li.poUnitPrice, currency) : "—"}
                </Td>
                <Td className={cn("tabular-nums text-right", mismatched && "font-medium text-danger-700")}>
                  {formatCurrency(li.invoiceUnitPrice, currency)}
                </Td>
                <Td className="tabular-nums text-right">
                  {li.poAmount > 0 ? formatCurrency(li.poAmount, currency) : "—"}
                </Td>
                <Td className={cn("tabular-nums text-right", mismatched && "font-semibold text-danger-700")}>
                  {formatCurrency(li.invoiceAmount, currency)}
                </Td>
                <Td>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-medium",
                      mismatched ? "text-danger-700" : "text-success-700"
                    )}
                  >
                    {mismatched ? (
                      <TriangleAlert aria-hidden className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
                    )}
                    {meta.label}
                  </span>
                  {li.discrepancy ? (
                    <p className="mt-0.5 text-xs text-danger-600">{li.discrepancy}</p>
                  ) : null}
                </Td>
              </Tr>
            );
          })}
        </TBody>
      </Table>

      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4",
          hasMismatch
            ? "border-warning-200 bg-warning-50"
            : "border-success-200 bg-success-50"
        )}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <span className="text-sm text-gray-600">
            PO Total:{" "}
            <span className="font-semibold tabular-nums text-navy-900">
              {formatCurrency(poTotal, currency)}
            </span>
          </span>
          <span className="text-sm text-gray-600">
            Invoice Total:{" "}
            <span className="font-semibold tabular-nums text-navy-900">
              {formatCurrency(invoiceTotal, currency)}
            </span>
          </span>
          <span className="text-sm text-gray-600">
            Difference:{" "}
            <span
              className={cn(
                "font-semibold tabular-nums",
                difference > 0 ? "text-danger-700" : "text-success-700"
              )}
            >
              {formatCurrency(difference, currency)}
            </span>
          </span>
        </div>
        <Badge tone={hasMismatch ? "danger" : "success"} dot>
          {hasMismatch ? `${lineItems.filter((li) => li.matchStatus !== "matched").length} item(s) flagged` : "All items matched"}
        </Badge>
      </div>
      {hasMismatch ? (
        <p className="text-xs text-gray-500">
          {poTotal > 0
            ? `Difference %: ${formatNumber((difference / poTotal) * 100)}% above purchase order total.`
            : "No matching purchase order — the full invoice amount requires manual review."}
        </p>
      ) : null}
    </div>
  );
}