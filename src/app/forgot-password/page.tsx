"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSuccessCard } from "@/components/auth/auth-success-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { isEmailValid } from "@/lib/validation";
import { apiEnabled } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailValid = isEmailValid(email);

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
        <AuthSuccessCard
          icon={null}
          title="Reset link sent"
          description={
            apiEnabled ? (
              <>
                If an account exists for this email, a password reset link is on its
                way. Check your inbox and follow the instructions to choose a new
                password.
              </>
            ) : (
              <>
                In this demo build no email is actually sent and the reset link is
                not real — the flow ends here.
              </>
            )
          }
        >
          <Link href="/login" className="w-full">
            <Button className="w-full">Back to sign in</Button>
          </Link>
        </AuthSuccessCard>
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
        Back to sign in
      </Link>

      <AuthHeader
        title="Forgot your password?"
        subtitle="No worries. Enter your email and we'll send you a link to reset your password."
      />

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void sendResetLink();
        }}
      >
        <Input
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={attempted && !emailValid ? "Enter a valid email address." : undefined}
        />

        {serverError ? <AuthErrorBanner>{serverError}</AuthErrorBanner> : null}

        <Button type="submit" size="lg" className="w-full" loading={sending} disabled={sending}>
          {sending ? "Sending reset link…" : "Send reset link"}
        </Button>
      </form>

      <p className="text-center text-xs leading-relaxed text-gray-500">
        Need help? Ask your workspace administrator, or continue as a demo user from the
        sign-in page.
      </p>
    </AuthShell>
  );
}
