"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Minimal wrapper — full width, little padding so the body uses the pane. */
export function EmailReadCanvas({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full min-w-0 px-2 py-2 sm:px-3 sm:py-2.5", className)}>{children}</div>
  );
}

export function EmailBodyCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full min-w-0 overflow-x-auto overflow-y-visible rounded-md border border-border/40 bg-white text-zinc-900 shadow-sm dark:border-border/50",
        className
      )}
    >
      {children}
    </div>
  );
}