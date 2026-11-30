"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface Toast {
  id: number;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface ToastContextValue {
  toast: (input: { variant?: ToastVariant; title: string; description?: string }) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let toastCounter = 0;

const VARIANT_STYLES: Record<ToastVariant, { icon: typeof CheckCircle2; iconClass: string; bar: string }> = {
  success: { icon: CheckCircle2, iconClass: "text-success-600", bar: "bg-success-500" },
  error: { icon: XCircle, iconClass: "text-danger-600", bar: "bg-danger-500" },
  warning: { icon: TriangleAlert, iconClass: "text-warning-600", bar: "bg-warning-500" },
  info: { icon: Info, iconClass: "text-blue-600", bar: "bg-blue-500" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ variant = "info", title, description }: { variant?: ToastVariant; title: string; description?: string }) => {
      const id = ++toastCounter;
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, description }]);
      window.setTimeout(() => dismiss(id), 5000);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-3"
      >
        {toasts.map((t) => {
          const style = VARIANT_STYLES[t.variant];
          const Icon = style.icon;
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-card-hover"
            >
              <span className={cn("absolute inset-y-0 left-0 w-1", style.bar)} />
              <div className="flex items-start gap-3 py-3 pl-5 pr-3">
                <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", style.iconClass)} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900">{t.title}</p>
                  {t.description ? (
                    <p className="mt-0.5 break-words text-sm text-gray-600">{t.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}