"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.ComponentPropsWithoutRef<"input"> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: React.ReactNode;
  /** Absolutely-positioned control inside the field's right edge (e.g. the
   * password show/hide toggle) — stays vertically centered without magic
   * offsets, even when a label is present. */
  trailing?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, icon, trailing, className, id, ...props },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      ) : null}
      <div className="relative">
        {icon ? (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            {icon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "h-11 w-full rounded-lg border bg-white px-3 text-base text-navy-900 shadow-xs transition-[border-color,box-shadow] duration-150",
            "placeholder:text-gray-400 hover:border-gray-400",
            "focus:border-navy-700 focus:outline-none focus:shadow-[var(--shadow-focus-ring)]",
            "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 disabled:hover:border-gray-300",
            icon && "pl-9",
            trailing && "pr-12",
            error
              ? "border-danger-500 hover:border-danger-500 focus:border-danger-600 focus:shadow-[var(--shadow-focus-ring-danger)]"
              : "border-gray-300",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          {...props}
        />
        {trailing ? (
          <span className="absolute inset-y-0 right-2 flex items-center">{trailing}</span>
        ) : null}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-xs font-medium text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-gray-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
