import { createElement, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import Home from "@/app/[locale]/page";
import Resume from "@/app/[locale]/resume/page";
import Products from "@/app/[locale]/products/page";
import Docs from "@/app/[locale]/tools/proddoc-ai/page";
import { CaseStudyPage } from "@/components/case-study-page";
import { installPreview, PortfolioLink } from "@/components/portfolio-navigation";
import { works } from "@/data/portfolio";
import { memoryStorage, resolveRoute } from "./preview-routes.mjs";

const site = document.querySelector("main");
const root = createRoot(site);
const params = new URLSearchParams(window.location.search);
const session = { storage:memoryStorage(), open };
const places = new Map();
let current, busy = false, serial = 0;
installPreview(session);

function route(href, seed) {
  const dest = resolveRoute(href, works, seed);
  if (dest) return dest;
  const fallback = resolveRoute(href.startsWith("/en/") ? "/en" : "/zh", works);
  return {...fallback, page:"missing"};
}

function focusSection(id) {
  const section = id ? document.getElementById(id) : null;
  const target = section?.querySelector("h2,h1") || section || site.querySelector("h1");
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.tabIndex=-1;
  target.focus({preventScroll:true});
  if (section) section.scrollIntoView({block:"start",behavior:"instant"});
  else window.scrollTo(0,0);
}

function jump(hash, animate) {
  session.url.hash = hash;
  if (current.page === "home") {
    window.dispatchEvent(new CustomEvent("portfolio:jump", {detail:{hash,animate}}));
  } else {
    window.dispatchEvent(new Event("portfolio:pause"));
    focusSection(hash.slice(1));
  }
}

async function view({page, locale, work}) {
  if (work) return createElement(CaseStudyPage, {slug:work.slug,locale});
  if (page === "missing") {
    return createElement("section",{className:"page-width directory"},
      createElement("h1",null,locale==="zh"?"找不到这个作品":"Project not found"),
      createElement(PortfolioLink,{href:"/"+locale+"#work"},locale==="zh"?"← 回到作品":"← Back to work"));
  }
  return ({home:Home,resume:Resume,products:Products,try:Products,"tools/proddoc-ai":Docs})[page]({params:Promise.resolve({locale})});
}

function remember(language, destination) {
  if (!current) return;
  const { work, page } = current;
  if (work) {
    const time = site.querySelector(".controls input[type=range]")?.value;
    if (time) session.url.searchParams.set("t",time);
    places.set(work.slug, session.url.search);
    window.dispatchEvent(new Event("portfolio:pause"));
  }
  if (language || work) window.dispatchEvent(new Event("portfolio:language"));
  if (page === "home" && !language) {
    session.storage.removeItem("portfolio-progress");
    const card = destination?.work && document.getElementById(destination.work.slug);
    if (card) {
      session.origin = {
        slug:card.id, top:card.getBoundingClientRect().top, width:innerWidth, height:innerHeight
      };
    }
  }
}

function changeLanguage(href) {
  const home = site.querySelector("[data-page=home]");
  const chapter = ["process","try","demo"].find(id =>
    (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight*.35);
  const id = home?.dataset.active || (scrollY > 60 && chapter);
  return href+session.url.search+(id && id!=="top" ? "#"+id : "");
}

async function open(href, language=false, animate=false, seed) {
  if (busy) return;
  if (current && href.startsWith("#")) {
    const dest = route(session.url.pathname + session.url.search + href);
    if (dest.url.hash && dest.url.pathname===session.url.pathname) {
      if (site.querySelector("dialog[open]")) {
        const previous = current;
        requestAnimationFrame(()=>{ if (current===previous) jump(dest.url.hash,animate); });
      } else jump(dest.url.hash,animate);
    }
    return;
  }
  busy = true;
  const error = document.getElementById("preview-error");
  error.hidden=true;
  const last = current;
  const priorURL = session.url;
  try {
    const target = language ? null : route(href,seed);
    remember(language, target);
    const dest = target || route(changeLanguage(href));
    const {page,locale,work,url} = dest;
    if (work && !url.search && places.has(work.slug)) url.search=places.get(work.slug);
    const tree = await view(dest);
    session.url=url;
    current=dest;
    document.documentElement.lang=locale==="zh"?"zh-CN":"en";
    flushSync(()=>root.render(createElement(Fragment,{key:++serial},tree)));
    const title = page === "resume" ? (locale === "zh" ? "张江民的简历" : "Résumé") : work?.[locale] || site.querySelector("h1")?.textContent;
    document.title = title && title!=="JAMIE ZHANG" ? title+" · Jamie Zhang" : "Jamie Zhang · Portfolio";
    if (page!=="home") focusSection(url.hash.slice(1));
    else if (!url.hash && !language) {
      window.scrollTo(0,0);
      if (last) site.querySelector("h1")?.focus({preventScroll:true});
    }
    if (page==="home") session.origin=undefined;
  } catch (cause) {
    current=last;
    session.url=priorURL;
    error.hidden=false;
    error.textContent=last?.locale==="en" ? "Unable to open this view. Retry" : "这页暂时打不开，点击重试";
    error.onclick=()=>open(href,language,animate,seed);
    console.error(cause);
  } finally {
    requestAnimationFrame(()=>{busy=false;});
  }
}

const start = params.get("route") || "/zh";
open(start+(start.includes("#")?"":window.location.hash),false,false,params);
