import { VENSAI_BRAND } from "@/lib/brand/vensai";
import { getAppName } from "@/lib/app-name";
import { LoginComponent } from "./components/LoginComponent";
import { SignInHero } from "./components/SignInHero";

const SignInPage = async () => {
  const product = getAppName();

  return (
    <main className="flex min-h-screen w-full flex-col bg-[#070d1b] text-white lg:flex-row">
      <SignInHero />
      <div
        className="flex min-h-0 flex-1 flex-col border-t border-slate-800/80 lg:min-h-screen lg:border-l lg:border-t-0"
        style={{ backgroundColor: VENSAI_BRAND.colors.navy }}
      >
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
          <p className="mb-2 text-center text-sm font-medium uppercase tracking-[0.2em] text-sky-400/90">
            Sign in
          </p>
          <h1 className="mb-8 text-center text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            {product}
          </h1>
          <LoginComponent />
        </div>
        <footer className="flex flex-col gap-2 border-t border-slate-800 px-6 py-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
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