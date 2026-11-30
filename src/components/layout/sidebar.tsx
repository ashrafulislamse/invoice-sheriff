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

const WORK_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Upload", href: "/upload", icon: Upload },
];

const OVERSIGHT_NAV = [
  { label: "Approvals", href: "/approvals", icon: CheckSquare },
  { label: "Audit Log", href: "/audit-log", icon: ScrollText },
  { label: "Reports", href: "/reports", icon: BarChart3 },
];

const SYSTEM_NAV = [
  { label: "Integrations", href: "/integrations", icon: Plug },
  { label: "Settings", href: "/settings", icon: Settings },
];

const NAV_GROUPS = [
  { label: "Work", items: WORK_NAV },
  { label: "Oversight", items: OVERSIGHT_NAV },
  { label: "System", items: SYSTEM_NAV },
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
    if (href === "/upload") return pathname === href;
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
    <div className="flex h-full flex-col bg-navy-950 text-blue-100">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-white/10",
          collapsed ? "justify-center px-2" : "px-5"
        )}
      >
        <Logo collapsed={collapsed} />
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            {!collapsed ? (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-300/50">
                {group.label}
              </p>
            ) : (
              <div className="mx-auto mb-3 h-px w-6 bg-white/10" />
            )}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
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
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-white/[0.08] text-white"
                        : "text-blue-100/60 hover:bg-white/[0.05] hover:text-white"
                    )}
                  >
                    {active ? (
                      <span
                        aria-hidden
                        className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brass-400"
                      />
                    ) : null}
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        active ? "text-brass-300" : "text-blue-200/50 group-hover:text-blue-100"
                      )}
                    />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {!collapsed && settingsActive ? (
          <div className="mt-1 flex flex-col gap-0.5 border-l border-white/10 pb-2 pl-3">
            <p className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-300/50">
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
                      ? "bg-white/[0.08] text-brass-300"
                      : "text-blue-100/50 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  {sub.label}
                </Link>
              );
            })}
          </div>
        ) : null}
      </nav>

      <div className="flex shrink-0 flex-col gap-2 border-t border-white/10 p-3">
        <Link
          href="/upload"
          onClick={onMobileClose}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg bg-brass-400 px-3 py-2 text-sm font-semibold text-navy-950 shadow-lg shadow-brass-500/20 transition-colors hover:bg-brass-300",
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
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-100/50 hover:bg-white/[0.05] hover:text-white",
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
          "fixed inset-0 z-40 bg-navy-950/60 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onMobileClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-navy-950 shadow-raised",
          "w-64 lg:translate-x-0",
          collapsed && "lg:w-[76px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {nav}
      </aside>
    </>
  );
}
