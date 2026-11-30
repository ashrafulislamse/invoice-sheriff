"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { apiEnabled } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailValid = EMAIL_PATTERN.test(email);

  const sendResetLink = async () => {
    setAttempted(true);
    setServerError(null);
    if (!emailValid) return;
    setSending(true);
    const result = await authService.requestPasswordReset(email);
    setSending(false);
    if (result.ok) {
      setResetSent(true);
    } else {
      setServerError(result.error);
    }
  };

  if (resetSent) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-8 text-center shadow-card">
          <MailCheck aria-hidden className="h-10 w-10 text-success-600" />
          <h1 className="display-font text-xl font-bold tracking-tight text-navy-900">Reset link sent</h1>
          <p className="text-sm text-gray-500">
            If an account exists for this email, a password reset link has been sent. Check your
            inbox and follow the instructions to choose a new password.
          </p>
          <p className="text-xs text-gray-400">
            {apiEnabled
              ? "Email delivery is not configured in this deployment — no message was sent."
              : "Demo build — no email was actually sent and the reset link is not real."}
          </p>
          <Link href="/login" className="w-full">
            <Button className="w-full">Back to Sign In</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <Link
        href="/login"
        className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-navy-900"
      >
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Back to Sign In
      </Link>

      <div className="flex flex-col gap-2">
        <h1 className="display-font text-2xl font-bold tracking-tight text-navy-900">Forgot your password?</h1>
        <p className="text-sm text-gray-500">
          No worries. Enter your email and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void sendResetLink();
        }}
      >
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={attempted && !emailValid ? "Enter a valid email address." : undefined}
        />

        {serverError ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700"
          >
            <CircleAlert aria-hidden className="h-4 w-4 shrink-0" />
            {serverError}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={sending} disabled={sending}>
          {sending ? "Sending reset link..." : "Send Reset Link"}
        </Button>
      </form>

      <p className="text-center text-xs leading-relaxed text-gray-400">
        Need help? Ask your workspace administrator, or continue as a demo user from the
        sign-in page.
      </p>
    </AuthShell>
  );
}
