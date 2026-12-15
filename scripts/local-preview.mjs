// Produce an offline review file with the same components, CSS and interactions.
import { createRequire } from "node:module";
import { mkdir,readFile,writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const require=createRequire(import.meta.url);
const {webpack}=require("next/dist/compiled/webpack/webpack");
const dir=resolve("tmp/pearl-preview");
await mkdir(dir,{recursive:true});
await mkdir("output",{recursive:true});
const portrait=await require("sharp")("public/images/portfolio/jamie-hero-cutout-v9.png").resize(1200).webp({quality:95}).toBuffer();
await writeFile(dir+"/image.js",`import React from "react";
export default function Portrait({alt}) {return React.createElement("img",{alt,style:{position:"absolute",inset:0,width:"100%",height:"100%"},src:"data:image/webp;base64,${portrait.toString("base64")}"});}`);
await writeFile(dir+"/intl.js","export function setRequestLocale(){}");
await writeFile(dir+"/ts.cjs",`const ts=require("typescript");
module.exports=function(source){return ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText}`);
const compiler=webpack({
  mode:"production",target:"web",entry:resolve("scripts/local-preview-client.mjs"),
  output:{path:dir,filename:"preview.js"},
  resolve:{extensions:[".tsx",".ts",".mjs",".js"],alias:{"@":resolve("src"),"next/image$":dir+"/image.js","next-intl/server$":dir+"/intl.js"}},
  module:{rules:[{test:/\.tsx?$/,use:dir+"/ts.cjs"}]},
  plugins:[new webpack.DefinePlugin(Object.fromEntries(
    ["HEARD_SHEEP","PRODDOC_AI","DECISION_ASSISTANT"].map(name=>{
      const key = "NEXT_PUBLIC_"+name+"_URL";
      return ["process.env."+key, JSON.stringify(process.env[key] || "")];
    })
  ))],
  optimization:{minimize:false}
});
await new Promise((ok,fail)=>compiler.run((error,stats)=>{
  if(error || stats.hasErrors()) fail(error || new Error(stats.toString({all:false,errors:true})));
  else ok();
}));
await new Promise(done=>compiler.close(done));
const style=(await Promise.all(["portfolio","detail","workspace","globals"].map(file=>readFile("src/app/"+file+".css","utf8")))).join("\n").replace(/@import [^;]+;/g,"");
const script=(await readFile(dir+"/preview.js","utf8")).replace(/<\/script/gi,"<\\/script");
const code = await readFile("src/data/portfolio.ts","utf8");
const ts = require("typescript");
const moduleJS = ts.transpileModule(code, {
  compilerOptions: { module:ts.ModuleKind.ESNext, target:ts.ScriptTarget.ES2022 }
}).outputText;
const {works} = await import("data:text/javascript;base64,"+Buffer.from(moduleJS).toString("base64"));
const urlsJS = ts.transpileModule(await readFile("src/data/product-urls.ts","utf8"), {
  compilerOptions: { module:ts.ModuleKind.ESNext, target:ts.ScriptTarget.ES2022 }
}).outputText;
const {productURL} = await import("data:text/javascript;base64,"+Buffer.from(urlsJS).toString("base64"));
const escapeHTML = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const previews = ["周三前发新版需求说明给项目组。取消另一条待办后，清单只保留这一项。","智能客户工作台 · 二、核心模块\n客户档案、工单流转、数据看板。第二项原为「任务协作」。","假设首次记录多发生在当面沟通中，可以先试语音输入。嘈杂环境可能影响转写，已有聊天截图时则适合图片识别。"];
const fallback = `<div class="page-width directory" id="static-index"><h1>Jamie Zhang</h1>
<p>选择一款作品，了解它的用法，再从介绍页打开产品。</p>
${works.map(w=>`<a href="#static-${w.slug}">${escapeHTML(w.zh)} ↘</a>`).join("")}
${works.map((w,i)=>`<section id="static-${w.slug}"><h2>${escapeHTML(w.zh)}</h2><p>${escapeHTML(w.summary.zh)}</p><blockquote>${previews[i]}</blockquote><a class="primary" target="_blank" rel="noopener noreferrer" href="${escapeHTML(productURL(w.slug)).replaceAll('"',"&quot;")}">${escapeHTML(w.action.zh)} ↗</a>　<a class="under" href="#static-index">← 返回作品</a></section>`).join("")}</div>`;
const offlineCSS = style + `
#preview-error{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#151517;color:#fff;padding:12px 20px;border-radius:24px;z-index:100}
#static-index section{padding:12vh 0} #static-index h2{font-size:clamp(32px,6vw,90px);margin-bottom:24px} #static-index blockquote{margin:28px 0;white-space:pre-line;padding:1em;background:var(--mist)}`;
await writeFile("output/portfolio-preview.html",`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jamie Zhang · Portfolio</title><style>${offlineCSS}</style></head><body><main>${fallback}</main><button hidden type="button" id="preview-error"></button><script>${script}</script></body></html>`);
console.log("Preview:",resolve("output/portfolio-preview.html"));
