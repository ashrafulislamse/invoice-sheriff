"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Building2,
  Cpu,
  Lock,
  Plug,
  ReceiptText,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  UsersRound,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { useToast } from "@/components/ui/toast";
import { useSettings } from "@/hooks/use-store";
import { auditService } from "@/services/auditService";
import { settingsService } from "@/services/settingsService";
import type { SystemSettings } from "@/types/platform";
import { cn } from "@/lib/utils";

interface SectionProps {
  settings: SystemSettings;
}

function clampDraft(settings: SystemSettings): SystemSettings {
  return structuredClone(settings);
}

function SaveBar({
  onSave,
  onDiscard,
  saving,
  dirty,
  demo,
}: {
  onSave: () => Promise<void>;
  onDiscard: () => void;
  saving: boolean;
  dirty: boolean;
  demo?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-5">
      <Button loading={saving} disabled={!dirty} onClick={onSave}>
        Save Changes
      </Button>
      <Button variant="ghost" disabled={!dirty} onClick={onDiscard}>
        Discard
      </Button>
      {demo ? <p className="text-xs text-gray-400">Demo setting — stored for this session only.</p> : null}
    </div>
  );
}

function GeneralSection({ settings }: SectionProps) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(() => clampDraft(settings));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft.general) !== JSON.stringify(settings.general);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Company name"
                value={draft.general.companyName}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, companyName: e.target.value } })}
              />
              <Input
                label="Company email"
                type="email"
                value={draft.general.companyEmail}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, companyEmail: e.target.value } })}
              />
              <Select
                label="Default currency"
                value={draft.general.currency}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, currency: e.target.value } })}
                options={["MYR", "USD", "SGD", "EUR", "GBP"].map((c) => ({ value: c, label: c === "MYR" ? "MYR — Malaysian Ringgit" : c }))}
              />
              <Select
                label="Date format"
                value={draft.general.dateFormat}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, dateFormat: e.target.value } })}
                options={["DD MMM YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((d) => ({ value: d, label: d }))}
              />
              <Select
                label="Timezone"
                value={draft.general.timezone}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, timezone: e.target.value } })}
                options={[
                  "Asia/Kuala_Lumpur (GMT+8)",
                  "Asia/Singapore (GMT+8)",
                  "Asia/Jakarta (GMT+7)",
                  "UTC",
                ].map((t) => ({ value: t, label: t }))}
              />
              <Select
                label="Language"
                value={draft.general.language}
                onChange={(e) => setDraft({ ...draft, general: { ...draft.general, language: e.target.value } })}
                options={["English", "Bahasa Melayu"].map((l) => ({ value: l, label: l }))}
              />
            </div>
            <SaveBar
              saving={saving}
              dirty={dirty}
              onSave={async () => {
                setSaving(true);
                try {
                  await settingsService.saveSettings(draft);
                  toast({ variant: "success", title: "Settings saved", description: "General settings were updated." });
                } catch (error) {
                  toast({
                    variant: "error",
                    title: "Save failed",
                    description: error instanceof Error ? error.message : "Please try again.",
                  });
                } finally {
                  setSaving(false);
                }
              }}
              onDiscard={() => setDraft(clampDraft(settings))}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AISection({ settings }: SectionProps) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(() => clampDraft(settings));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft.ai) !== JSON.stringify(settings.ai);
  const threshold = draft.ai.confidenceThreshold;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <Select
            label="Verification model"
            value={draft.ai.model}
            onChange={(e) => setDraft({ ...draft, ai: { ...draft.ai, model: e.target.value } })}
            options={[
              "GLM 5.3 Flash (Fireworks AI)",
              "DeepSeek V4.1 Flash (Fireworks AI)",
              "Kimi K3.1 Pro (Fireworks AI)",
              "MiniMax M3.1 Flash (Fireworks AI)",
            ].map((m) => ({ value: m, label: m }))}
          />
          <div className="flex flex-col gap-2">
            <label htmlFor="confidence-threshold" className="text-xs font-medium text-gray-700">
              Auto-approval confidence threshold — {threshold}%
            </label>
            <input
              id="confidence-threshold"
              type="range"
              min={50}
              max={99}
              value={threshold}
              onChange={(e) =>
                setDraft({ ...draft, ai: { ...draft.ai, confidenceThreshold: Number(e.target.value) } })
              }
              className="w-full max-w-sm accent-navy-700"
            />
            <p className="text-xs text-gray-500">
              Invoices scoring below {threshold}% are routed to the approval queue instead of being
              auto-approved.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Toggle
              checked={draft.ai.autoVerify}
              onChange={(checked) => setDraft({ ...draft, ai: { ...draft.ai, autoVerify: checked } })}
              label="Auto-verify matched invoices"
              description="Approve clean matches without human review."
            />
            <Toggle
              checked={draft.ai.capabilities.lineItemExtraction}
              onChange={(checked) =>
                setDraft({
                  ...draft,
                  ai: { ...draft.ai, capabilities: { ...draft.ai.capabilities, lineItemExtraction: checked } },
                })
              }
              label="Line-item extraction"
            />
            <Toggle
              checked={draft.ai.capabilities.discrepancyDetection}
              onChange={(checked) =>
                setDraft({
                  ...draft,
                  ai: { ...draft.ai, capabilities: { ...draft.ai.capabilities, discrepancyDetection: checked } },
                })
              }
              label="Discrepancy detection"
            />
            <Toggle
              checked={draft.ai.capabilities.poMatching}
              onChange={(checked) =>
                setDraft({
                  ...draft,
                  ai: { ...draft.ai, capabilities: { ...draft.ai.capabilities, poMatching: checked } },
                })
              }
              label="Purchase-order matching"
            />
            <Toggle
              checked={draft.ai.capabilities.dataValidation}
              onChange={(checked) =>
                setDraft({
                  ...draft,
                  ai: { ...draft.ai, capabilities: { ...draft.ai.capabilities, dataValidation: checked } },
                })
              }
              label="Data validation"
            />
          </div>
          <SaveBar
            saving={saving}
            dirty={dirty}
            onSave={async () => {
              setSaving(true);
              try {
                await settingsService.saveSettings(draft);
                toast({ variant: "success", title: "AI settings saved" });
              } catch (error) {
                toast({
                  variant: "error",
                  title: "Save failed",
                  description: error instanceof Error ? error.message : "Please try again.",
                });
              } finally {
                setSaving(false);
              }
            }}
            onDiscard={() => setDraft(clampDraft(settings))}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ProcessingSection({ settings }: SectionProps) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(() => clampDraft(settings));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft.processing) !== JSON.stringify(settings.processing);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Default payment terms"
              value={draft.processing.defaultDueDate}
              onChange={(e) =>
                setDraft({ ...draft, processing: { ...draft.processing, defaultDueDate: e.target.value } })
              }
              options={["Net 15", "Net 30", "Net 45", "Net 60"].map((d) => ({ value: d, label: d }))}
            />
            <Select
              label="PO matching preference"
              value={draft.processing.poMatchingPreference}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  processing: { ...draft.processing, poMatchingPreference: e.target.value },
                })
              }
              options={[
                "Auto-match by PO number",
                "Auto-match by vendor name",
                "Manual review for all",
              ].map((p) => ({ value: p, label: p }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Toggle
              checked={draft.processing.duplicateDetection}
              onChange={(checked) =>
                setDraft({ ...draft, processing: { ...draft.processing, duplicateDetection: checked } })
              }
              label="Duplicate detection"
              description="Block duplicate invoice uploads."
            />
            <Toggle
              checked={draft.processing.autoArchive}
              onChange={(checked) =>
                setDraft({ ...draft, processing: { ...draft.processing, autoArchive: checked } })
              }
              label="Auto-archive processed invoices"
              description="Move verified documents to cold storage."
            />
          </div>
          <SaveBar
            saving={saving}
            dirty={dirty}
            onSave={async () => {
              setSaving(true);
              try {
                await settingsService.saveSettings(draft);
                toast({ variant: "success", title: "Processing settings saved" });
              } catch (error) {
                toast({
                  variant: "error",
                  title: "Save failed",
                  description: error instanceof Error ? error.message : "Please try again.",
                });
              } finally {
                setSaving(false);
              }
            }}
            onDiscard={() => setDraft(clampDraft(settings))}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ApprovalSection({ settings }: SectionProps) {
  const { toast } = useToast();
  const [draft, setDraft] = useState(() => clampDraft(settings));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft.approval) !== JSON.stringify(settings.approval);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Default approval path"
              value={draft.approval.defaultApprovalPath}
              onChange={(e) =>
                setDraft({ ...draft, approval: { ...draft.approval, defaultApprovalPath: e.target.value } })
              }
              options={[
                "Finance Manager → CFO",
                "Finance Manager only",
                "Auto-approve when under threshold",
              ].map((p) => ({ value: p, label: p }))}
            />
            <Select
              label="Approval timeout"
              value={draft.approval.approvalTimeout}
              onChange={(e) =>
                setDraft({ ...draft, approval: { ...draft.approval, approvalTimeout: e.target.value } })
              }
              options={["24 hours", "48 hours", "72 hours"].map((t) => ({ value: t, label: t }))}
            />
            <Select
              label="Escalation rule"
              value={draft.approval.escalationRule}
              onChange={(e) =>
                setDraft({ ...draft, approval: { ...draft.approval, escalationRule: e.target.value } })
              }
              options={[
                "Escalate to CFO after timeout",
                "Remind approver after timeout",
                "No escalation",
              ].map((r) => ({ value: r, label: r }))}
            />
          </div>
          <Toggle
            checked={draft.approval.allowRequestChanges}
            onChange={(checked) =>
              setDraft({ ...draft, approval: { ...draft.approval, allowRequestChanges: checked } })
            }
            label="Allow “Request Changes”"
            description="Approvers can send invoices back to the vendor with comments."
          />
          <SaveBar
            saving={saving}
            dirty={dirty}
            onSave={async () => {
              setSaving(true);
              try {
                await settingsService.saveSettings(draft);
                toast({ variant: "success", title: "Approval workflow saved" });
              } catch (error) {
                toast({
                  variant: "error",
                  title: "Save failed",
                  description: error instanceof Error ? error.message : "Please try again.",
                });
              } finally {
                setSaving(false);
              }
            }}
            onDiscard={() => setDraft(clampDraft(settings))}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function SecuritySection() {
  const { toast } = useToast();
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("30 minutes");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <Toggle
            checked={twoFactor}
            onChange={(checked) => {
              setTwoFactor(checked);
              toast({
                variant: "success",
                title: checked ? "Two-factor authentication enabled" : "Two-factor authentication disabled",
                description: "Demo setting — stored for this session only.",
              });
            }}
            label="Two-factor authentication"
            description="Require a one-time code at sign-in."
          />
          <Select
            label="Session timeout"
            value={sessionTimeout}
            onChange={(e) => {
              setSessionTimeout(e.target.value);
              toast({ variant: "success", title: "Session timeout updated", description: "Demo setting." });
            }}
            options={["15 minutes", "30 minutes", "1 hour", "8 hours"].map((t) => ({ value: t, label: t }))}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setPasswordOpen(true)}>
              Change Password
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                auditService.addEvent({
                  actor: "Ashraful Islam",
                  action: "Sessions revoked",
                  module: "System",
                  description: "All other active sessions were signed out.",
                  status: "warning",
                });
                toast({
                  variant: "success",
                  title: "Other sessions signed out",
                  description: "Only this browser remains signed in. Recorded in the audit log.",
                });
              }}
            >
              Sign out all other sessions
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Sessions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y divide-gray-100">
          <div className="flex items-center justify-between py-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium text-navy-900">Chrome on Windows — current session</p>
              <p className="text-xs text-gray-400">Kuala Lumpur, MY · 192.168.10.21 · Active now</p>
            </div>
            <BadgeLike />
          </div>
          <div className="flex items-center justify-between py-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium text-navy-900">Safari on macOS</p>
              <p className="text-xs text-gray-400">Kuala Lumpur, MY · 192.168.10.34 · 2 days ago</p>
            </div>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
              Expired
            </span>
          </div>
        </CardContent>
      </Card>

      <p className="border-t border-gray-100 pt-5 text-xs text-gray-400">
        Demo settings — stored for this session only. Security changes are recorded in the audit log.
      </p>

      <Modal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        title="Change password"
        description="Choose a new password for your account (demo)."
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Current password"
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <Input
            label="New password"
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            hint="At least 12 characters, with numbers and symbols."
            error={next.length > 0 && next.length < 12 ? "Too short — use at least 12 characters." : undefined}
          />
          <Input
            label="Confirm new password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={confirm.length > 0 && confirm !== next ? "Passwords do not match." : undefined}
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setPasswordOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={next.length < 12 || next !== confirm || !current}
              onClick={() => {
                setPasswordOpen(false);
                setCurrent("");
                setNext("");
                setConfirm("");
                toast({ variant: "success", title: "Password updated", description: "Demo change — no real account was modified." });
              }}
            >
              Update Password
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function BadgeLike() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-success-200 bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-700">
      <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
      Active
    </span>
  );
}

