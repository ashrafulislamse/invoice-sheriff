import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0..100
  tone?: "navy" | "success" | "warning" | "danger";
  className?: string;
  label?: string;
}

const TONES = {
  navy: "bg-navy-800",
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger: "bg-danger-500",
};

export function ProgressBar({ value, tone = "navy", className, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-gray-500">{label}</span>
          <span className="font-medium text-navy-900">{Math.round(clamped)}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className={cn("h-full rounded-full", TONES[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}