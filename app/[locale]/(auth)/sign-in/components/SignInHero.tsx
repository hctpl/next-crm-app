"use client";

import Image from "next/image";
import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { cn } from "@/lib/utils";
import {
  TECH_STACK_ROW_1,
  TECH_STACK_ROW_2,
  type TechStackItem,
} from "./SignInTechIcons";

type Props = {
  className?: string;
};

function TechMarqueeRow({
  items,
  reverse = false,
}: {
  items: TechStackItem[];
  reverse?: boolean;
}) {
  const track = [...items, ...items, ...items];

  return (
    <div className="sign-in-marquee-mask w-full overflow-hidden">
      <div
        className={cn(
          "flex w-max items-center gap-2.5 py-1",
          reverse ? "sign-in-marquee-right" : "sign-in-marquee-left"
        )}
      >
        {track.map((tech, idx) => (
          <div
            key={`${tech.name}-${idx}`}
            className="flex shrink-0 items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md transition-colors hover:border-sky-400/30 hover:bg-white/[0.07]"
          >
            {tech.icon}
            <span className="text-xs font-medium tracking-tight text-slate-200">
              {tech.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SignInHero({ className }: Props) {
  return (
    <section
      className={cn(
        "sign-in-hero relative flex min-h-0 w-full shrink-0 flex-col items-center justify-between overflow-hidden px-6 py-7 sm:px-10 lg:h-full lg:w-[52%] lg:py-10",
        className
      )}
    >
      {/* Subtle animated dot grid */}
      <div
        className="sign-in-hero-dots pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      />

      {/* Ambient soft glows */}
      <div
        className="sign-in-glow-pulse pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-sky-500/20 blur-[90px]"
        aria-hidden
      />
      <div
        className="sign-in-glow-pulse pointer-events-none absolute -right-20 bottom-1/4 h-72 w-72 rounded-full bg-cyan-400/15 blur-[90px]"
        style={{ animationDelay: "2s" }}
        aria-hidden
      />

      {/* Top subtle status pill */}
      <div className="relative z-10 flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/[0.07] px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-sky-300/95 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8] animate-pulse" />
        <span>Enterprise Digital Engineering</span>
      </div>

      {/* Center brand showcase */}
      <div className="relative z-10 my-auto flex flex-col items-center py-4 text-center">
        {/* Centered HCTPL Logo with subtle concentric radar rings */}
        <div className="relative mb-6 flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
          {/* Outer slow-rotating ring with subtle glowing nodes */}
          <div
            className="sign-in-ring-spin pointer-events-none absolute inset-0 rounded-full border border-sky-400/15"
            aria-hidden
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cyan-300/80 shadow-[0_0_8px_#67e8f9]" />
          </div>

          {/* Inner counter-rotating dashed ring */}
          <div
            className="sign-in-ring-spin-reverse pointer-events-none absolute inset-4 rounded-full border border-dashed border-sky-300/15"
            aria-hidden
          />

          {/* Soft halo directly behind logo */}
          <div
            className="pointer-events-none absolute inset-8 rounded-full bg-sky-500/15 blur-xl"
            aria-hidden
          />

          {/* Crisp centered logo — fixed in the middle of the rings (no motion) */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="relative h-40 w-40 sm:h-48 sm:w-48">
              <Image
                src={VENSAI_BRAND.logoPath}
                alt={`${VENSAI_BRAND.companyName} logo`}
                fill
                className="object-contain object-center drop-shadow-[0_10px_28px_rgba(14,165,233,0.45)]"
                sizes="192px"
                priority
                unoptimized
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-sky-400/90">
          {VENSAI_BRAND.companyName}
        </p>
        <h2 className="mt-2.5 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {VENSAI_BRAND.legalName}
        </h2>
        <p className="mt-2.5 text-xs tracking-[0.14em] text-slate-400 sm:text-sm">
          {VENSAI_BRAND.servicesLine}
        </p>
      </div>

      {/* Bottom clean dual-row tech stack marquee */}
      <div className="relative z-10 w-full max-w-lg space-y-2">
        <p className="text-center text-[10px] font-medium uppercase tracking-[0.26em] text-slate-500">
          Powered by modern tech stack
        </p>
        <div className="space-y-2">
          <TechMarqueeRow items={TECH_STACK_ROW_1} />
          <TechMarqueeRow items={TECH_STACK_ROW_2} reverse />
        </div>
      </div>
    </section>
  );
}
