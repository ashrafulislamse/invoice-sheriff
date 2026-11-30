"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, CircleCheck } from "lucide-react";
import { AuthFooter } from "@/components/auth/auth-footer";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleSignIn, googleSignInEnabled } from "@/components/auth/google-sign-in";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { apiEnabled } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const emailValid = EMAIL_PATTERN.test(email);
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
        <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-8 text-center shadow-card">
          <CircleCheck aria-hidden className="h-10 w-10 text-success-600" />
          <h1 className="display-font text-xl font-bold tracking-tight text-navy-900">
            Account created successfully.
          </h1>
          <p className="text-sm text-gray-500">
            Your Invoice Sheriff account is ready.{" "}
            {apiEnabled
              ? "Sign in to continue."
              : "Sign in to continue — the demo build does not persist new accounts after a page reload."}
          </p>
          <Button className="w-full" onClick={() => router.push("/login")}>
            Continue to Sign In
          </Button>
          <p className="text-xs text-gray-400">
            Already signed in elsewhere?{" "}
            <Link href="/dashboard" className="font-medium text-navy-800 hover:underline">
              Go to Dashboard
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="flex flex-col gap-2">
        <h1 className="display-font text-2xl font-bold tracking-tight text-navy-900">Create your account</h1>
        <p className="text-sm text-gray-500">Get started with Invoice Sheriff</p>
      </div>

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createAccount();
        }}
      >
        <Input
          label="Full Name"
          autoComplete="name"
          placeholder="e.g. Aisyah Rahman"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={submitAttempted && !nameValid ? "Enter your full name." : undefined}
        />
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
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
          label="Confirm Password"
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

        {serverError ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700"
          >
            <CircleAlert aria-hidden className="h-4 w-4 shrink-0" />
            {serverError}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={creating} disabled={creating}>
          {creating ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      {googleSignInEnabled ? (
        <>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
              or continue with
            </span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <GoogleSignIn />
        </>
      ) : null}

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
