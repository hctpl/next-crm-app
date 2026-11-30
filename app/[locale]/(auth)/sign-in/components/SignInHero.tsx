"use client";

import Image from "next/image";
import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { cn } from "@/lib/utils";
import { SignInTechOrbit } from "./SignInTechOrbit";
import { SignInTechStrip } from "./SignInTechStrip";

type Props = {
  className?: string;
};

export function SignInHero({ className }: Props) {
  return (
    <section
      className={cn(
        "sign-in-hero relative flex h-full min-h-0 w-full shrink-0 flex-col items-center justify-center overflow-hidden px-5 py-6 lg:w-[50%] lg:max-w-[50rem] lg:px-10",
        className
      )}
    >
      <div className="sign-in-hero-grid pointer-events-none absolute inset-0 opacity-35" aria-hidden />
      <div
        className="sign-in-glow-pulse pointer-events-none absolute -left-20 top-[18%] h-56 w-56 rounded-full bg-sky-500/25 blur-3xl"
        aria-hidden
      />
      <div
        className="sign-in-glow-pulse pointer-events-none absolute -right-12 bottom-[15%] h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl [animation-delay:1.4s]"
        aria-hidden
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div className="relative mb-4 flex aspect-square w-[min(78vw,300px)] max-w-[300px] items-center justify-center">
          <SignInTechOrbit />
          <div className="sign-in-logo-float relative z-10 h-[38%] w-[70%]">
            <Image
              src={VENSAI_BRAND.logoPath}
              alt={`${VENSAI_BRAND.companyName} logo`}
              fill
              className="object-contain object-center drop-shadow-[0_12px_40px_rgba(14,165,233,0.4)]"
              sizes="240px"
              priority
              unoptimized
            />
          </div>
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-sky-300/90 sm:text-xs">
          {VENSAI_BRAND.companyName}
        </p>
        <h2 className="mt-2 text-balance text-lg font-semibold tracking-tight text-white sm:text-xl lg:text-2xl">
          {VENSAI_BRAND.tagline}
        </h2>
        <p className="mt-2 hidden text-xs text-slate-300/85 sm:block">{VENSAI_BRAND.servicesLine}</p>

        <SignInTechStrip className="hidden sm:block" />
      </div>
    </section>
  );
}