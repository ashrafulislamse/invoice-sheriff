import type { Discrepancy, DiscrepancySeverity } from "@/types/invoice";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Table, TBody, Td, THead, Th, Tr } from "@/components/ui/table";

const SEVERITY_TONE: Record<DiscrepancySeverity, "success" | "warning" | "danger" | "info"> = {
  low: "info",
  medium: "warning",
  high: "danger",
  critical: "danger",
};

const SEVERITY_LABEL: Record<DiscrepancySeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

/** Discrepancy summary table — what, expected, actual, difference, severity. */
export function DiscrepancyTable({
  discrepancies,
  className,
}: {
  discrepancies: Discrepancy[];
  className?: string;
}) {
  if (discrepancies.length === 0) {
    return (
      <p className="rounded-lg border border-success-200 bg-success-50 px-4 py-8 text-center text-sm font-medium text-success-700">
        No discrepancies detected.
      </p>
    );
  }

  return (
    <Table className={className}>
      <THead>
        <Tr>
          <Th>Discrepancy</Th>
          <Th>Expected</Th>
          <Th>Actual</Th>
          <Th>Difference</Th>
          <Th>Severity</Th>
        </Tr>
      </THead>
      <TBody>
        {discrepancies.map((d, index) => (
          <Tr key={`${d.type}-${index}`} className="bg-white">
            <Td className="max-w-[260px]">
              <p className="whitespace-normal text-sm font-medium text-navy-900">{d.description}</p>
            </Td>
            <Td className="tabular-nums">{d.expectedValue}</Td>
            <Td className={cn("font-medium tabular-nums text-danger-700")}>{d.actualValue}</Td>
            <Td className="font-semibold tabular-nums text-danger-700">{d.difference}</Td>
            <Td>
              <Badge tone={SEVERITY_TONE[d.severity]}>{SEVERITY_LABEL[d.severity]}</Badge>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}