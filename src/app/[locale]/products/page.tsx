import { PortfolioLink } from "@/components/portfolio-navigation";
import { works } from "@/data/portfolio";
import { Language, LegacyHash } from "@/components/site-chrome";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params}: {params: Promise<{locale:AppLocale}>}) {
  const {locale} = await params;
  const zh=locale==="zh";
  return <div className="page-width directory">
    <header className="bar"><PortfolioLink href={"/"+locale+"#work"}>← {zh?"返回作品":"Back to work"}</PortfolioLink><Language locale={locale} path="/products"/></header>
    <h1>{zh?"作品":"Work"}</h1>
    {works.map((w,i)=><PortfolioLink key={w.slug} href={"/"+locale+"/projects/"+w.slug+""}><small>0{i+1}</small>{w[locale]} ↗</PortfolioLink>)}
    <LegacyHash locale={locale}/>
  </div>;
}
