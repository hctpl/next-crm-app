"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { cn } from "@/lib/utils";

const TECH_STACK = [
  { name: "Node.js", accent: "#4ade80" },
  { name: "React", accent: "#22d3ee" },
  { name: "Next.js", accent: "#e2e8f0" },
  { name: "TypeScript", accent: "#60a5fa" },
  { name: "Flutter", accent: "#38bdf8" },
  { name: "PostgreSQL", accent: "#93c5fd" },
  { name: "Prisma", accent: "#a5b4fc" },
  { name: "AWS", accent: "#fbbf24" },
] as const;

type Props = {
  className?: string;
};

export function SignInHero({ className }: Props) {
  return (
    <section
      className={cn(
        "sign-in-hero relative flex min-h-[min(42vh,420px)] w-full flex-col items-center justify-center overflow-hidden px-6 py-12 lg:min-h-screen lg:w-[52%] lg:max-w-[52rem] lg:py-16",
        className
      )}
    >
      <div className="sign-in-hero-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl sign-in-glow-pulse"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-1/4 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl sign-in-glow-pulse [animation-delay:1.2s]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-600/10 blur-2xl"
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        <div className="relative mb-8 flex h-52 w-full items-center justify-center sm:h-60">
          <div
            className="sign-in-orbit-ring pointer-events-none absolute inset-0 mx-auto aspect-square max-h-full max-w-[min(100%,280px)]"
            aria-hidden
          >
            {TECH_STACK.map((tech, index) => (
              <span
                key={tech.name}
                className="sign-in-orbit-node"
                style={
                  {
                    "--orbit-index": index,
                    "--orbit-total": TECH_STACK.length,
                    "--orbit-accent": tech.accent,
                  } as CSSProperties
                }
              >
                {tech.name}
              </span>
            ))}
          </div>
          <div className="relative h-36 w-64 sm:h-44 sm:w-80">
            <Image
              src={VENSAI_BRAND.logoPath}
              alt={`${VENSAI_BRAND.companyName} logo`}
              fill
              className="object-contain object-center drop-shadow-[0_8px_32px_rgba(14,165,233,0.35)]"
              sizes="(max-width: 768px) 256px, 320px"
              priority
              unoptimized
            />
          </div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-300/90">
          {VENSAI_BRAND.companyName}
        </p>
        <h2 className="mt-3 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {VENSAI_BRAND.tagline}
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/90">
          {VENSAI_BRAND.servicesLine}
        </p>

        <motionlessStackMarquee />
      </div>
    </section>
  );
}

/** Static row for reduced motion; animated marquee otherwise. */
function motionlessStackMarquee() {
  return (
    <div className="sign-in-marquee mt-10 w-full max-w-md overflow-hidden mask-fade-x">
      <div className="sign-in-marquee-track flex w-max gap-3">
        {[...TECH_STACK, ...TECH_STACK].map((tech, i) => (
          <span
            key={`${tech.name}-${i}`}
            className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-sm"
          >
            {tech.name}
          </span>
        ))}
      </div>
    </div>
  );
}