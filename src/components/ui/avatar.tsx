import { cn } from "@/lib/utils";

interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  tone?: "navy" | "blue";
}

const SIZES = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function Avatar({ initials, size = "md", className, tone = "navy" }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold",
        tone === "navy" ? "bg-navy-700 text-white" : "bg-blue-100 text-blue-700",
        SIZES[size],
        className
      )}
    >
      {initials}
    </span>
  );
}