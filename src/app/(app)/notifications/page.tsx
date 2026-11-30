"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  CheckSquare,
  CircleX,
  Info,
  Plug,
  ScrollText,
  ShieldAlert,
  Upload,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useNotifications } from "@/hooks/use-store";
import { timeAgo } from "@/lib/format";
import { notificationService } from "@/services/notificationService";
import type { NotificationType } from "@/types/platform";
import { cn } from "@/lib/utils";

const TYPE_META: Record<NotificationType, { icon: typeof Bell; tone: string; label: string }> = {
  approval: { icon: CheckSquare, tone: "text-warning-600", label: "Approval" },
  verified: { icon: CheckCircle2, tone: "text-success-600", label: "Verification" },
  uploaded: { icon: Upload, tone: "text-gray-600", label: "Invoices" },
  approved: { icon: BadgeCheck, tone: "text-success-600", label: "Approval" },
  user: { icon: UserPlus, tone: "text-gray-600", label: "Users & Teams" },
  audit: { icon: ScrollText, tone: "text-navy-600", label: "Audit Log" },
  security: { icon: ShieldAlert, tone: "text-danger-600", label: "Security" },
  integration: { icon: Plug, tone: "text-purple-600", label: "Integrations" },
  rejected: { icon: CircleX, tone: "text-danger-600", label: "Approval" },
  system: { icon: Info, tone: "text-gray-600", label: "System" },
};

export default function NotificationsPage() {
  const router = useRouter();
  const notifications = useNotifications();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const rows = useMemo(
    () => (tab === "unread" ? notifications.filter((n) => !n.read) : notifications),
    [notifications, tab]
  );

  const handleItemClick = (id: string, link?: string) => {
    notificationService.markRead(id);
    if (link) router.push(link);
  };

  const handleMarkAll = () => {
    notificationService.markAllRead();
    toast({
      variant: "success",
      title: "All caught up",
      description: "All notifications have been marked as read.",
    });
  };

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`}
        actions={
          <Button
            variant="outline"
            onClick={handleMarkAll}
            disabled={unreadCount === 0}
          >
            <CheckCheck aria-hidden className="h-4 w-4" />
            Mark all as read
          </Button>
        }
      />

      <Tabs
        tabs={[
          { value: "all", label: "All", count: notifications.length },
          { value: "unread", label: "Unread", count: unreadCount },
        ]}
        value={tab}
        onChange={setTab}
        className="w-fit"
      />

      <Card>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <EmptyState
              icon={BellOff}
              title="No unread notifications"
              description="You're all caught up. New verification results, approvals and security alerts will land here."
            />
          ) : (
            <ul role="list" className="divide-y divide-gray-100">
              {rows.map((notification) => {
                const meta = TYPE_META[notification.type] ?? TYPE_META.system;
                const Icon = meta.icon;
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(notification.id, notification.link)}
                      className={cn(
                        "flex w-full items-start gap-3.5 px-5 py-4 text-left hover:bg-gray-50",
                        !notification.read && "bg-brass-50"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                          notification.type === "security"
                            ? "bg-danger-50"
                            : notification.type === "approval" || notification.type === "rejected"
                              ? "bg-warning-50"
                              : notification.type === "verified" || notification.type === "approved"
                                ? "bg-success-50"
                                : "bg-gray-100"
                        )}
                      >
                        <Icon aria-hidden className={cn("h-4 w-4", meta.tone)} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-navy-900">
                            {notification.title}
                          </span>
                          {!notification.read ? (
                            <span
                              aria-label="Unread"
                              className="h-2 w-2 rounded-full bg-brass-500"
                            />
                          ) : null}
                        </span>
                        <span className="text-sm leading-relaxed text-gray-600">
                          {notification.description}
                        </span>
                        <span className="flex items-center gap-2 text-xs text-gray-400">
                          {timeAgo(notification.timestamp)}
                          {notification.muted ? (
                            <Badge tone="neutral">Muted</Badge>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-gray-400">
        Tapping a notification marks it as read and opens the related screen.
      </p>
    </div>
  );
}