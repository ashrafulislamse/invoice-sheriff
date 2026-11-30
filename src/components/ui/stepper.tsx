import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperStep {
  id: string;
  label: string;
  status: "completed" | "active" | "pending" | "failed";
}

interface StepperProps {
  steps: StepperStep[];
  className?: string;
}

/** Horizontal invoice lifecycle stepper — Uploaded → … → Approval. */
export function Stepper({ steps, className }: StepperProps) {
  return (
    <ol className={cn("flex w-full items-center", className)}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.id} className={cn("flex items-center", !isLast && "flex-1")}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold",
                  step.status === "completed" && "border-success-500 bg-success-500 text-white",
                  step.status === "active" && "border-navy-800 bg-navy-800 text-white ring-2 ring-brass-500/20",
                  step.status === "failed" && "border-danger-500 bg-danger-500 text-white",
                  step.status === "pending" && "border-gray-300 bg-white text-gray-400"
                )}
              >
                {step.status === "completed" ? (
                  <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
                ) : step.status === "failed" ? (
                  <X aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-xs font-medium",
                  step.status === "active" && "text-navy-800",
                  step.status === "failed" && "text-danger-700",
                  step.status === "completed" && "text-gray-700",
                  step.status === "pending" && "text-gray-400"
                )}
              >
                {step.label}
              </span>
            </div>
            {!isLast ? (
              <span
                aria-hidden
                className={cn(
                  "mx-2 mb-5 h-0.5 flex-1 rounded",
                  step.status === "completed" ? "bg-success-500" : "bg-gray-200"
                )}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}