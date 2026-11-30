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
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800">
        <BadgeCheck aria-hidden className="h-5 w-5 text-white" />
      </span>
      {!collapsed ? (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-bold tracking-tight text-navy-900">
            {APP_NAME}
          </span>
          <span className="truncate text-xs font-medium text-gray-500">{APP_TAGLINE}</span>
        </span>
      ) : null}
    </Link>
  );
}