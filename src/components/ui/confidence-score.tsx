import { getConfidenceLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ConfidenceScoreProps {
  score: number | null;
  size?: "sm" | "md";
  className?: string;
}

/** System confidence indicator — not presented as authoritative probability. */
export function ConfidenceScore({ score, size = "md", className }: ConfidenceScoreProps) {
  const { label, variant } = getConfidenceLabel(score);
  const value = score ?? 0;

  const barTone =
    variant === "success" ? "bg-success-500" : variant === "warning" ? "bg-warning-500" : "bg-danger-500";
  const textTone =
    variant === "success"
      ? "text-success-700"
      : variant === "warning"
        ? "text-warning-700"
        : variant === "danger"
          ? "text-danger-700"
          : "text-gray-500";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        {score !== null ? (
          <span className={cn("font-semibold tabular-nums", size === "sm" ? "text-lg" : "text-2xl", textTone)}>
            {score.toFixed(1)}%
          </span>
        ) : (
          <span className="text-sm font-medium text-gray-400">Unavailable</span>
        )}
        {score !== null ? (
          <span className={cn("text-xs font-medium", textTone)}>{label}</span>
        ) : null}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn("h-full rounded-full", barTone)}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      {score === null ? (
        <p className="text-xs text-gray-400">AI verification unavailable for this invoice.</p>
      ) : null}
    </div>
  );
}