function BillingSection() {
  const { toast } = useToast();
  const { usage } = settingsService.getProfile();

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-gray-200">
        <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-navy-900">{usage.accountPlan}</h3>
              <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-navy-800">
                Current plan
              </span>
            </div>
            <p className="text-sm text-gray-500">
              RM 899 per month · Member since {usage.memberSince}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => toast({ variant: "info", title: "Plan change requested", description: "Our sales team will reach out about upgrading (demo)." })}>
              Talk to Sales
            </Button>
            <ButtonLink href="/reports">View Usage Reports</ButtonLink>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">Invoices processed</p>
          <p className="data-num mt-1 text-2xl font-bold tabular-nums text-navy-900">{usage.invoicesProcessed}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">Storage used</p>
          <p className="data-num mt-1 text-2xl font-bold tabular-nums text-navy-900">38.4 MB</p>
          <p className="text-xs text-gray-400">of 5 GB included</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-medium text-gray-500">API usage</p>
          <p className="data-num mt-1 text-2xl font-bold tabular-nums text-navy-900">412</p>
          <p className="text-xs text-gray-400">of 1,000 daily calls</p>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Included in Business</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            "Unlimited autonomous invoice verification",
            "PO matching across ERP integrations",
            "Approval workflows with escalation",
            "Full audit log with CSV export",
          ].map((feature) => (
            <p key={feature} className="flex items-center gap-2 text-sm text-gray-700">
              <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-success-600" />
              {feature}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ComplianceSection() {
  const { toast } = useToast();
  const [retention, setRetention] = useState("7 years");

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <Select
            label="Audit log retention"
            value={retention}
            onChange={(e) => {
              setRetention(e.target.value);
              toast({ variant: "success", title: "Retention updated", description: `Audit events will be kept for ${e.target.value.toLowerCase()} (demo).` });
            }}
            options={["3 years", "7 years", "Indefinitely"].map((r) => ({ value: r, label: r }))}
          />
          <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-semibold text-navy-900">{"What's recorded"}</p>
            <p className="text-xs leading-relaxed text-gray-600">
              Every sign-in, upload, AI decision, approval action and settings change is captured in
              the audit log with actor, timestamp and IP address. The log is append-only and can be
              exported to CSV at any time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/audit-log">
              <ScrollText aria-hidden className="h-4 w-4" />
              Open Audit Log
            </ButtonLink>
            <ButtonLink variant="outline" href="/audit-log">
              Export Audit Log
            </ButtonLink>
          </div>
          <p className="text-xs text-gray-400">
            Demo environment — no real certification or compliance claim is implied.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

const SECTIONS = [
  { key: "general", label: "General", icon: Building2, node: "general" },
  { key: "ai-verification", label: "AI Verification", icon: Cpu, node: "ai" },
  { key: "invoice-processing", label: "Invoice Processing", icon: SlidersHorizontal, node: "processing" },
  { key: "approval-workflow", label: "Approval Workflow", icon: ReceiptText, node: "approval" },
  { key: "security", label: "Security", icon: Lock, node: "security" },
  { key: "billing", label: "Billing & Subscription", icon: Wallet, node: "billing" },
  { key: "audit-compliance", label: "Audit & Compliance", icon: ShieldCheck, node: "compliance" },
] as const;

const RELATED_LINKS = [
  { label: "Profile & Preferences", href: "/settings/profile", icon: UserRound },
  { label: "Users & Teams", href: "/users-teams", icon: UsersRound },
  { label: "Notifications", href: "/notifications", icon: ScrollText },
  { label: "Integrations", href: "/integrations", icon: Plug },
] as const;

export function SettingsView({ initialSection }: { initialSection: string }) {
  const settings = useSettings();
  const active = SECTIONS.find((s) => s.key === initialSection) ? initialSection : "general";

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Settings"
        subtitle="Configure how Invoice Sheriff verifies, matches and routes your invoices."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <nav aria-label="Settings sections" className="flex flex-col gap-1 lg:sticky lg:top-24 lg:self-start">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            const isActive = active === section.key;
            return (
              <Link
                key={section.key}
                href={`/settings?section=${section.key}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium",
                  isActive ? "bg-navy-50 text-navy-800" : "text-gray-600 hover:bg-gray-100 hover:text-navy-900"
                )}
              >
                <Icon aria-hidden className="h-4 w-4" />
                {section.label}
              </Link>
            );
          })}
          <div className="my-2 border-t border-gray-100" />
          {RELATED_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-navy-900"
              >
                <Icon aria-hidden className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="lg:col-span-3" key={active}>
          {active === "general" ? <GeneralSection settings={settings} /> : null}
          {active === "ai-verification" ? <AISection settings={settings} /> : null}
          {active === "invoice-processing" ? <ProcessingSection settings={settings} /> : null}
          {active === "approval-workflow" ? <ApprovalSection settings={settings} /> : null}
          {active === "security" ? <SecuritySection /> : null}
          {active === "billing" ? <BillingSection /> : null}
          {active === "audit-compliance" ? <ComplianceSection /> : null}
        </div>
      </div>
    </div>
  );
}