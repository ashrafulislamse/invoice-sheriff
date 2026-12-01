"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<React.ComponentPropsWithoutRef<"input">, "type"> {
  label?: React.ReactNode;
  description?: string;
}

export function Checkbox({ label, description, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const checkboxId = id ?? autoId;
  return (
    <label
      htmlFor={checkboxId}
      className="group flex min-h-[44px] cursor-pointer items-center gap-2.5 py-2"
    >
      <span className="relative inline-flex">
        <input
          type="checkbox"
          id={checkboxId}
          className={cn(
            "peer h-4 w-4 appearance-none rounded border border-gray-300 bg-white transition-[border-color,background-color,box-shadow] duration-150",
            "group-hover:border-gray-400",
            "checked:border-navy-800 checked:bg-navy-800 checked:group-hover:border-navy-700",
            "focus:outline-none focus:shadow-[var(--shadow-focus-ring)]",
            "disabled:cursor-not-allowed disabled:opacity-60",
            className
          )}
          {...props}
        />
        <Check
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 h-4 w-4 scale-0 stroke-3 text-white transition-transform duration-150 peer-checked:scale-100"
        />
      </span>
      <span className="flex flex-col">
        {label ? <span className="text-sm text-gray-700">{label}</span> : null}
        {description ? <span className="text-xs text-gray-500">{description}</span> : null}
      </span>
    </label>
  );
}
