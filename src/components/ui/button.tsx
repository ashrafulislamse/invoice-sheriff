"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "success"
  | "danger"
  | "warning";

export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

export const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-navy-800 text-white shadow-sm hover:bg-navy-700 active:bg-navy-900 disabled:bg-navy-100 disabled:text-navy-400 disabled:shadow-none",
  secondary:
    "bg-navy-800 text-white hover:bg-navy-900 active:bg-navy-950 disabled:bg-navy-100 disabled:text-navy-400",
  outline:
    "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50 active:bg-gray-100 disabled:border-gray-200 disabled:text-gray-500",
  ghost:
    "text-gray-600 hover:bg-gray-100 hover:text-navy-900 active:bg-gray-200 disabled:text-gray-500",
  success:
    "bg-success-600 text-white shadow-sm hover:bg-success-700 active:bg-success-600 disabled:bg-success-100 disabled:text-success-400 disabled:shadow-none",
  danger:
    "bg-danger-600 text-white shadow-sm hover:bg-danger-700 active:bg-danger-600 disabled:bg-danger-100 disabled:text-danger-400 disabled:shadow-none",
  warning:
    "bg-warning-500 text-white shadow-sm hover:bg-warning-600 disabled:bg-warning-100 disabled:text-warning-600 disabled:shadow-none",
};

export const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3 text-xs",
  md: "h-11 gap-2 px-4 text-sm",
  lg: "h-12 gap-2 px-5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg font-semibold",
        "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out",
        "active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        icon ?? null
      )}
      {children}
    </button>
  );
}
