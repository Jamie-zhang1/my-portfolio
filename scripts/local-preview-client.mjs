import { createRoot } from "react-dom/client";
import Home from "@/app/[locale]/page";
import Resume from "@/app/[locale]/resume/page";
import Products from "@/app/[locale]/products/page";
import { CaseStudyPage } from "@/components/case-study-page";
import { works } from "@/data/portfolio";

const route=new URLSearchParams(location.search).get("route") || "/zh";
const locale=route.startsWith("/en")?"en":"zh";
document.documentElement.lang=locale==="zh"?"zh-CN":"en";
const work=works.find(w=>route.endsWith("/projects/"+w.slug));
const page=route.endsWith("/resume")?Resume:route.endsWith("/products")?Products:Home;
const root=createRoot(document.querySelector("main"));
if (work) root.render(CaseStudyPage({slug:work.slug,locale}));
else page({params:Promise.resolve({locale})}).then(tree=>root.render(tree));

function localLink(link) {
  const raw=link.getAttribute("href");
  if(!raw?.startsWith("/")) return;
  const url=new URL(raw,"https://heard-sheep.cloud");
  url.searchParams.set("route",url.pathname);
  link.href=location.pathname+url.search+url.hash;
}
document.addEventListener("click",e=>{
  const a=e.target.closest("a");
  if(a && !e.defaultPrevented) localLink(a);
});
document.addEventListener("auxclick",e=>{const a=e.target.closest("a");if(a)localLink(a);});
