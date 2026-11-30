import Link from "next/link";
import { cn } from "@/lib/utils";
import { SIZES, VARIANTS, type ButtonSize, type ButtonVariant } from "./button";

interface ButtonLinkProps extends React.ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Anchor styled identically to <Button> — avoids nesting a link inside a button. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg font-semibold",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}