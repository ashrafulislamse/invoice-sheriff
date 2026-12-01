"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PlayCircle } from "lucide-react";
import { AuthErrorBanner } from "@/components/auth/auth-error-banner";
import { AuthFooter } from "@/components/auth/auth-footer";
import { AuthGoogleDivider } from "@/components/auth/auth-google-divider";
import { AuthHeader } from "@/components/auth/auth-header";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authService } from "@/services/authService";
import { isEmailValid } from "@/lib/validation";
import { apiEnabled } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("ashraful.islam@invoicesheriff.io");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [enteringDemo, setEnteringDemo] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emailValid = isEmailValid(email);
  const passwordValid = password.length >= 8;
  const canSubmit = emailValid && passwordValid;
  const showFieldErrors = submitted && touched;

  /**
   * Vercel response-time pattern: the spinner appears only if the request is
   * still pending after 150ms (fast responses swap labels with no flash),
   * and once shown it stays up for at least 400ms so it never flickers.
   */
  const withSpinnerTiming = async (run: () => Promise<void>) => {
    let spinnerShown = false;
    const showTimer = setTimeout(() => {
      setShowSpinner(true);
      spinnerShown = true;
    }, 150);
    const startedAt = Date.now();
    try {
      await run();
    } finally {
      clearTimeout(showTimer);
      const elapsed = Date.now() - startedAt;
      if (spinnerShown) {
        const wait = Math.max(0, 400 - elapsed);
        setTimeout(() => setShowSpinner(false), wait);
      } else {
        setShowSpinner(false);
      }
    }
  };

  const signIn = async () => {
    setTouched(true);
    setSubmitted(true);
    setAuthError(null);
    if (!canSubmit) {
      (emailValid ? passwordRef : emailRef).current?.focus();
      return;
    }
    setSigningIn(true);
    await withSpinnerTiming(async () => {
      const result = await authService.signIn(email, password, remember);
      if (result.ok) {
        toast({
          variant: "success",
          title: "Welcome back",
          description: apiEnabled
            ? "Signed in to Invoice Sheriff."
            : "Demo session started — any credentials work in this build.",
        });
        router.push("/dashboard");
      } else {
        setAuthError(result.error);
        setSigningIn(false);
        if (!emailValid) emailRef.current?.focus();
        else if (!passwordValid) passwordRef.current?.focus();
      }
    });
  };

  const continueAsDemo = async () => {
    setEnteringDemo(true);
    setAuthError(null);
    const result = await authService.continueAsDemo();
    if (result.ok) {
      router.push("/dashboard");
      return;
    }
    setEnteringDemo(false);
    setAuthError(result.error ?? "Could not start the demo session. Please try again.");
  };

  const onEmailKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!canSubmit) passwordRef.current?.focus();
      else void signIn();
    }
  };

  return (
    <AuthShell>
      <div className="auth-reveal flex flex-col gap-2">
        <AuthHeader title="Welcome back" subtitle="Sign in to continue to Invoice Sheriff" />
      </div>

      <Button
        variant="secondary"
        size="lg"
        className="group auth-reveal auth-reveal-1 h-auto w-full flex-col items-start gap-1 whitespace-normal border border-brass-500/50 bg-brass-50 py-3 pl-4 pr-3 text-left text-navy-900 shadow-xs hover:border-brass-500 hover:bg-brass-100 active:bg-brass-200/60 disabled:border-gray-200 disabled:bg-gray-50 disabled:text-navy-300"
        loading={enteringDemo}
        disabled={enteringDemo}
        onClick={() => void continueAsDemo()}
      >
        <span className="flex w-full items-center gap-2.5">
          <PlayCircle aria-hidden className="h-5 w-5 text-brass-600" />
          <span className="text-base font-semibold">Step into the live demo</span>
          {enteringDemo ? (
            <ArrowRight aria-hidden className="ml-auto h-4 w-4 shrink-0" />
          ) : (
            <ArrowRight
              aria-hidden
              className="ml-auto h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
            />
          )}
        </span>
        <span className="pl-7.5 text-xs font-normal leading-snug text-gray-600">
          Opens a pre-seeded workspace — invoices mid-verification. Nothing you do is saved.
        </span>
      </Button>

      <div role="separator" className="flex items-center gap-3">
        <span aria-hidden className="h-px flex-1 bg-gray-200" />
        <span className="text-xs text-gray-500">or sign in</span>
        <span aria-hidden className="h-px flex-1 bg-gray-200" />
      </div>

      <form
        className="auth-reveal auth-reveal-2 flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void signIn();
        }}
      >
        <Input
          ref={emailRef}
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched(true)}
          onKeyDown={onEmailKeyDown}
          error={showFieldErrors && !emailValid ? "Enter a valid email address." : undefined}
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </label>
            <a
              href="/forgot-password"
              tabIndex={-1}
              className="text-xs font-medium text-navy-800 underline-offset-2 hover:text-navy-600 hover:underline focus:outline-none"
            >
              Forgot password?
            </a>
          </div>
          <PasswordInput
            ref={passwordRef}
            id="password"
            autoComplete="current-password"
            aria-describedby={authError ? "login-auth-error" : undefined}
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched(true)}
            error={showFieldErrors && !passwordValid ? "At least 8 characters." : undefined}
          />
        </div>
        <Checkbox
          label="Remember me"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />

        {authError ? (
          <div id="login-auth-error">
            <AuthErrorBanner>{authError}</AuthErrorBanner>
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={!canSubmit && !signingIn}
          aria-disabled={!canSubmit}
          loading={signingIn}
        >
          {signingIn && showSpinner ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <AuthGoogleDivider />

      <p className="text-center text-sm text-gray-500">
        New to Invoice Sheriff?{" "}
        <Link href="/signup" className="font-medium text-navy-800 hover:text-navy-600 hover:underline">
          Create an account
        </Link>
      </p>

      <AuthFooter />
    </AuthShell>
  );
}
