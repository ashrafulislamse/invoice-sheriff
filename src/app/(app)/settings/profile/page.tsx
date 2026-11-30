"use client";

import { useState } from "react";
import { CreditCard, KeyRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { usePreferences } from "@/hooks/use-store";
import { CURRENT_USER } from "@/lib/constants";
import { settingsService } from "@/services/settingsService";
import type { UserPreferences } from "@/types/platform";

function clampPreferences(preferences: UserPreferences): UserPreferences {
  return structuredClone(preferences);
}

export default function ProfilePage() {
  const preferences = usePreferences();
  const { toast } = useToast();
  const profile = settingsService.getProfile();

  const [displayName, setDisplayName] = useState<string>(CURRENT_USER.name);
  const [draft, setDraft] = useState(() => clampPreferences(preferences));
  const [saving, setSaving] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(preferences);

  const save = async () => {
    setSaving(true);
    try {
      await settingsService.savePreferences(draft);
      toast({ variant: "success", title: "Preferences saved", description: "Your preferences were updated." });
    } finally {
      setSaving(false);
    }
  };

  const saveName = () =>
    toast({
      variant: "success",
      title: "Profile updated",
      description: "Name changes are demo-only and reset on reload.",
    });

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Profile & Preferences"
        subtitle="Manage your personal details and how Invoice Sheriff displays data for you."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Avatar initials={CURRENT_USER.initials} size="lg" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-navy-900">{displayName}</p>
                  <p className="text-xs text-gray-500">
                    {CURRENT_USER.role} · {CURRENT_USER.team}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Full name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <Input label="Email address" value={CURRENT_USER.email} disabled hint="Managed by your administrator." />
                <Input label="Role" value={CURRENT_USER.role} disabled />
                <Input label="Team" value={CURRENT_USER.team} disabled />
              </div>
              <div className="flex justify-start border-t border-gray-100 pt-4">
                <Button disabled={displayName === CURRENT_USER.name} onClick={saveName}>
                  Save Name
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Display Preferences</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Default currency"
                  value={draft.defaultCurrency}
                  onChange={(e) => setDraft({ ...draft, defaultCurrency: e.target.value })}
                  options={["MYR", "USD", "SGD", "EUR", "GBP"].map((c) => ({ value: c, label: c }))}
                />
                <Select
                  label="Date format"
                  value={draft.dateFormat}
                  onChange={(e) => setDraft({ ...draft, dateFormat: e.target.value })}
                  options={["DD MMM YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((d) => ({ value: d, label: d }))}
                />
                <Select
                  label="Number format"
                  value={draft.numberFormat}
                  onChange={(e) => setDraft({ ...draft, numberFormat: e.target.value })}
                  options={["1,234.56", "1.234,56"].map((n) => ({ value: n, label: n }))}
                />
                <Select
                  label="Page size"
                  value={draft.pageSize}
                  onChange={(e) => setDraft({ ...draft, pageSize: e.target.value })}
                  options={["A4", "Letter"].map((p) => ({ value: p, label: p }))}
                />
                <Select
                  label="Items per page"
                  value={String(draft.itemsPerPage)}
                  onChange={(e) => setDraft({ ...draft, itemsPerPage: Number(e.target.value) })}
                  options={["10", "25", "50"].map((n) => ({ value: n, label: n }))}
                />
                <Select
                  label="Auto-logout"
                  value={draft.autoLogout}
                  onChange={(e) => setDraft({ ...draft, autoLogout: e.target.value })}
                  options={["15 minutes", "30 minutes", "1 hour", "Never"].map((t) => ({ value: t, label: t }))}
                />
                <Select
                  label="Theme"
                  value={draft.theme}
                  onChange={(e) =>
                    setDraft({ ...draft, theme: e.target.value as "light" | "dark" })
                  }
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark (coming soon)" },
                  ]}
                />
              </div>
              <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
                <Button loading={saving} disabled={!dirty} onClick={save}>
                  Save Preferences
                </Button>
                <Button variant="ghost" disabled={!dirty} onClick={() => setDraft(clampPreferences(preferences))}>
                  Discard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Plan</span>
                <span className="text-sm font-semibold text-navy-900">{profile.usage.accountPlan}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Member since</span>
                <span className="text-sm font-medium text-navy-900">{profile.usage.memberSince}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Storage</span>
                <span className="text-sm font-medium text-navy-900">{profile.usage.storageUsed}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">API usage</span>
                <span className="text-sm font-medium text-navy-900">{profile.usage.apiUsage}</span>
              </div>
              <div className="flex gap-2 border-t border-gray-100 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast({ variant: "info", title: "Billing portal", description: "Billing management is part of the demo plan." })
                  }
                >
                  <CreditCard aria-hidden className="h-3.5 w-3.5" />
                  Manage Billing
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast({ variant: "info", title: "Two-factor authentication", description: "2FA is active on this demo account." })
                }
              >
                <KeyRound aria-hidden className="h-3.5 w-3.5" />
                Two-Factor Authentication
              </Button>
              <Button variant="ghost" size="sm" className="text-danger-600 hover:bg-danger-50" onClick={() => setDeactivateOpen(true)}>
                Deactivate account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={() => {
          setDeactivateOpen(false);
          toast({
            variant: "warning",
            title: "Deactivation requested",
            description: "Demo mode — your account was not actually deactivated.",
          });
        }}
        title="Deactivate your account?"
        description="You would lose access to Invoice Sheriff immediately. This action is recorded in the audit log."
        confirmLabel="Deactivate Account"
        tone="danger"
      />
    </div>
  );
}