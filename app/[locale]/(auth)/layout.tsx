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
    <div className="flex min-h-screen w-full flex-col bg-[#070d1b] text-white">
      <div className="flex min-h-screen w-full flex-1 overflow-hidden">{children}</div>
    </div>
  );
};

export default AuthLayout;