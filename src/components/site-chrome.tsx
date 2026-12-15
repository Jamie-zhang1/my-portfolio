"use client";
import { PortfolioLink, preview } from "@/components/portfolio-navigation";


import { useEffect, useRef } from "react";
import type { AppLocale } from "@/i18n/routing";
import { works } from "@/data/portfolio";

export function Language({ locale, path = "" }: { locale: AppLocale; path?: string }) {
  const next = locale === "zh" ? "en" : "zh";
  return <nav className="language" aria-label={locale === "zh" ? "语言" : "Language"}>
    {(["zh", "en"] as const).map(code => {
      const label = code === "en" ? "EN" : "中";
      return code === locale ? <span aria-current="page" key={code}>{label}</span> :
        <PortfolioLink key={code} href={"/" + next + path} hrefLang={next} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = event.currentTarget;
          const hash = document.querySelector("[data-page=home]")?.getAttribute("data-active");
          const section = ["process","try","demo"].find(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight*.35);
          const target = hash || (scrollY > 60 ? section : undefined);
          const destination = new URL("/" + next + path, location.origin);
          destination.search = location.search;
          const time = document.querySelector<HTMLInputElement>(".controls input[type=range]")?.value;
          if (time) destination.searchParams.set("t", time);
          destination.hash = target && target !== "top" ? target : (hash ? "" : location.hash);
          link.href = destination.href;
          window.dispatchEvent(new Event("portfolio:language"));
        }}>{label}</PortfolioLink>;
    }).reduce((prev, item) => <>{prev}<i aria-hidden="true">/</i>{item}</>)}
  </nav>;
}

export function Menu({ locale }: { locale: AppLocale }) {
  const zh = locale === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    const unlock = () => document.documentElement.removeAttribute("data-menu");
    node.addEventListener("close", unlock);
    return () => { unlock(); node.removeEventListener("close", unlock); };
  }, []);
  function close() {
    document.documentElement.removeAttribute("data-menu");
    dialog.current?.close();
    button.current?.focus({preventScroll: true});
  }
  return <>
    <button className="menu-button" aria-label={zh ? "打开菜单" : "Open menu"} aria-haspopup="dialog" ref={button}
      onClick={() => { document.documentElement.dataset.menu = "open"; dialog.current?.showModal(); }}>
      <span>{zh ? "菜单" : "Menu"}</span><i aria-hidden="true" />
    </button>
    <dialog ref={dialog} className="menu" aria-label={zh ? "菜单" : "Menu"}
      onClick={e => {if (e.target === dialog.current) close();}}
      onCancel={e => { e.preventDefault(); close(); }}>
      <div>
        <nav onClick={e => { if ((e.target as Element).closest("a, [data-route]")) close(); }}>
          <PortfolioLink href="#work">{zh ? "作品" : "Work"}</PortfolioLink>
          {works.map((w, i) => <PortfolioLink className="jump" href={"/"+locale+"/projects/"+w.slug} key={w.slug}><small>0{i+1}</small>{w[locale]}</PortfolioLink>)}
          <PortfolioLink href="#about">{zh ? "关于我" : "About me"}</PortfolioLink>
          <PortfolioLink className="jump" href="#top">{zh ? "回到顶部 ↑" : "Back to top ↑"}</PortfolioLink>
        </nav>
        <footer><Language locale={locale}/><button aria-label={zh ? "关闭菜单" : "Close menu"} onClick={close}>×</button></footer>
      </div>
    </dialog>
  </>;
}

export function LegacyHash({locale}: {locale: AppLocale}) {
  useEffect(() => {
    const steps: Record<string, number> = { capture: 2, analysis: 5, review: 6, tasks: 9, input: 2, draft: 6, choose: 2, result: 12 };
    function resolve() {
      if (preview) return;
      const hash = location.hash.slice(1);
      const work = works.find(w => hash === "showcase-" + w.slug || hash.startsWith("showcase-" + w.slug + "-"));
      if (!work) return;
      const step = hash.slice(work.slug.length + 10);
      const params = new URLSearchParams(location.search);
      if (step === "delivery" || step === "priority") params.set("case", step);
      else if (Object.hasOwn(steps, step)) params.set("t", String(steps[step]));
      else params.set("moved", "1");
      location.replace("/" + locale + "/projects/" + work.slug + "?" + params + (params.has("case") ? "#try" : "#demo"));
    }
    resolve();
    window.addEventListener("hashchange", resolve);
    return () => window.removeEventListener("hashchange", resolve);
  }, [locale]);
  return null;
}


