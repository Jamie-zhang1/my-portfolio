import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const baseURL = process.env.PORTFOLIO_BASE_URL || "http://127.0.0.1:3004";
const dir=resolve("output/pearl-qa");
await mkdir(dir,{recursive:true});
const errors=[];
const browser=await chromium.launch({headless:true});
const projects=["heard-sheep","proddoc-ai","ai-decision-copilot"];
const screenshot = (page,name) => page.screenshot({path:dir+"/"+name+".png"});
const frames=async (page,n=2)=>page.evaluate(async n=>{
  for(let i=0;i<n;i++) await new Promise(requestAnimationFrame);
},n);
async function overflow(page) {
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"overflow "+page.url()+" @ "+page.viewportSize().width);
}
async function open(path,options={}) {
  const context=await browser.newContext({baseURL,viewport:{width:1440,height:900},...options});
  const page=await context.newPage();
  page.setDefaultTimeout(6500);
  page.on("pageerror",error=>errors.push(error.message));
  const response=await page.goto(path);
  assert.equal(response.status(),200);
  await page.locator("h1").waitFor({state:"attached"});
  if(/^\/(zh|en)(#.*)?$/.test(path)&&options.javaScriptEnabled!==false) await page.waitForSelector("[data-mode]");
  await overflow(page);
  return page;
}
const close=page=>page.context().close();
async function test(name,check) {
  try {await check();console.log("PASS",name);}
  catch (error) {errors.push(name+" "+error.message); console.error("FAIL",name,error.message);}
}
try {
  for(const [width,height] of [[1440,900],[1280,720]]) await test("scroll "+width,async()=>{
    const page=await open("/zh",{viewport:{width,height},recordVideo:{dir,size:{width,height}}});
    await page.locator(".portrait img").evaluate(el=>el.decode());
    assert.equal(await page.locator("h1").count(),1);
    assert.equal(await page.locator(".intro-left").innerText(),"中国政法大学逻辑学");
    assert.equal(await page.locator(".intro-right").innerText(),"个人作品集");
    assert.equal(await page.locator("#work img").count(),0);
    assert.equal(await page.locator(".scene a").count(),3);
    console.log("Optical layer",await page.locator(".intro").getAttribute("data-gl"));
    for(const [step,n] of [0,35,65,100,0].entries()) {
      await page.evaluate(n=>scrollTo(0,document.getElementById("work").offsetTop*n/100),n);
      await frames(page,4);
      if (n===65) {
        const opacity=await page.locator(".intro").evaluate(el=>el.style.getPropertyValue("--title-opacity"));
        assert.equal(opacity,"0","portrait heading must clear before the work title appears");
      }
      const offset=await page.evaluate(()=>scrollY);
      await screenshot(page,width+"-"+step+"-"+n+"-"+offset);
      assert.equal(await page.evaluate(()=>scrollY),offset);
    }
    const at=async i=>assert(Math.abs((await page.locator(".scene").nth(i).boundingBox()).y)<2,"expected work "+(i+1));
    await page.mouse.wheel(0,4000);
    await page.waitForTimeout(350);
    await at(0);
    for (const [i,delta] of [[1,120],[2,120],[1,-120]]) {
      await page.mouse.wheel(0,delta);
      await page.waitForTimeout(1050);
      await at(i);
    }
    await page.locator("#proddoc-ai h2 a").click();
    await page.waitForURL("**/projects/proddoc-ai");
    await page.goBack();
    await page.waitForSelector("[data-mode]");
    await frames(page,4); await at(1);
    await page.getByLabel("打开菜单").click();
    await page.keyboard.press("Escape");
    assert(await page.getByLabel("打开菜单").evaluate(e=>e===document.activeElement));
    await page.getByLabel("打开菜单").click();
    await page.locator('dialog a[href="#about"]').click();
    await page.waitForSelector("#about h2:focus");
    await screenshot(page,"about-"+width);
    await close(page);
  });
  for(const [width,height] of [[390,844],[360,800],[320,640],[844,390],[720,450]]) await test("mobile "+width,async()=>{
    const page=await open("/zh",{viewport:{width,height},hasTouch:true,isMobile:true});
    await page.locator(".portrait img").evaluate(el=>el.decode());
    if(width<768) {
      assert.equal(await page.locator(".intro-note").textContent(),"中国政法大学逻辑学个人作品集");
      assert(!await page.locator(".intro-left").isVisible());
    }
    if(width===390) {
      const icon=page.locator(".menu-button i");
      await icon.waitFor();
      const color=await icon.evaluate(el=>getComputedStyle(el,"::before").borderTopColor);
      assert.equal(color,"rgb(21, 21, 23)");
      await icon.click();
      await page.locator("dialog[open]").waitFor();
      await page.keyboard.press("Escape");
      await page.locator("dialog").waitFor({state:"hidden"});
    }
    await screenshot(page,"mobile-"+width);
    for(const path of ["/en","/zh#about",...projects.flatMap(s=>["/zh/projects/"+s,"/en/projects/"+s])]){
      await page.goto(path);await frames(page);await overflow(page);
      if(width===390) await screenshot(page,"mobile"+path.replaceAll("/","-"));
    }
    await close(page);
  });
  await test("task confirmation",async()=>{
    const page=await open("/zh/projects/heard-sheep#try");
    await page.waitForLoadState("networkidle");
    await page.getByLabel("待办一",{exact:true}).fill("周三前发新版需求说明给项目组");
    await page.getByLabel("保留待办二").uncheck();
    await page.getByText("确认 1 项").click();
    assert.equal(await page.locator(".result li").count(),1);
    assert.match(await page.locator(".result").innerText(),/给项目组/);
    await screenshot(page,"tasks");await page.getByText("返回核对",{exact:false}).click();
    await page.getByLabel("保留待办一").uncheck();
    assert(await page.locator("#try").getByRole("alert").isVisible());
    await close(page);
  });
  await test("chapter regeneration and clipboard",async()=>{
    const page=await open("/zh/projects/proddoc-ai#try",{permissions:["clipboard-read","clipboard-write"]});
    await page.waitForLoadState("networkidle");
    await page.getByLabel("模块二").fill("");
    await page.getByText("生成预览",{exact:true}).click();
    assert(await page.locator("#try").getByRole("alert").isVisible());
    await page.getByLabel("模块二").fill("工单流转");
    await page.getByText("生成预览",{exact:true}).click();
    await page.getByText("复制本章",{exact:true}).click();
    assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/工单流转/);
    await screenshot(page,"chapter");
    await page.locator(".language a").click();
    await page.waitForLoadState("networkidle");
    assert.equal(await page.locator("#field-3").inputValue(),"工单流转");
    await close(page);
  });
  await test("decision presets and old URLs",async()=>{
    const page=await open("/zh/try/decision-copilot?case=delivery");
    await page.waitForLoadState("networkidle");
    assert(await page.getByRole("radio").last().isChecked());
    const before=await page.locator(".result").innerText();
    await page.getByRole("radio").first().check();
    const after=await page.locator(".result").innerText();
    assert.match(before,/短期价值/);assert.match(after,/使用频率/);assert.match(after,/噪声/);
    await screenshot(page,"comparison");
    await page.goto("/zh/products#showcase-heard-sheep-review");
    await page.waitForURL("**/heard-sheep?t=6#demo");
    await page.waitForLoadState("networkidle");
    assert.equal(await page.locator(".controls input").inputValue(),"6");
    await close(page);
  });
  if (process.env.GITHUB_ACTIONS) await test("offline HTML",async()=>{
    const context=await browser.newContext({offline:true,reducedMotion:"reduce"});
    const page=await context.newPage();
    page.setDefaultTimeout(6000);
    page.on("pageerror",err=>errors.push(err.message));
    await page.goto(pathToFileURL(resolve("output/portfolio-preview.html")).href);
    await page.locator("[data-mode]").waitFor();
    await page.locator(".portrait img").evaluate(el=>el.decode());
    await page.locator("#heard-sheep h2 a").click();
    await page.locator("#try").waitFor({state:"attached"});
    await page.locator(".language a").click();
    await page.locator("html[lang=en] #try").waitFor({state:"attached"});
    await close(page);
  });
  await test("accessible fallback",async()=>{
    const page=await open("/en",{reducedMotion:"reduce"});
    assert.equal(await page.locator("[data-mode]").getAttribute("data-mode"),"static");
    await page.keyboard.press("Tab");await page.keyboard.press("Enter");
    await page.waitForURL("**/en#work");
    await close(page);
    const plain=await open("/zh",{javaScriptEnabled:false});
    assert(await plain.locator("h1").isVisible());
    for(const slug of projects) {
      await plain.goto("/zh/projects/"+slug);
      assert(await plain.locator("details").isVisible());
    }
    assert.equal((await plain.goto("/zh/projects/researchflow-agent")).status(),404);
    await close(plain);
  });
} finally {
  await browser.close();
  await writeFile(dir+"/errors.json",JSON.stringify(errors,null,2));
}
assert.deepEqual(errors,[]);
