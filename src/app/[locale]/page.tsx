import { PortfolioLink } from "@/components/portfolio-navigation";
import { setRequestLocale } from "next-intl/server";
import { PortfolioHero } from "@/components/home/portfolio-hero";
import { HomeMotion } from "@/components/home/home-motion";
import { Language, LegacyHash, Menu } from "@/components/site-chrome";
import { works } from "@/data/portfolio";
import { siteConfig } from "@/data/site-config";
import type { AppLocale } from "@/i18n/routing";

export default async function Page({params}: {params: Promise<{locale: AppLocale}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const zh = locale === "zh";
  return <div data-page="home" id="top">
    <PortfolioLink className="skip" href="#work">{zh ? "跳到作品" : "Skip to work"}</PortfolioLink>
    <PortfolioLink className="skip" href="#about">{zh ? "跳到关于我" : "Skip to about"}</PortfolioLink>
    <Language locale={locale}/>
    <div className="opening"><PortfolioHero locale={locale}/></div>
    <div id="work">
      {works.map((item,i) => <section key={item.slug} className="scene" id={item.slug}>
        <div className="scene-layer"><div className="page-width columns">
          <span className="number" aria-hidden="true">0{i+1} <span>/</span> 03</span>
          <div className="work-intro">
            <h2 aria-labelledby={item.slug+"-name"}>
              <PortfolioLink className="work-link" href={"/"+locale+"/projects/"+item.slug}
                aria-label={zh ? "查看"+item[locale]+"的介绍" : "View "+item[locale]+" project"} aria-describedby={item.slug+"-what "+item.slug+"-guide"}>
                <span className="work-name" id={item.slug+"-name"}>
                  <span>{item[locale]}</span>
                  <svg aria-hidden="true" viewBox="0 0 64 64"><path d="M6 58 58 6M8 6h50v50"/></svg>
                </span>
                <span className="copy">
                  <span id={item.slug+"-what"} className="teaser">{item.teaser[locale]}</span>
                  <span id={item.slug+"-guide"} className="guide">{item.guide[locale]}</span>
                </span>
                <span className="work-open">{zh ? "查看介绍" : "View project"} <span aria-hidden="true">→</span></span>
              </PortfolioLink>
            </h2>
          </div>
        </div><div className="trace" aria-hidden="true"><i/><i/></div></div>
      </section>)}
    </div>
    <section id="about">
      <div className="page-width columns">
        <p className="eyebrow"><span aria-hidden="true">✳</span>{zh ? "关于我" : "About me"}</p>
        <div>
          <h2 tabIndex={-1}>{zh ? "你好，我是张江民。" : "Hi, I’m Jamie Zhang."}</h2>
          <p className="intro-line">{zh ? "想给你看看我做的几个 AI 工具，也聊聊它们是怎么来的。" : "Here you can try the AI tools I’ve built and see how they came together."}</p>
          <div id="contact">
            <PortfolioLink id="experience" href={"/"+locale+"/resume"}>{zh ? "查看简历" : "View résumé"} ↗</PortfolioLink>
            <PortfolioLink href={siteConfig.github}>GitHub ↗</PortfolioLink>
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
