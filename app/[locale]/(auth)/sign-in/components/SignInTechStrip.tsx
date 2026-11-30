"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { SIGN_IN_TECH_STACK, techIconUrl } from "./sign-in-tech-stack";

type Props = { className?: string };

export function SignInTechStrip({ className }: Props) {
  const items = [...SIGN_IN_TECH_STACK, ...SIGN_IN_TECH_STACK];

  return (
    <div
      className={cn(
        "sign-in-marquee mt-6 w-full max-w-sm overflow-hidden mask-fade-x lg:mt-5",
        className
      )}
    >
      <div className="sign-in-marquee-track flex w-max items-center gap-4">
        {items.map((tech, i) => (
          <div
            key={`${tech.slug}-${i}`}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 backdrop-blur-sm"
            title={tech.name}
          >
            <Image
              src={techIconUrl(tech.slug, tech.color)}
              alt=""
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
              unoptimized
            />
            <span className="text-xs font-medium text-slate-200">{tech.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}