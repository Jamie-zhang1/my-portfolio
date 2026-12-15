import { PortfolioLink } from "@/components/portfolio-navigation";
import Image from "next/image";
import type { AppLocale } from "@/i18n/routing";

export function PortfolioHero({locale}: {locale: AppLocale}) {
  const zh = locale === "zh";
  return <header className="intro" aria-labelledby="name">
    <div className="film" aria-hidden="true" />
    <h1 id="name" tabIndex={-1}>JAMIE ZHANG</h1>
    <canvas aria-hidden="true" />
    <div className="portrait">
      <Image src="/images/portfolio/jamie-hero-cutout-v9.png" alt="Jamie Zhang portrait" fill
        sizes="(max-width: 767px) 100vw, 46vw" preload quality={95}/>
    </div>
    <p className="intro-left">{zh ? "中国政法大学逻辑学" : "Logic, China University of Political Science and Law"}</p>
    <p className="intro-right">{zh ? "个人作品集" : "Personal portfolio"}</p>
    <p className="intro-note">{zh ? <>中国政法大学逻辑学<wbr/>个人作品集</> : "Logic at CUPL · Personal portfolio"}</p>
    <PortfolioLink className="skip-intro" href="#work" aria-label={zh ? "跳到作品" : "Skip to work"}>
      <span>{zh ? "滚动查看作品" : "Scroll to explore"}</span>↓
    </PortfolioLink>
  </header>;
}
