"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useAuthSession, useNotifications } from "@/hooks/use-store";
import { breadcrumbsFor } from "@/lib/breadcrumbs";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { authService } from "@/services/authService";

interface HeaderProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
}

export function Header({ collapsed, onToggleSidebar, onOpenMobileSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const notifications = useNotifications();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const session = useAuthSession();
  const sessionUser = session.user;
  const displayName = sessionUser?.name?.trim() || "Demo User";
  const displayEmail = sessionUser?.email ?? "";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useClickOutside(menuRef, () => setMenuOpen(false));

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-gray-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileSidebar}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-navy-900 lg:hidden"
        aria-label="Open navigation menu"
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={onToggleSidebar}
        className="hidden h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-navy-900 lg:inline-flex"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <PanelLeftOpen aria-hidden="true" className="h-5 w-5" />
        ) : (
          <PanelLeftClose aria-hidden="true" className="h-5 w-5" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <Breadcrumbs items={breadcrumbsFor(pathname)} className="truncate" />
      </div>

      <Link
        href="/notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-navy-900"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
      >
        <Bell aria-hidden="true" className="h-5 w-5" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex h-2.5 min-w-2.5 items-center justify-center rounded-full bg-danger-500 ring-2 ring-white"
          >
            {unreadCount > 9 ? <span className="px-1 text-[8px] font-bold text-white">9+</span> : null}
          </span>
        ) : null}
      </Link>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-gray-100"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <Avatar initials={initials(displayName)} />
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-semibold leading-tight text-navy-900">
              {displayName}
            </span>
            {displayEmail ? (
              <span className="block text-xs leading-tight text-gray-500">{displayEmail}</span>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4 text-gray-400 transition-transform",
              menuOpen && "rotate-180"
            )}
          />
        </button>

        {menuOpen ? (
          <div
            role="menu"
            className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card"
          >
            <div className="border-b border-gray-100 px-4 py-3">
              <p className="text-sm font-semibold text-navy-900">{displayName}</p>
              {displayEmail ? (
                <p className="truncate text-xs text-gray-500">{displayEmail}</p>
              ) : null}
            </div>
            <div className="p-1.5">
              <Link
                href="/settings/profile"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-navy-900"
              >
                <UserRound aria-hidden="true" className="h-4 w-4 text-gray-400" />
                Profile &amp; Preferences
              </Link>
              <Link
                href="/audit-log"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-navy-900"
              >
                <CircleHelp aria-hidden="true" className="h-4 w-4 text-gray-400" />
                Help &amp; Support
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  authService.signOut();
                  router.push("/login");
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger-600 hover:bg-danger-50"
              >
                <LogOut aria-hidden className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}