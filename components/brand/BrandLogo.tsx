"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { getProductName, VENSAI_BRAND } from "@/lib/brand/vensai";

type Props = {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  /** Center the mark inside its frame (e.g. sign-in hero). */
  imagePosition?: "left" | "center";
  /** @deprecated Prefer showWordmark={false} — logo image includes HCTPL wordmark. */
  subtitle?: "workspace" | "tagline" | "none";
};

const sizes = {
  sm: { box: "h-9 w-9", wide: "h-9 w-28", text: "text-sm" },
  md: { box: "h-10 w-10", wide: "h-10 w-32", text: "text-base" },
  lg: { box: "h-14 w-14", wide: "h-24 w-56", text: "text-xl" },
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className,
  imagePosition = "left",
  subtitle = "workspace",
}: Props) {
  const s = sizes[size];
  const product = getProductName();
  const useWideLogo = showWordmark === false || subtitle === "tagline";

  return (
    <div
      className={cn(
        "flex items-center gap-3",
        imagePosition === "center" && "justify-center",
        className
      )}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden bg-transparent",
          useWideLogo ? cn("rounded-lg", s.wide) : cn("rounded-lg ring-1 ring-border/70", s.box)
        )}
      >
        <Image
          src={VENSAI_BRAND.logoPath}
          alt={`${VENSAI_BRAND.companyName} — ${VENSAI_BRAND.legalName}`}
          fill
          className={cn(
            "object-contain",
            imagePosition === "center" ? "object-center" : "object-left"
          )}
          sizes={useWideLogo ? (size === "lg" ? "224px" : "128px") : "40px"}
          priority
          unoptimized
        />
      </div>
      {showWordmark && subtitle !== "tagline" && (
        <div className="min-w-0">
          {subtitle === "workspace" && (
            <>
              <p className={cn("font-semibold tracking-tight text-foreground", s.text)}>
                {VENSAI_BRAND.companyName}
              </p>
              <p className="text-[10px] leading-snug text-muted-foreground">
                {VENSAI_BRAND.legalName}
              </p>
              <p className="sr-only">{product}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}