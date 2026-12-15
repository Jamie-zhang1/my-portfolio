"use client";
import { PortfolioLink, routeURL } from "@/components/portfolio-navigation";


import { useEffect, useRef, useState } from "react";
import { Captions, Maximize, Pause, Play, RotateCcw } from "lucide-react";
import type { Slug } from "@/data/portfolio";
import type { AppLocale } from "@/i18n/routing";

export const example = {
  zh: ["周三前发新版需求说明。演示截图也更新一下。埋点变更先记下来，今天不改。","周三前发新版需求说明","更新演示截图"],
  en: ["Send the revised brief by Wednesday. Update the demo screenshots too. Note the tracking changes, but leave them for another day.","Send the revised brief by Wednesday","Update the demo screenshots"],
};

function script(zh:boolean,slug:Slug):[number,string,string,string][] {
  const t=(cn:string,en:string)=>zh?cn:en;
  if (slug==="heard-sheep") return [
    [0,t("待办清单","Task list"),t("两项已确认","Two tasks confirmed"),t("口述里提到三件事，只有两件需要做。","Three things came up. Two need action.")],
    [2,t("原话","Transcript"),example[zh?"zh":"en"][0],t("先读完最后一句，保留时间限制。","Read the last sentence before adding a task.")],
    [5,t("核对候选项","Review"),t("今天不改","Not today"),t("暂缓埋点变更，保留另外两项。","Defer tracking changes. Keep the other two.")],
    [9,t("待办清单","Task list"),t("两项已确认","Two tasks confirmed"),t("周三的截止时间只属于需求说明。","Only the brief has a Wednesday deadline.")],
  ];
  if(slug==="proddoc-ai") return [
    [0,t("智能客户工作台","Client workspace"),t("二、核心模块","02 / Key modules"),t("修改后的名称已经出现在第二章。","The new module name appears in chapter two.")],
    [2,t("产品资料","Product notes"),t("给客服团队的使用手册","A guide for support teams"),t("填入产品名称、目标用户和三个模块。","Start with a product, an audience and three modules.")],
    [6,t("说明书草稿","First draft"),t("二、核心模块","02 / Key modules"),t("三个模块按输入顺序写入章节。","The chapter follows the order of the input.")],
    [10,t("修改第二章","Revision"),t("任务协作 → 工单流转","Task sharing → Ticket routing"),t("用客服团队熟悉的操作名称替换原来的泛称。","Use the name of the workflow the team knows.")],
    [13,t("交付稿示例","Final copy"),t("二、核心模块","02 / Key modules"),t("对照交付稿，核查模块名和说明。","Check both the name and its description in the final copy.")],
  ];
  return [
    [0,t("比较结果","Comparison"),t("先试语音输入","Start with voice"),t("目标是让第一次记录任务更省事。","The goal is to make the first task easier to capture.")],
    [2,t("已有选项","With options"),t("怎样让第一次记录任务的人更省事？","How can we simplify the first task?"),t("保留原有选项，确认要解决的问题。","Keep both options and check the goal.")],
    [6,t("只有目标","With a goal"),t("怎样让第一次记录任务的人更省事？","How can we simplify the first task?"),t("先列出几种可能，再逐一分析。","The assistant suggests options and compares them in one response.")],
    [8,t("建议方向","Suggested options"),t("从哪种材料开始记录？","What do you have on hand?"),t("当面交代可以录音，聊天内容可以从截图里提取。","Record a spoken request or extract tasks from a screenshot.")],
    [12,t("比较结果","Comparison"),t("先试语音输入","Start with voice"),t("先验证嘈杂环境下的转写质量。","Test transcription in noisy rooms first.")],
  ];
}

