"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { SIGN_IN_TECH_STACK, techIconUrl } from "./sign-in-tech-stack";

const ORBIT_SECONDS = 42;

export function SignInTechOrbit() {
  const n = SIGN_IN_TECH_STACK.length;

  return (
    <div
      className="sign-in-orbit-stage pointer-events-none absolute inset-0 mx-auto aspect-square w-[min(92vw,320px)] max-w-[320px]"
      style={{ "--orbit-duration": `${ORBIT_SECONDS}s` } as CSSProperties}
      aria-hidden
    >
      <div className="sign-in-orbit-spinner absolute inset-0">
        {SIGN_IN_TECH_STACK.map((tech, index) => {
          const angle = (360 / n) * index;
          return (
            <div
              key={tech.slug}
              className="sign-in-orbit-arm"
              style={{ transform: `rotate(${angle}deg) translateY(calc(-1 * var(--orbit-radius)))` }}
            >
              <div className="sign-in-orbit-upright">
              <div className="sign-in-orbit-badge">
                <span className="sign-in-orbit-icon-wrap">
                  <Image
                    src={techIconUrl(tech.slug, tech.color)}
                    alt=""
                    width={22}
                    height={22}
                    className="h-[22px] w-[22px] object-contain"
                    unoptimized
                  />
                </span>
                <span className="sign-in-orbit-label">{tech.name}</span>
              </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}