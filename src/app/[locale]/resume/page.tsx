import { Language } from "@/components/site-chrome";
import { works,historyRows } from "@/data/portfolio";
import { siteConfig } from "@/data/site-config";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params}: {params: Promise<{locale:AppLocale}>}) {
  const {locale}=await params;
  const zh=locale==="zh";
  return <article className="page-width resume">
    <header className="bar"><a href={"/"+locale+"#about"}>← {zh?"关于我":"About me"}</a><Language locale={locale} path="/resume"/></header>
    <h1>{zh?"张江民":"Jamie Zhang"}</h1>
    <p><a href={"mailto:"+siteConfig.email}>{siteConfig.email}</a> · <a href={siteConfig.github}>GitHub ↗</a></p>
    <h2>{zh?"教育与实践":"Education and experience"}</h2>
    <dl>{historyRows[locale].map(([date,role])=><div key={date}><dt>{date}</dt><dd>{role}</dd></div>)}</dl>
    <h2>{zh?"个人项目":"Selected projects"}</h2>
    {works.map(w=><section key={w.slug}><h3><a href={"/"+locale+"/projects/"+w.slug}>{w[locale]} ↗</a></h3><p>{w.summary[locale]}</p></section>)}
  </article>;
}
