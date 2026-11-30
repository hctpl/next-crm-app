import type { ReactNode } from "react";

export type TechStackItem = {
  name: string;
  accent: string;
  icon: ReactNode;
};

export const TECH_STACK_ROW_1: TechStackItem[] = [
  {
    name: "Node.js",
    accent: "#5FA04E",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <path
          d="M12 2.2 20.5 7.1v9.8L12 21.8 3.5 16.9V7.1L12 2.2Z"
          stroke="#5FA04E"
          strokeWidth="1.8"
          fill="#5FA04E"
          fillOpacity="0.14"
        />
        <path
          d="M9.4 14.2c0 1 .7 1.6 1.9 1.6 1.1 0 1.8-.6 1.8-1.5 0-.8-.5-1.2-1.7-1.5l-.6-.1c-.7-.2-1-.4-1-.9 0-.5.5-.9 1.2-.9.7 0 1.2.3 1.3.9h1.2c-.1-1.2-1.1-2-2.5-2-1.4 0-2.4.8-2.4 2 0 1 .6 1.6 1.8 1.9l.6.1c.7.2 1 .4 1 .9 0 .5-.4.8-1.1.8-.8 0-1.3-.3-1.4-1H9.4Z"
          fill="#76C45E"
        />
      </svg>
    ),
  },
  {
    name: "React",
    accent: "#61DAFB",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.5" />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.8"
          stroke="#61DAFB"
          strokeWidth="1.5"
          transform="rotate(60 12 12)"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="3.8"
          stroke="#61DAFB"
          strokeWidth="1.5"
          transform="rotate(120 12 12)"
        />
      </svg>
    ),
  },
  {
    name: "Next.js",
    accent: "#F8FAFC",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="9.5" fill="#F8FAFC" />
        <path
          d="M8.7 16V8.4l7.6 9.8M15.3 8.4v4.4"
          stroke="#0B1120"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "TypeScript",
    accent: "#3178C6",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#3178C6" />
        <path
          d="M7.2 10.6h4.4m-2.2 0v6.2M16.9 11.4c-.4-.5-1-.8-1.7-.8-1 0-1.7.5-1.7 1.3 0 .8.5 1.1 1.6 1.4.9.3 1.9.6 1.9 1.8 0 1.2-1 1.9-2.3 1.9-1 0-1.8-.3-2.3-1"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Flutter",
    accent: "#38BDF8",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <path d="M13.6 2.5 4.2 11.9l2.9 2.9L19.4 2.5h-5.8Z" fill="#54C5F8" />
        <path d="m13.6 11.1-5 5 2.9 2.9 7.9-7.9h-5.8Z" fill="#29B6F6" />
        <path d="m11.5 19 2.1 2.1h5.8l-5-5-2.9 2.9Z" fill="#0288D1" />
      </svg>
    ),
  },
];

export const TECH_STACK_ROW_2: TechStackItem[] = [
  {
    name: "PostgreSQL",
    accent: "#60A5FA",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <ellipse cx="12" cy="6.2" rx="7.2" ry="3" stroke="#60A5FA" strokeWidth="1.7" fill="#60A5FA" fillOpacity="0.16" />
        <path d="M4.8 6.2v11.6c0 1.7 3.2 3 7.2 3s7.2-1.3 7.2-3V6.2" stroke="#60A5FA" strokeWidth="1.7" />
        <path d="M4.8 12c0 1.7 3.2 3 7.2 3s7.2-1.3 7.2-3" stroke="#60A5FA" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    name: "Prisma",
    accent: "#A5B4FC",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <path
          d="M11.6 2.6 4.7 16.3a1 1 0 0 0 .4 1.3l5.7 3.6a1.1 1.1 0 0 0 1 .1l7.1-2.5a1 1 0 0 0 .6-1.3L13.1 2.7a.8.8 0 0 0-1.5-.1Z"
          stroke="#A5B4FC"
          strokeWidth="1.6"
          fill="#A5B4FC"
          fillOpacity="0.14"
        />
        <path d="M12.3 3.4 11.4 20.8" stroke="#C7D2FE" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    name: "Docker",
    accent: "#38BDF8",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <rect x="6" y="9" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
        <rect x="9.6" y="9" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
        <rect x="13.2" y="9" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
        <rect x="9.6" y="5.8" width="2.8" height="2.4" rx="0.4" fill="#38BDF8" />
        <path
          d="M3.5 13h14.2c1.2-.2 2.2-.8 2.8-1.6.5.9.5 2.1-.2 3.1-1.3 2.4-4 4-8.3 4-5.2 0-8.5-2.1-8.5-5.5Z"
          fill="#0EA5E9"
          fillOpacity="0.85"
        />
      </svg>
    ),
  },
  {
    name: "Python",
    accent: "#FACC15",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <path
          d="M12 3c-3.1 0-3 1.4-3 1.4v2.1h3.5v.8H7.2S4.5 7 4.5 10.6c0 3.5 2.3 3.4 2.3 3.4h1.4v-2c0-1.6 1.4-2.5 2.9-2.5h3.5c1.2 0 2.1-1 2.1-2.1V5.2S17 3 12 3Z"
          fill="#3B82F6"
        />
        <path
          d="M12 21c3.1 0 3-1.4 3-1.4v-2.1h-3.5v-.8h5.3s2.7.3 2.7-3.3c0-3.5-2.3-3.4-2.3-3.4h-1.4v2c0 1.6-1.4 2.5-2.9 2.5H9.4c-1.2 0-2.1 1-2.1 2.1v2.2S7 21 12 21Z"
          fill="#FACC15"
        />
        <circle cx="10.2" cy="5.2" r="0.7" fill="#0B1120" />
        <circle cx="13.8" cy="18.8" r="0.7" fill="#0B1120" />
      </svg>
    ),
  },
  {
    name: "Cloud & AWS",
    accent: "#FB923C",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" aria-hidden>
        <path
          d="M6.8 16.5h10.5a3.7 3.7 0 0 0 .6-7.3 5.2 5.2 0 0 0-10-1.4A4.1 4.1 0 0 0 6.8 16.5Z"
          stroke="#FB923C"
          strokeWidth="1.6"
          fill="#FB923C"
          fillOpacity="0.14"
        />
        <path
          d="M6.2 19.2c3.5 1.8 8.2 1.8 11.8-.2m0 0-1.6-.4m1.6.4-.5 1.5"
          stroke="#FDBA74"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];
