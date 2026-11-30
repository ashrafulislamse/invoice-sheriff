import type { Crumb } from "@/components/ui/breadcrumbs";

const ROUTE_META: Record<string, string> = {
  dashboard: "Dashboard",
  invoices: "Invoices",
  approvals: "Approvals",
  "audit-log": "Audit Log",
  reports: "Reports",
  integrations: "Integrations",
  settings: "Settings",
  "users-teams": "Users & Teams",
  notifications: "Notifications",
  upload: "Upload Invoice",
  processing: "Processing",
  approval: "Approval",
  profile: "Profile & Preferences",
  login: "Sign In",
};

/**
 * Derives breadcrumb items from the current pathname.
 * Invoices → Invoice INV-1023 → Approval
 */
export function breadcrumbsFor(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Crumb[] = [];
  let href = "";

  segments.forEach((segment, index) => {
    href += `/${segment}`;
    const isLast = index === segments.length - 1;

    if (/^INV-\d+$/i.test(segment)) {
      crumbs.push({ label: segment, href: isLast ? undefined : href });
      return;
    }

    if (/^(1022|1023|1047|1053)$/.test(segment)) {
      // Dynamic invoice ids already handled by the INV pattern.
    }

    const label = ROUTE_META[segment] ?? segment.replaceAll("-", " ");
    crumbs.push({
      label: label.charAt(0).toUpperCase() + label.slice(1),
      href: isLast ? undefined : href,
    });
  });

  return crumbs;
}