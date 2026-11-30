"use client";

import { forwardRef } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchInputProps extends React.ComponentPropsWithoutRef<"input"> {
  onClear?: () => void;
  wrapperClassName?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput({ className, wrapperClassName, ...props }, ref) {
    return (
      <div className={cn("relative", wrapperClassName)}>
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        />
        <input
          ref={ref}
          type="search"
          className={cn(
            "h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm text-navy-900",
            "placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brass-500/30 focus:border-navy-700",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);