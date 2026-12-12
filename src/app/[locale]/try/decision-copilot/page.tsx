import { redirect } from "next/navigation";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params,searchParams}: {params:Promise<{locale:AppLocale}>;searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const {locale} = await params;
  const query = new URLSearchParams();
  for (const [key,value] of Object.entries(await searchParams)) {
    if (value) for (const entry of [value].flat()) query.append(key,entry);
  }
  redirect("/"+locale+"/projects/ai-decision-copilot"+(query.size?"?"+query:"") + "#try");
}
