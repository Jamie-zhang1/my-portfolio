import { works } from "@/data/portfolio";
import { Language, LegacyHash } from "@/components/site-chrome";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params}: {params: Promise<{locale:AppLocale}>}) {
  const {locale} = await params;
  const zh=locale==="zh";
  return <div className="page-width directory">
    <header className="bar"><a href={"/"+locale+"#work"}>← {zh?"返回作品":"Back to work"}</a><Language locale={locale} path="/try"/></header>
    <h1>{zh?"动手试用":"Try the tools"}</h1>
    {works.map((w,i)=><a key={w.slug} href={"/"+locale+"/projects/"+w.slug+"#try"}><small>0{i+1}</small>{w[locale]} ↗</a>)}
    <LegacyHash locale={locale}/>
  </div>;
}
