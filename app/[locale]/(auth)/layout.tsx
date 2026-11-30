import { getTranslations } from "next-intl/server";

import "@/app/[locale]/globals.css";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: Props) {
  const params = await props.params;
  const { locale } = params;

  const t = await getTranslations({ locale, namespace: "RootLayout" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

const AuthLayout = async ({ children }: { children: React.ReactNode }) => {
  return (
    <div
      data-auth-shell
      className="flex min-h-dvh w-full flex-col bg-[#040814] text-white lg:h-dvh lg:max-h-dvh lg:overflow-hidden"
    >
      <div className="flex min-h-0 w-full flex-1 lg:h-full lg:overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
