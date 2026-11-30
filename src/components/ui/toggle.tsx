"use client";

import { cn } from "@/lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  return (
    <label
      className={cn(
        "flex items-start gap-3",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === "string" ? label : "Toggle"}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full border-2",
          "focus:outline-none focus:ring-2 focus:ring-brass-500/30",
          checked ? "border-navy-800 bg-navy-800" : "border-gray-300 bg-gray-200"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-white shadow-sm",
            checked ? "translate-x-[1.15rem]" : "translate-x-[0.1rem]"
          )}
        />
      </button>
      <span className="flex flex-col">
        {label ? <span className="text-sm text-gray-700">{label}</span> : null}
        {description ? <span className="text-xs text-gray-500">{description}</span> : null}
      </span>
    </label>
  );
}