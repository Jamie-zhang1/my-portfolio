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
  plugins:[new webpack.DefinePlugin({"process.env.NEXT_PUBLIC_HEARD_SHEEP_URL":JSON.stringify("https://heard-sheep.cloud/sheep")})],
  optimization:{minimize:false}
});
await new Promise((ok,fail)=>compiler.run((error,stats)=>{
  if(error || stats.hasErrors()) fail(error || new Error(stats.toString({all:false,errors:true})));
  else ok();
}));
await new Promise(done=>compiler.close(done));
const style=(await Promise.all(["portfolio","detail","globals"].map(file=>readFile("src/app/"+file+".css","utf8")))).join("\n").replace(/@import [^;]+;/g,"");
const script=(await readFile(dir+"/preview.js","utf8")).replace(/<\/script/gi,"<\\/script");
await writeFile("output/portfolio-preview.html",`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jamie Zhang · Portfolio</title><style>${style}</style></head><body><main></main><script>${script}</script></body></html>`);
console.log("Preview:",resolve("output/portfolio-preview.html"));


