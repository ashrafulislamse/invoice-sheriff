import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Logo({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <Link
      href="/dashboard"
      aria-label={`${APP_NAME} home`}
      className={cn("flex items-center gap-2.5", collapsed && "justify-center", className)}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-navy-700 to-navy-900 ring-1 ring-brass-400/40">
        <BadgeCheck aria-hidden className="h-5 w-5 text-brass-300" />
      </span>
      {!collapsed ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="display-font truncate text-sm font-bold tracking-tight text-white">
            {APP_NAME}
          </span>
          <span className="truncate text-[11px] font-medium text-blue-200/50">
            {APP_TAGLINE}
          </span>
        </span>
      ) : null}
    </Link>
  );
}
