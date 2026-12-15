import { strict as assert } from "node:assert";
import { resolveRoute, memoryStorage } from "./preview-routes.mjs";
const works = ["heard-sheep", "proddoc-ai", "ai-decision-copilot"].map(slug=>({slug}));
const route = (input,seed) => resolveRoute(input,works,seed);
for(const locale of ["zh","en"]) {
  for(const {slug} of works){
    const path="/"+locale+"/projects/"+slug;
    assert.equal(route(path).work.slug,slug);
    assert.equal(route(path+"#try").url.hash,"#try");
    assert.equal(route(path+"?t=200#demo").url.searchParams.get("t"),slug==="heard-sheep"?"12":"16");
    assert.equal(route("/"+locale+"#"+slug).url.hash,"#"+slug);
    assert.equal(route(path+"#not-there").url.hash,"#demo");
  }
  const resume = route("/"+locale+"/resume");
  assert.equal(resume.page,"resume");
  assert.equal(resume.url.pathname+resume.url.hash,"/"+locale+"/resume");
  assert.equal(route("/"+locale+"/resume#experience").url.hash,"#experience");
  assert.equal(route("/"+locale+"/products").page,"products");
  assert.equal(route("/"+locale+"/try").page,"try");
  assert.equal(route("/"+locale+"/tools/proddoc-ai").page,"tools/proddoc-ai");
  assert.equal(route("/"+locale+"/tools/other"), null);
}
for (const path of ["/zh/sheep","https://example.org/zh","/zh/../en","/projects/heard-sheep","/zh/projects/unknown","/zh/projects/heard-sheep/extra","/zh/try/decision-copilot-v2","//elsewhere/en","/cn"]) {
  assert.equal(route(path),null,path);
}
assert.equal(route("/zh/try/proddoc-ai").url.hash,"#try");
assert.equal(route("/en/try/decision-copilot?preset=delivery").url.searchParams.get("preset"),"delivery");
assert.equal(route("/zh#showcase-ai-decision-copilot-delivery").url.searchParams.get("case"),"delivery");
assert.equal(route("/en#showcase-proddoc-ai-draft").url.searchParams.get("t"),"6");
assert.equal(route("/zh#showcase-heard-sheep-review").url.searchParams.get("t"),"6");
assert.equal(route("/zh#showcase-heard-sheep-wrong").url.searchParams.get("moved"),"1");
assert.equal(route("/zh/projects/heard-sheep?t=-2").url.searchParams.get("t"),"0");
const seed=new URLSearchParams("route=secret&token=secret&scenario=delivery");
assert.equal(route("/en/projects/ai-decision-copilot",seed).url.search,"?scenario=delivery");
const memory=memoryStorage();
memory.setItem("trial-1","first");
memory.setItem("trial-2","second");
memory.removeItem("trial-2");
assert.equal(memory.getItem("trial-2"),null);
assert.equal(memory.getItem("trial-1"),"first");
console.log("Preview routes and memory storage OK");
