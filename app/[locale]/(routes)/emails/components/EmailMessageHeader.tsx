"use client";

import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatWhen(sentAt: Date | string | null | undefined) {
  if (!sentAt) return "";
  const d = sentAt instanceof Date ? sentAt : new Date(sentAt);
  if (Number.isNaN(d.getTime())) return "";
  return format(d, "MMM d, h:mm a");
}

type Props = {
  subject: string;
  fromName?: string | null;
  fromEmail?: string | null;
  sentAt?: Date | string | null;
  toLabel?: string;
  isUnread?: boolean;
  attachmentCount?: number;
  className?: string;
};

/** Compact header — keeps vertical space for the message body. */
export function EmailMessageHeader({
  subject,
  fromName,
  fromEmail,
  sentAt,
  toLabel,
  isUnread,
  attachmentCount = 0,
  className,
}: Props) {
  const displayName = fromName?.trim() || fromEmail?.split("@")[0] || "Sender";
  const when = formatWhen(sentAt ?? null);

  return (
    <header
      className={cn(
        "shrink-0 border-b border-border/40 bg-background/90 px-3 py-2 sm:px-4",
        className
      )}
    >
      <div className="flex items-start gap-2">
        <Avatar className="mt-0.5 h-8 w-8 shrink-0 border border-border/50">
          <AvatarFallback className="bg-primary/10 text-[10px] font-semibold text-primary">
            {initials(displayName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-0.5">
          <h1 className="line-clamp-2 text-sm font-semibold leading-snug tracking-tight text-foreground">
            {subject || "(no subject)"}
          </h1>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/90">{displayName}</span>
            {fromEmail && (
              <span className="truncate max-w-[min(100%,14rem)]">&lt;{fromEmail}&gt;</span>
            )}
            {toLabel && (
              <span className="truncate">
                → <span className="text-foreground/75">{toLabel}</span>
              </span>
            )}
            {when && (
              <time className="ml-auto shrink-0 tabular-nums" dateTime={String(sentAt ?? "")}>
                {when}
              </time>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {isUnread && (
            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-primary">
              New
            </span>
          )}
          {attachmentCount > 0 && (
            <span className="text-[10px] tabular-nums text-muted-foreground">
              {attachmentCount} attach.
            </span>
          )}
        </div>
      </div>
    </header>
  );
}