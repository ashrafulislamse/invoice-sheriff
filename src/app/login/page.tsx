"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, Sparkles } from "lucide-react";
import { AuthFooter } from "@/components/auth/auth-footer";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleSignIn, googleSignInEnabled } from "@/components/auth/google-sign-in";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authService } from "@/services/authService";
import { apiEnabled } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEMO_PASSWORD = apiEnabled ? "Sheriff2026!" : "demo-password";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("ashraful.islam@invoicesheriff.io");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [remember, setRemember] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [enteringDemo, setEnteringDemo] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const emailValid = EMAIL_PATTERN.test(email);
  const passwordValid = password.length >= 8;
  const canSubmit = emailValid && passwordValid;

  const signIn = async () => {
    setTouched(true);
    setAuthError(null);
    if (!canSubmit) return;
    setSigningIn(true);
    const result = await authService.signIn(email, password, remember);
    setSigningIn(false);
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
    }
  };

  const continueAsDemo = async () => {
    setEnteringDemo(true);
    await authService.continueAsDemo();
    setEnteringDemo(false);
    router.push("/dashboard");
  };

  return (
    <AuthShell>
      <div className="flex flex-col gap-2">
        <h1 className="display-font text-2xl font-bold tracking-tight text-navy-900">Welcome Back!</h1>
        <p className="text-sm text-gray-500">Sign in to continue to Invoice Sheriff</p>
      </div>

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void signIn();
        }}
      >
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={touched && !emailValid ? "Enter a valid email address." : undefined}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={touched && !passwordValid ? "At least 8 characters." : undefined}
        />
        <div className="flex items-center justify-between">
          <Checkbox
            label="Remember me"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-navy-800 hover:text-navy-600 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {authError ? (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2 text-xs font-medium text-danger-700"
          >
            <CircleAlert aria-hidden className="h-4 w-4 shrink-0" />
            {authError}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={signingIn} disabled={signingIn}>
          {signingIn ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <Button
        variant="outline"
        size="lg"
        className="w-full"
        loading={enteringDemo}
        icon={<Sparkles aria-hidden className="h-4 w-4" />}
        onClick={() => void continueAsDemo()}
      >
        {enteringDemo ? "Entering Demo..." : "Continue as Demo User"}
      </Button>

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
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-navy-800 hover:text-navy-600 hover:underline">
          Sign up
        </Link>
      </p>

      <p className="text-center text-xs leading-relaxed text-gray-400">
        {apiEnabled ? (
          <>
            Connected to the Invoice Sheriff API — use{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5">ashraful.islam@invoicesheriff.io</code> /{" "}
            <code className="rounded bg-gray-100 px-1 py-0.5">Sheriff2026!</code>, or{" "}
            <Link href="/signup" className="font-medium text-navy-800 hover:underline">
              create an account
            </Link>
            .
          </>
        ) : (
          <>
            Demo build — any email and password (8+ characters) signs you in.
            Use the password <code className="rounded bg-gray-100 px-1 py-0.5">invalid-password</code> to
            see the sign-in error state.
          </>
        )}
      </p>

      <AuthFooter />
    </AuthShell>
  );
}
