import { Language } from "./site-chrome";
import { ProductDemo } from "./product-demo";
import { ProductTrial } from "./product-trial";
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
        <a href={back}>← {zh?"返回作品":"Back to work"}</a>
        <Language locale={locale} path={"/projects/"+slug}/>
      </header>
      <div className="product-title">
        <div><h1>{item[locale]}</h1><p>{item.summary[locale]}</p></div>
        <nav>
          <a className="under" href="#demo">{zh?"演示":"Demo"}</a>
          <a className="under" href="#process">{zh?"制作过程":"Making of"}</a>
          <a className="primary" href="#try">{zh?"动手试用":"Try it"} ↓</a>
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
      <figure>
        {story.comparison.map(([label,text])=><div key={label}><small>{label}</small><p>{text}</p></div>)}
        <figcaption>{story.caption}</figcaption>
      </figure>
      <h3>{story.test}</h3><p>{story.method}</p>
      <p>{story.next}</p>
      <a className="under" href="#try">{zh?"回到样例验证 ↑":"Check the example ↑"}</a>
      <div className="sources">
        <span>{stories[slug].tools}</span>
        {stories[slug].links.map(([href,cn,en])=><a className="under" href={href} key={href}>{zh?cn:en} ↗</a>)}
      </div>
    </section>
    <footer className="page-width bar">
      <a href={back}>← {zh?"返回作品":"Back to work"}</a>
      {next?<a href={"/"+locale+"/projects/"+next.slug}>{zh?"下一款":"Next"}　{next[locale]} ↗</a>:
        <a href={"/"+locale+"#about"}>{zh?"关于我":"About me"} ↗</a>}
    </footer>
  </article>;
}
