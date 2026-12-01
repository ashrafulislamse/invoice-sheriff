"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthFooter } from "@/components/auth/auth-footer";
import { AuthGoogleDivider } from "@/components/auth/auth-google-divider";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthSuccessCard } from "@/components/auth/auth-success-card";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { isEmailValid } from "@/lib/validation";
import { apiEnabled } from "@/lib/api";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [creating, setCreating] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const nameValid = name.trim().length >= 2;
  const emailValid = isEmailValid(email);
  const passwordValid = password.length >= 8;
  const confirmValid = confirm.length > 0 && confirm === password;
  const termsValid = acceptedTerms;
  const canSubmit = nameValid && emailValid && passwordValid && confirmValid && termsValid;

  const createAccount = async () => {
    setSubmitAttempted(true);
    setServerError(null);
    if (!canSubmit) return;
    setCreating(true);
    const result = await authService.signUp(name, email, password);
    setCreating(false);
    if (result.ok) {
      setCreated(true);
    } else {
      setServerError(result.error);
    }
  };

  if (created) {
    return (
      <AuthShell>
        <AuthSuccessCard
          icon={<CircleCheck aria-hidden className="h-10 w-10 text-success-600" />}
          title="Account created"
          description={
            <>
              Your Invoice Sheriff account is ready.{" "}
              {apiEnabled
                ? "Sign in to continue."
                : "Sign in to continue — the demo build does not persist new accounts after a page reload."}
            </>
          }
          note={
            <>
              Already signed in elsewhere?{" "}
              <Link href="/dashboard" className="font-medium text-navy-800 hover:underline">
                Go to dashboard
              </Link>
            </>
          }
        >
          <Button className="w-full" onClick={() => router.push("/login")}>
            Continue to sign in
          </Button>
        </AuthSuccessCard>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthHeader title="Create your account" subtitle="Get started with Invoice Sheriff" />

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createAccount();
        }}
      >
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="e.g. Aisyah Rahman"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={submitAttempted && !nameValid ? "Enter your full name." : undefined}
        />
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
          error={submitAttempted && !emailValid ? "Enter a valid email address." : undefined}
        />
        <div className="flex flex-col gap-2">
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={submitAttempted && !passwordValid ? "Password must be at least 8 characters." : undefined}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={
            submitAttempted && !confirmValid
              ? confirm.length === 0
                ? "Confirm your password."
                : "Passwords do not match."
              : undefined
          }
        />
        <div className="flex flex-col gap-1.5">
          <Checkbox
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            label="I agree to the Terms of Service and Privacy Policy"
          />
          {submitAttempted && !termsValid ? (
            <p className="text-xs font-medium text-danger-600">
              Please accept the Terms of Service and Privacy Policy.
            </p>
          ) : null}
        </div>

        {serverError ? <AuthErrorBanner>{serverError}</AuthErrorBanner> : null}

        <Button type="submit" size="lg" className="w-full" loading={creating} disabled={creating}>
          {creating ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <AuthGoogleDivider />

      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-navy-800 hover:text-navy-600 hover:underline">
          Sign in
        </Link>
      </p>

      <AuthFooter />
    </AuthShell>
  );
}
