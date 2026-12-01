"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const REQUIREMENTS = [
  { key: "length", label: "At least 8 characters", met: (pw: string) => pw.length >= 8 },
  { key: "upper", label: "Uppercase letter", met: (pw: string) => /[A-Z]/.test(pw) },
  { key: "lower", label: "Lowercase letter", met: (pw: string) => /[a-z]/.test(pw) },
  { key: "number", label: "Number", met: (pw: string) => /\d/.test(pw) },
  { key: "special", label: "Special character", met: (pw: string) => /[^A-Za-z0-9]/.test(pw) },
] as const;

/** Compact password requirement checklist for sign-up. */
export function PasswordStrength({ password }: { password: string }) {
  return (
    <ul className="flex flex-col gap-1" aria-label="Password requirements">
      {REQUIREMENTS.map(({ key, label, met }) => {
        const satisfied = met(password);
        return (
          <li key={key} className="flex items-center gap-1.5 text-xs">
            <Check
              aria-hidden
              className={cn("h-3 w-3", satisfied ? "text-success-600" : "text-gray-300")}
            />
            <span className={satisfied ? "text-gray-700" : "text-gray-500"}>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}
