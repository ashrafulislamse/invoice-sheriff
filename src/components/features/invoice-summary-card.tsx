import type { Invoice } from "@/types/invoice";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Compact invoice overview — right-panel summary used on invoice screens. */
export function InvoiceSummaryCard({ invoice, className }: { invoice: Invoice; className?: string }) {
  const rows: { label: string; value: string }[] = [
    { label: "Invoice Number", value: invoice.invoiceNumber },
    {
      label: "Invoice Date",
      value: invoice.invoiceDate === "—" ? "—" : formatDate(invoice.invoiceDate),
    },
    { label: "Vendor", value: invoice.vendor },
    { label: "PO Number", value: invoice.poNumber ?? "Not found" },
    {
      label: "Due Date",
      value: invoice.dueDate === "—" ? "—" : formatDate(invoice.dueDate),
    },
    { label: "Currency", value: invoice.currency },
    { label: "Total Amount", value: formatCurrency(invoice.totalAmount, invoice.currency) },
  ];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Invoice Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-4">
              <dt className="text-xs text-gray-500">{row.label}</dt>
              <dd
                className={
                  row.label === "Total Amount"
                    ? "text-sm font-semibold tabular-nums text-navy-900"
                    : "text-right text-sm tabular-nums text-gray-700"
                }
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}