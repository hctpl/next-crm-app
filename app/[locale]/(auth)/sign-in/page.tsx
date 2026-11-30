import Image from "next/image";
import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { getAppName } from "@/lib/app-name";
import { LoginComponent } from "./components/LoginComponent";
import { SignInHero } from "./components/SignInHero";

const SignInPage = async () => {
  const product = getAppName();

  return (
    <main className="flex min-h-dvh w-full flex-col bg-[#040814] text-white lg:h-dvh lg:max-h-dvh lg:flex-row lg:overflow-hidden">
      <SignInHero className="hidden lg:flex" />
      <div className="relative flex min-h-dvh flex-1 flex-col overflow-hidden bg-[#0a1020] lg:h-full lg:min-h-0 lg:border-l lg:border-white/[0.07]">
        {/* Subtle radial accent behind login card */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/[0.06] blur-[100px]"
          aria-hidden
        />

        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-8 sm:px-10">
          <div className="relative mb-5 h-16 w-16 lg:hidden">
            <Image
              src={VENSAI_BRAND.logoPath}
              alt={`${VENSAI_BRAND.companyName} logo`}
              fill
              className="object-contain object-center"
              sizes="64px"
              priority
              unoptimized
            />
          </div>
          <p className="mb-1.5 text-center text-xs font-semibold uppercase tracking-[0.24em] text-sky-400">
            Sign in
          </p>
          <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {product}
          </h1>
          <LoginComponent compact />
        </div>

        <footer className="relative z-10 flex shrink-0 flex-col items-center justify-between gap-1 border-t border-white/[0.07] px-6 py-4 text-xs text-slate-400 sm:flex-row sm:px-10">
          <span>VenSai CRM. V 1.0</span>
          <strong className="font-medium text-slate-300">
            {VENSAI_BRAND.legalName}
          </strong>
        </footer>
      </div>
    </main>
  );
};

export default SignInPage;