export function ProductDemo({locale,slug}:{locale:AppLocale;slug:Slug}) {
  const zh=locale==="zh";
  const t=(cn:string,en:string)=>zh?cn:en;
  const frames=script(zh,slug);
  const duration=slug==="heard-sheep"?12:16;
  const [time,seek]=useState(0);
  const [playing,play]=useState(false);
  const [captions,toggle]=useState(false);
  const [full,expand]=useState(false);
  const [moved,notice]=useState(false);
  const panel=useRef<HTMLDivElement>(null);
  const manual=useRef(false);
  const frame=frames.filter(f=>f[0]<=time).at(-1)!;
  const [start,label,heading,caption]=frame;
  const result=start===0 || start===frames.at(-1)![0];
  useEffect(()=>{
    const params=new URLSearchParams(routeURL().search);
    const media=matchMedia("(min-width: 900px) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    let played=connection?.saveData || params.has("t") || Boolean(routeURL().hash && routeURL().hash!=="#demo");
    const init=requestAnimationFrame(()=>{
      notice(params.has("moved"));
      seek(Math.max(0,Math.min(duration,Number(params.get("t"))||0)));
    });
    const stop=()=>play(false);
    const observer=typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio<.5) stop();
      else if (!manual.current && !played && media.matches && !document.hidden) {played=true;play(true);}
    },{threshold:.5});
    observer?.observe(panel.current!);
    media.addEventListener("change",stop);
    window.addEventListener("hashchange",stop);
    window.addEventListener("portfolio:pause", stop);
    document.addEventListener("visibilitychange",stop);
    function close(e:KeyboardEvent){if(e.key==="Escape")expand(false);}
    window.addEventListener("keydown",close);
    return ()=> {
      cancelAnimationFrame(init); observer?.disconnect(); media.removeEventListener("change",stop);
      window.removeEventListener("hashchange",stop);
      window.removeEventListener("portfolio:pause", stop);
      document.removeEventListener("visibilitychange",stop);
      window.removeEventListener("keydown",close);
    };
  },[duration]);
  useEffect(()=>{
    if(!playing) return;
    const tick=setInterval(()=>{
      seek(value=>Math.min(duration,value+.1));
    },100);
    return ()=>clearInterval(tick);
  },[duration,playing]);
  useEffect(()=>{
    if(time>=duration && playing) {
      const end=requestAnimationFrame(()=>play(false));
      return ()=>cancelAnimationFrame(end);
    }
  },[time,duration,playing]);
  const updated=result||start===10;
  return <section id="demo" aria-label={t("演示","Demo")}>
    {moved && <p className="page-width">{t("旧入口已调整，可从这里重新查看演示。","This link has moved. Start the demo here.")}</p>}
    <div className={"demo"+(full?" expanded":"")} ref={panel}>
      <div className="demo-sheet">
        <div className="scene-caption"><span>{t("样例演示","Example walkthrough")}</span><span>{label}</span></div>
        <div key={start} className="frame">
          <div>
            <h2>{heading}</h2>
            {slug==="heard-sheep" && start===5 && <p>{t("埋点变更先记下来，今天不改。","Keep a note of tracking changes for another day.")}</p>}
            {slug==="proddoc-ai" && <p>{start===2?t("智能客户工作台","Client workspace"):t("一、产品概览　 / 　二、核心模块","01 Overview  /  02 Key modules")}</p>}
            {slug==="ai-decision-copilot" && <p>{result
              ? t("假设首次记录多发生在当面沟通中。嘈杂的环境可能影响转写质量。","This assumes most first requests happen in person. Noise can affect transcription.")
              : start===8 ? t("比较维度 · 适用场景","Criterion · When each option works")
              : t("目标 · 减少首次记录的操作","Goal · Fewer steps for a first entry")}</p>}
          </div>
          {slug==="heard-sheep" ? <ol>
            {example[locale].slice(1).map((task,i)=><li key={task}><span>{result||start===5?"✓":"0"+(i+1)}</span>{task}</li>)}
            {!result && <li className="defer"><span>−</span>{t("埋点变更 · 暂缓","Tracking changes · Deferred")}</li>}
          </ol> : slug==="proddoc-ai" ? <ol>
            <li><span>01</span>{t("客户档案","Client records")}</li>
            <li><span>02</span><strong>{updated?t("工单流转","Ticket routing"):t("任务协作","Task sharing")}</strong></li>
            <li><span>03</span>{t("数据看板","Dashboard")}</li>
          </ol> : start===6 ? <div className="open-question">
            <p>{t("备选方案 · 留空","Options · Left blank")}</p>
            <p>{caption}</p>
          </div> : <ol>
            <li><span>A</span>{t("语音输入","Voice input")}{result||start===8?t(" · 口头交代多，可直接录入"," · Capture verbal requests directly"):""}</li>
            <li><span>B</span>{t("图片识别","Image recognition")}{result||start===8?t(" · 适合已有截图的任务"," · Best for existing screenshots"):""}</li>
          </ol>}
        </div>
        <div className="subtitle">{captions && caption}</div>
      </div>
      <div className="controls">
        <button aria-label={playing?t("暂停","Pause"):t("播放","Play")} onClick={()=>{manual.current=true;if(time>=duration)seek(0);play(!playing);}}>{playing?<Pause/>:<Play/>}</button>
        <button aria-label={t("重播","Replay")} onClick={()=>{manual.current=true;seek(0);play(true);}}><RotateCcw/></button>
        <input type="range" min={0} max={duration} step={.1} value={time} aria-label={t("演示进度","Demo progress")} onChange={e=>{manual.current=true;play(false);seek(+e.target.value);}}/>
        <span>{Math.floor(time)} / {duration}s</span>
        <button aria-label={t("字幕","Captions")} aria-pressed={captions} onClick={()=>toggle(!captions)}><Captions/></button>
        <button aria-label={t("全屏","Fullscreen")} onClick={async()=>{
          if(document.fullscreenElement) await document.exitFullscreen();
          else if(panel.current?.requestFullscreen) await panel.current.requestFullscreen().catch(()=>expand(!full));
          else expand(!full);
        }}><Maximize/></button>
      </div>
    </div>
    <div className="page-width after-demo">
      <details><summary>{t("演示文字稿","Transcript")}</summary>
        {frames.map(([at,name,text,note])=><p key={at}>{at}s · {name}　{text}　{note}</p>)}
      </details>
      <PortfolioLink className="under" href="#try">{t("试试示例 ↓","Try the example ↓")}</PortfolioLink>
    </div>
  </section>;
}
