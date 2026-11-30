import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { getAppName } from "@/lib/app-name";
import { LoginComponent } from "./components/LoginComponent";
import { SignInHero } from "./components/SignInHero";

const SignInPage = async () => {
  const product = getAppName();

  return (
    <main className="flex h-dvh max-h-dvh w-full flex-col overflow-hidden bg-[#070d1b] text-white lg:flex-row">
      <SignInHero className="max-h-[38dvh] lg:max-h-none lg:h-full" />
      <div
        className="flex h-full min-h-0 flex-1 flex-col overflow-hidden border-t border-slate-800/80 lg:border-l lg:border-t-0"
        style={{ backgroundColor: VENSAI_BRAND.colors.navy }}
      >
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-5 py-4 sm:px-8 lg:px-12">
          <p className="mb-1 text-center text-xs font-medium uppercase tracking-[0.2em] text-sky-400/90">
            Sign in
          </p>
          <h1 className="mb-4 text-center text-xl font-semibold tracking-tight text-slate-100 sm:mb-5 sm:text-2xl">
            {product}
          </h1>
          <LoginComponent compact />
        </div>
        <footer className="shrink-0 flex flex-col gap-1 border-t border-slate-800 px-5 py-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span>VenSai CRM. V 1.0</span>
          <span>
            <strong className="text-slate-300">Hari Cournicopia Tech Pvt.Ltd</strong>
          </span>
        </footer>
      </div>
    </main>
  );
};

export default SignInPage;