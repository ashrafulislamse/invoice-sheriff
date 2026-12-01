"use client";

import { useToast } from "@/components/ui/toast";

/**
 * Auth page footer. Legal pages don't exist in this demo build, so the links
 * are buttons that say so instead of pointing at dead routes.
 */
export function AuthFooter() {
  const { toast } = useToast();
  return (
    <p className="flex items-center justify-center gap-3 text-xs text-gray-500">
      <button
        type="button"
        className="rounded hover:text-gray-600 hover:underline"
        onClick={() =>
          toast({
            variant: "info",
            title: "Terms of Service",
            description: "Legal pages are not part of this demo build.",
          })
        }
      >
        Terms of Service
      </button>
      <span aria-hidden>·</span>
      <button
        type="button"
        className="rounded hover:text-gray-600 hover:underline"
        onClick={() =>
          toast({
            variant: "info",
            title: "Privacy Policy",
            description: "Legal pages are not part of this demo build.",
          })
        }
      >
        Privacy Policy
      </button>
    </p>
  );
}
