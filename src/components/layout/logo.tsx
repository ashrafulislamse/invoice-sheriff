"use client";

import { BadgeCheck } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/**
 * Sheriff-star mark: a navy badge holding a brass five-point star. Inline SVG
 * (no icon-font dependency) so it can be exported as favicon/logo assets and
 * reused at any size.
 */
export function SheriffMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 ring-1 ring-brass-400/40",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className="h-5 w-5"
      >
        {/* 5-point star, brass fill with a slightly darker stroke for depth */}
        <path
          d="M12 2.6l2.65 5.9 6.35.72-4.73 4.32 1.29 6.26L12 16.62l-5.56 3.18 1.29-6.26-4.73-4.32 6.35-.72L12 2.6z"
          fill="var(--color-brass-300)"
          stroke="var(--color-brass-500)"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <span
      className={cn("flex items-center gap-2.5", collapsed && "justify-center", className)}
      role="img"
      aria-label={`${APP_NAME} — ${APP_TAGLINE}`}
    >
      <SheriffMark className="h-9 w-9" />
      {!collapsed ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="display-font truncate text-sm font-bold tracking-tight text-white">
            {APP_NAME}
          </span>
          <span className="truncate text-[11px] font-medium text-white/55">
            {APP_TAGLINE}
          </span>
        </span>
      ) : null}
    </span>
  );
}
