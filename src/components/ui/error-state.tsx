import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface ErrorStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actions?: { label: string; onClick: () => void; variant?: "primary" | "outline" | "danger" }[];
  className?: string;
}

export function ErrorState({
  icon: Icon,
  title,
  description,
  actions = [],
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center",
        className
      )}
      role="alert"
    >
      {Icon ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-50">
          <Icon aria-hidden className="h-7 w-7 text-danger-600" />
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-navy-900">{title}</h3>
      <p className="max-w-sm text-sm text-gray-500">{description}</p>
      {actions.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.variant ?? "primary"}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}