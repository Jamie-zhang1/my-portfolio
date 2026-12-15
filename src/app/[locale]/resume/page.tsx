import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PortfolioLink } from "@/components/portfolio-navigation";
import { Language } from "@/components/site-chrome";
import { historyRows, works } from "@/data/portfolio";
import { siteConfig } from "@/data/site-config";
import type { AppLocale } from "@/i18n/routing";
import { localizedAlternates } from "@/lib/seo";

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "zh" ? "张江民的简历" : "Résumé",
    description: locale === "zh" ? "张江民的教育背景、实习经历和个人 AI 项目。" : "Jamie Zhang’s education, experience and independent AI projects.",
    alternates: localizedAlternates(locale, "/resume"),
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zh = locale === "zh";
  return <article className="page-width resume">
    <header className="bar">
      <PortfolioLink href={"/"+locale+"#about"}>← {zh ? "关于我" : "About me"}</PortfolioLink>
      <Language locale={locale} path="/resume"/>
    </header>
    <div className="resume-heading">
      <h1>{zh ? "张江民" : siteConfig.name}</h1>
      <address>
        <a href={"mailto:"+siteConfig.email}>{siteConfig.email}</a>
        <PortfolioLink href={siteConfig.github}>GitHub ↗</PortfolioLink>
      </address>
    </div>
    <section id="experience">
      <h2>{zh ? "教育与实践" : "Education and experience"}</h2>
      <dl>{historyRows[locale].map(([date, role]) => (
        <div key={date}><dt>{date}</dt><dd>{role}</dd></div>
      ))}</dl>
    </section>
    <section className="resume-projects">
      <h2>{zh ? "个人项目" : "Selected projects"}</h2>
      {works.map(work => <div key={work.slug}>
        <h3><PortfolioLink href={"/"+locale+"/projects/"+work.slug}>{work[locale]} ↗</PortfolioLink></h3>
        <p>{work.resume[locale]}</p>
      </div>)}
    </section>
  </article>;
}
