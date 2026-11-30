"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BarChart3,
  CheckSquare,
  ChevronDown,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Plug,
  ScrollText,
  Settings,
  Upload,
} from "lucide-react";
import { SETTINGS_SUBNAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const MAIN_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Approvals", href: "/approvals", icon: CheckSquare },
  { label: "Audit Log", href: "/audit-log", icon: ScrollText },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Integrations", href: "/integrations", icon: Plug },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const section = searchParams.get("section") ?? "general";

  const settingsActive =
    pathname === "/settings" ||
    pathname.startsWith("/settings/") ||
    pathname === "/users-teams" ||
    pathname === "/notifications";

  const isMainActive = (href: string) => {
    if (href === "/settings") return settingsActive;
    if (href === "/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(href);
  };

  const isSubActive = (sub: (typeof SETTINGS_SUBNAV)[number]) => {
    const [base, query] = sub.href.split("?");
    if (pathname !== base) return false;
    if (!query) return !searchParams.has("section") || searchParams.get("section") === "general";
    const parsed = new URLSearchParams(query);
    const expected = parsed.get("section");
    return section === expected;
  };

  const nav = (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-gray-100",
          collapsed ? "justify-center px-2" : "px-5"
        )}
      >
        <Logo collapsed={collapsed} />
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="flex flex-col gap-0.5">
          {MAIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isMainActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-gradient-to-r from-blue-50 to-blue-50/40 text-blue-700 shadow-[inset_0_0_0_1px_rgb(219_234_254)]"
                    : "text-gray-600 hover:bg-gray-100 hover:text-navy-900"
                )}
              >
                <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                {!collapsed ? <span className="truncate">{item.label}</span> : null}
              </Link>
            );
          })}
        </div>

        {!collapsed && settingsActive ? (
          <div className="mt-2 flex flex-col gap-0.5 border-l border-gray-200 pb-2 pl-3">
            <p className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
              <ChevronDown aria-hidden="true" className="h-3 w-3" />
              Settings
            </p>
            {SETTINGS_SUBNAV.map((sub) => {
              const active = isSubActive(sub);
              return (
                <Link
                  key={sub.label}
                  href={sub.href}
                  onClick={onMobileClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium",
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-500 hover:bg-gray-100 hover:text-navy-900"
                  )}
                >
                  {sub.label}
                </Link>
              );
            })}
          </div>
        ) : null}
      </nav>

      <div className="flex shrink-0 flex-col gap-2 border-t border-gray-100 p-3">
        <Link
          href="/upload"
          onClick={onMobileClose}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-blue-600 to-blue-700 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-colors hover:from-blue-700 hover:to-blue-800",
            collapsed && "px-0"
          )}
          title={collapsed ? "Upload Invoice" : undefined}
        >
          <Upload aria-hidden="true" className="h-4 w-4 shrink-0" />
          {!collapsed ? <span>Upload Invoice</span> : null}
        </Link>
        <Link
          href="/audit-log"
          onClick={onMobileClose}
          title={collapsed ? "Need Help?" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-navy-900",
            collapsed && "justify-center px-0"
          )}
        >
          <HelpCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          {!collapsed ? <span>Need Help?</span> : null}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-navy-950/40 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onMobileClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-200 bg-white",
          "w-64 lg:translate-x-0",
          collapsed && "lg:w-[76px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #ffffff 0%, #ffffff 78%, #f0f4fa 100%)",
        }}
      >
        {nav}
      </aside>
    </>
  );
}