"use client";

import { CheckCircle2, Circle, CircleDot, XCircle } from "lucide-react";
import type { ProcessingStep, StepStatus } from "@/types/invoice";
import { cn } from "@/lib/utils";

interface TimelineProps {
  steps: ProcessingStep[];
  className?: string;
}

const STATUS_ICON: Record<StepStatus, React.ReactNode> = {
  pending: <Circle aria-hidden className="h-5 w-5 text-gray-300" />,
  active: <CircleDot aria-hidden className="h-5 w-5 animate-pulse text-navy-800" />,
  completed: <CheckCircle2 aria-hidden className="h-5 w-5 text-success-600" />,
  failed: <XCircle aria-hidden className="h-5 w-5 text-danger-600" />,
};

/** Vertical step list — uses the workflow language (RECEIVE → EXTRACT → …). */
export function Timeline({ steps, className }: TimelineProps) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[9.5px] top-6 h-[calc(100%-1rem)] w-0.5 rounded",
                  step.status === "completed" ? "bg-success-200" : "bg-gray-100"
                )}
              />
            ) : null}
            <span className="relative z-10 mt-0.5 shrink-0">
              {STATUS_ICON[step.status]}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  step.status === "active"
                    ? "text-navy-900"
                    : step.status === "failed"
                      ? "text-danger-700"
                      : step.status === "completed"
                        ? "text-navy-900"
                        : "text-gray-400"
                )}
              >
                {step.label}
              </p>
              {step.detail ? (
                <p className={cn("text-xs", step.status === "failed" ? "text-danger-600" : "text-gray-500")}>
                  {step.detail}
                </p>
              ) : null}
              {step.status === "active" ? (
                <p aria-live="polite" className="text-xs font-medium text-navy-800">
                  In progress…
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export interface TimelineEntry {
  id: string;
  label: string;
  time?: string;
  status?: StepStatus;
  description?: string;
}

/** Generic event timeline — audit trail / recent activity. */
export function EventTimeline({ entries, className }: { entries: TimelineEntry[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {entries.map((entry, index) => {
        const isLast = index === entries.length - 1;
        const status: StepStatus = entry.status ?? "completed";
        return (
          <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast ? (
              <span aria-hidden className="absolute left-[9.5px] top-6 h-[calc(100%-0.75rem)] w-0.5 rounded bg-gray-100" />
            ) : null}
            <span className="relative z-10 mt-0.5 shrink-0">{STATUS_ICON[status]}</span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-medium text-navy-900">{entry.label}</p>
              {entry.description ? (
                <p className="text-xs text-gray-500">{entry.description}</p>
              ) : null}
              {entry.time ? <p className="text-xs text-gray-400">{entry.time}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}