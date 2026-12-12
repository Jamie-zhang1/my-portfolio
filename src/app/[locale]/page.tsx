import { setRequestLocale } from "next-intl/server";
import { PortfolioHero } from "@/components/home/portfolio-hero";
import { HomeMotion } from "@/components/home/home-motion";
import { Language, LegacyHash, Menu } from "@/components/site-chrome";
import { historyRows, works } from "@/data/portfolio";
import { siteConfig } from "@/data/site-config";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params}: {params: Promise<{locale: AppLocale}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const zh = locale === "zh";
  return <div data-page="home" id="top">
    <a className="skip" href="#work">{zh ? "跳到作品" : "Skip to work"}</a>
    <a className="skip" href="#about">{zh ? "跳到关于我" : "Skip to about"}</a>
    <Language locale={locale}/>
    <div className="opening"><PortfolioHero locale={locale}/></div>
    <div id="work">
      {works.map((item,i) => <section key={item.slug} className="scene" id={item.slug}>
        <div className="scene-layer"><div className="page-width columns">
          <span className="number">0{i+1} <span>/</span> 03</span>
          <h2>
            <a href={"/"+locale+"/projects/"+item.slug} aria-label={zh ? "查看"+item.zh+"详情" : "View "+item.en+" details"}>
              {item[locale]}<svg aria-hidden="true" viewBox="0 0 64 64"><path d="M6 58 58 6M8 6h50v50"/></svg>
            </a>
          </h2>
        </div><div className="trace" aria-hidden="true"><i/><i/></div></div>
      </section>)}
    </div>
    <section id="about">
      <div className="page-width columns">
        <p className="eyebrow"><span aria-hidden="true">✳</span>{zh ? "关于我" : "About me"}</p>
        <div>
          <h2 tabIndex={-1}>{zh ? "你好，我是张江民。" : "Hi, I’m Jamie Zhang."}</h2>
          <p className="intro-line">{zh ? "这里记录我做的 AI 工具，以及它们是怎么一步步做出来的。" : "Here you can try the AI tools I’ve built and see how they came together."}</p>
          <dl id="experience">{historyRows[locale].map(([date, role])=><div key={date}><dt>{date}</dt><dd>{role}</dd></div>)}</dl>
          <div id="contact">
            <a href={"/"+locale+siteConfig.resume}>{zh ? "查看简历" : "Résumé"} ↗</a>
            <a href={"mailto:"+siteConfig.email}>{zh ? "发邮件" : "Email"} ↗</a>
            <a href={siteConfig.github}>GitHub ↗</a>
            <span>{siteConfig.email}</span>
          </div>
        </div>
      </div>
    </section>
    <Menu locale={locale}/>
    <HomeMotion/>
    <LegacyHash locale={locale}/>
  </div>;
}
