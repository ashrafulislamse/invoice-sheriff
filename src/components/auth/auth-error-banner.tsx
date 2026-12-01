import { CircleAlert } from "lucide-react";

/**
 * Inline error banner for auth forms — icon + text + border so the state
 * never relies on color alone (WCAG 1.4.1), announced via role="alert".
 */
export function AuthErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-sm font-medium text-danger-700"
    >
      <CircleAlert aria-hidden className="mt-px h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
