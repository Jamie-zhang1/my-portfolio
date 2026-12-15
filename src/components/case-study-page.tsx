import { PortfolioLink } from "@/components/portfolio-navigation";
import { Language } from "./site-chrome";
import { ProductDemo } from "./product-demo";
import { ProductTrial } from "./product-trial";
import { ProductEntry } from "./product-entry";
import { StoryComparison } from "./story-comparison";
import { works, type Slug } from "@/data/portfolio";
import type { AppLocale } from "@/i18n/routing";
import { stories } from "@/data/stories";

export function CaseStudyPage({slug,locale}:{slug:Slug;locale:AppLocale}) {
  const zh=locale==="zh";
  const i=works.findIndex(w=>w.slug===slug);
  const item=works[i],next=works[i+1];
  const back="/"+locale+"#"+slug;
  const story=stories[slug][locale];
  return <article className="product">
    <div className="page-width">
      <header className="bar">
        <PortfolioLink href={back}>← {zh?"返回作品":"Back to work"}</PortfolioLink>
        <Language locale={locale} path={"/projects/"+slug}/>
      </header>
      <div className="product-title">
        <div>
          <h1>{item[locale]}</h1>
          <p>{item.summary[locale]}</p>
        </div>
        <nav>
          <ProductEntry slug={slug} locale={locale}/>
          <PortfolioLink className="under" href="#try">{zh?"试试示例":"Try an example"} ↓</PortfolioLink>
          <PortfolioLink className="under" href="#process">{zh?"制作过程":"Making of"}</PortfolioLink>
        </nav>
      </div>
    </div>
    <ProductDemo slug={slug} locale={locale}/>
    <ProductTrial slug={slug} locale={locale}/>
    <section className="process page-width" id="process">
      <p className="eyebrow">0{i+1}　/　{zh?"制作过程":"Making of"}</p>
      <h2>{story.title}</h2>
      <p>{story.intro}</p>
      <h3>{story.decision}</h3>
      <p>{story.reason}</p>
      <StoryComparison locale={locale} comparison={story.comparison} caption={story.caption}/>
      <h3>{story.test}</h3><p>{story.method}</p>
      <p>{story.next}</p>
      <div className="story-actions">
        <ProductEntry slug={slug} locale={locale}/>
        <PortfolioLink className="under" href="#try">{zh?"回到示例 ↑":"Back to the example ↑"}</PortfolioLink>
      </div>
      <div className="sources">
        <span>{stories[slug].tools}</span>
        {stories[slug].links.map(([href,cn,en])=><PortfolioLink className="under" href={href} key={href}>{zh?cn:en} ↗</PortfolioLink>)}
      </div>
    </section>
    <footer className="page-width bar">
      <PortfolioLink href={back}>← {zh?"返回作品":"Back to work"}</PortfolioLink>
      {next?<PortfolioLink href={"/"+locale+"/projects/"+next.slug}>{zh?"下一款":"Next"}　{next[locale]} ↗</PortfolioLink>:
        <PortfolioLink href={"/"+locale+"#about"}>{zh?"关于我":"About me"} ↗</PortfolioLink>}
    </footer>
  </article>;
}
