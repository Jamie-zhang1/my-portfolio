import { WritingDesk } from "@/components/writing-desk";
import type { AppLocale } from "@/i18n/routing";

export const metadata = {title: "ProdDoc AI", robots: { index: false }};

export default async function Page({params}:{params:Promise<{ locale: AppLocale }>}) {
  const { locale } = await params;
  return <WritingDesk locale={locale}/>;
}
