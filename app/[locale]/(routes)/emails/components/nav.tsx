"use client";

import Link from "next/link";
import { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavProps {
  links: {
    title: string;
    label?: string;
    icon: LucideIcon;
    variant: "default" | "ghost";
    href: string;
  }[];
  /** Icon-only rail for a narrow / collapsed mailbox sidebar. */
  iconOnly?: boolean;
}

/** Mailbox folder links — full labels or compact icon rail. */
export function Nav({ links, iconOnly = false }: NavProps) {
  return (
    <nav className="flex flex-col gap-0.5 px-1 py-1">
      {links.map((link) => {
        const active = link.variant === "default";
        const inner = (
          <Link
            href={link.href}
            prefetch={false}
            className={cn(
              "relative flex h-8 w-full items-center gap-1.5 rounded-md px-1.5 transition-colors",
              iconOnly ? "justify-center px-0" : "justify-center sm:justify-start",
              active
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <link.icon className="h-3.5 w-3.5 shrink-0" />
            {!iconOnly && (
              <span className="hidden min-w-0 flex-1 truncate text-[11px] font-medium sm:inline">
                {link.title}
              </span>
            )}
            {link.label && (
              <span
                className={cn(
                  "min-w-[1rem] rounded-full px-0.5 text-[8px] font-bold leading-4 tabular-nums",
                  iconOnly
                    ? "absolute -right-0.5 -top-0.5"
                    : "absolute -right-0.5 -top-0.5 sm:static sm:ml-auto",
                  active ? "bg-primary-foreground text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                {link.label}
              </span>
            )}
          </Link>
        );

        return (
          <Tooltip key={link.title} delayDuration={0}>
            <TooltipTrigger asChild>{inner}</TooltipTrigger>
            <TooltipContent side="right" className="flex items-center gap-2 text-xs">
              {link.title}
              {link.label && (
                <span className="text-muted-foreground">{link.label}</span>
              )}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </nav>
  );
}
