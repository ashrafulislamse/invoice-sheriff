"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { authService } from "@/services/authService";

/**
 * Real Google Sign-In via Google Identity Services. Renders the official
 * Google button only when NEXT_PUBLIC_GOOGLE_CLIENT_ID is configured —
 * without a client ID the whole social section is hidden (no fake buttons).
 */

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
export const googleSignInEnabled = CLIENT_ID.length > 0;

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsApi {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: Record<string, string | number>
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleAccountsApi;
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export function GoogleSignIn() {
  const router = useRouter();
  const { toast } = useToast();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID || failed) return;

    const handleCredential = async (response: GoogleCredentialResponse) => {
      if (!response.credential) {
        toast({
          variant: "error",
          title: "Google sign-in failed",
          description: "No credential returned — please try again.",
        });
        return;
      }
      const result = await authService.signInWithGoogle(response.credential);
      if (result.ok) {
        toast({ variant: "success", title: "Welcome back", description: "Signed in with Google." });
        router.push("/dashboard");
      } else {
        toast({
          variant: "error",
          title: "Google sign-in failed",
          description: result.error ?? "Please try again.",
        });
      }
    };

    const render = () => {
      const api = window.google;
      const target = buttonRef.current;
      if (!api || !target) return;
      api.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (response) => void handleCredential(response),
      });
      api.accounts.id.renderButton(target, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        logo_alignment: "left",
        width: 320,
      });
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (existing || window.google) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = render;
    script.onerror = () => setFailed(true);
    document.head.appendChild(script);
  }, [router, toast, failed]);

  if (!CLIENT_ID || failed) return null;
  return <div ref={buttonRef} className="flex justify-center" aria-label="Sign in with Google" />;
}
