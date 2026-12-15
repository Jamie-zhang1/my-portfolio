"use client";
import { saveURL, routeURL, trialStorage } from "@/components/portfolio-navigation";


import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { AppLocale } from "@/i18n/routing";
import type { Slug } from "@/data/portfolio";
import { example } from "./product-demo";
import { ProductEntry } from "./product-entry";

type Props={locale:AppLocale;slug:Slug};
type Draft={fields:string[];snapshot:string[];checks:boolean[];confirmed:boolean;choice:number};
const defaults = (zh:boolean, slug:Slug) => slug==="heard-sheep" ? example[zh?"zh":"en"].slice(1) :
  zh ? ["智能客户工作台","客服团队","客户档案","任务协作","数据看板"] : ["Client workspace","Support teams","Client records","Task sharing","Dashboard"];

function decisions(zh:boolean) {
  return zh ? [
    { question:"先做语音输入，还是图片识别？", a:"语音输入", b:"图片识别",
      rows:[["使用频率","随口交代时可以直接录音","适合已经保存的聊天截图"],["实现风险","噪声和口音会影响转写","跨图重复消息容易被算两次"]],
      why:"如果平时多是当面交代事情，可以先做语音输入。随手录下来，就不用边听边打字。", risk:"嘈杂环境可能漏掉时间限制，需要保留文字核对。"},
    { question:"先加新功能，还是先把使用说明写清楚？", a:"增加功能", b:"完善交付文档",
      rows:[["短期价值","能演示更多场景","新同事可以独立跑通示例"],["维护成本","增加需要回归测试的流程","每次发版都要同步示例和截图"]],
      why:"先把说明写清楚。现有功能已经够用的话，让新同事能自己上手更有帮助。",risk:"如果核心操作本身走不通，补说明也解决不了问题。"}
  ] : [
    {question:"Voice input or image recognition",a:"Voice input",b:"Image recognition",
      rows:[["Frequency","Record a spoken request on the spot","Useful for saved chat screenshots"],["Implementation risk","Noise and accents affect transcription","Overlapping screenshots can duplicate tasks"]],
      why:"Try voice first. If most requests are made in person, recording saves a round of typing.",risk:"Noise can obscure deadlines. Let people check the transcript."},
    {question:"New features or delivery notes",a:"New features",b:"Delivery notes",
      rows:[["Short-term value","More use cases to show","A new teammate can run the example"],["Maintenance","More flows to retest","Examples and images need updates"]],
      why:"Improve the guide first. When the core tools already work, a clear example helps the team reuse them.",risk:"Documentation cannot fix a broken workflow."}
  ];
}

export function ProductTrial({locale,slug}:Props) {
  const zh=locale==="zh", sheep=slug==="heard-sheep", doc=slug==="proddoc-ai";
  const t=(cn:string,en:string)=>zh?cn:en;
  const initial=defaults(zh,slug);
  const fresh:Draft={fields:initial,snapshot:initial,checks:[true,true],confirmed:false,choice:0};
  const [state,set]=useState(fresh);
  const {fields,snapshot,checks,confirmed,choice}=state;
  const count=checks.filter(Boolean).length;
  const [error,invalid]=useState(-1);
  const [status,announce]=useState("");
  const [revision,update]=useState(0);
  const target=useRef<HTMLHeadingElement>(null);
  const chapter=useRef<HTMLDivElement>(null);
  const reduce=useReducedMotion();
  const cases=decisions(zh), active=cases[choice];
  const dirty=fields.some((field,i)=>field!==snapshot[i]);
  const labels=sheep ? [t("待办一","Task one"),t("待办二","Task two")] : [t("产品名称","Product name"),t("目标用户","Audience"),t("模块一","Module one"),t("模块二","Module two"),t("模块三","Module three")];
  const key="trial-"+slug;
  useEffect(()=>{
    const timer=requestAnimationFrame(()=>{
      const params=new URLSearchParams(routeURL().search);
      const value=params.get("case") || params.get("scenario") || params.get("preset");
      if (value==="delivery") set(prev=>({...prev,choice:1}));
      else if(value && value!=="priority") announce(zh?"旧案例已调整，当前显示第一个样例。":"That example has moved. Showing the first one.");
      try {
        const data=trialStorage().getItem(key);
        if(!data) return;
        trialStorage().removeItem(key);
        const saved:Draft & {locale?:AppLocale}=JSON.parse(data);
        const from=defaults(saved.locale ? saved.locale==="zh" : !zh,slug), to=defaults(zh,slug);
        const translate=(v:string,i:number)=>v===from[i]?to[i]:v;
        set({...saved,fields:saved.fields.map(translate),snapshot:saved.snapshot.map(translate)});
      } catch {}
    });
    return ()=>cancelAnimationFrame(timer);
  },[key,slug,zh]);
  useEffect(()=>{
    const save=()=>{try {trialStorage().setItem(key,JSON.stringify({...state,locale}));}catch{}};
    window.addEventListener("portfolio:language",save);
    return ()=>window.removeEventListener("portfolio:language",save);
  },[key,state,locale]);
  function submit() {
    const missing=fields.findIndex((v,i)=>(!sheep || checks[i]) && !v.trim());
    if(missing!==-1) {
      invalid(missing);
      document.getElementById("field-"+missing)?.focus();
      return;
    }
    if(sheep && !count) return;
    const trimmed=fields.map(s=>s.trim());
    set({...state,confirmed:sheep,fields:trimmed,snapshot:trimmed});
    update(n=>n+1);
    announce(sheep?t("已加入清单","Tasks added"):t("预览已更新","Preview updated"));
    requestAnimationFrame(()=>{
      target.current?.focus({preventScroll:true});
      target.current?.scrollIntoView({block:"center",behavior:reduce?"instant":"smooth"});
    });
  }
  async function copy() {
    const node=chapter.current!;
    try {
      await navigator.clipboard.writeText(node.innerText);
      announce(t("✓ 已复制本章","✓ Chapter copied"));
    } catch {
      const range=document.createRange();range.selectNodeContents(node);
      const sel=window.getSelection();sel?.removeAllRanges();sel?.addRange(range);
      announce(t("已选中本章，请手动复制。","Chapter selected. Copy the selection manually."));
    }
  }
  const retry=()=>{
    set(fresh);invalid(-1);announce("");update(0);
    if(!sheep && !doc) {
      const url=routeURL();
      ["case","scenario","preset"].forEach(k=>url.searchParams.delete(k));
      saveURL(url);
    }
  };
  return <section className="trial page-width" id="try">
    <header>
      <h2>{t("试试这个例子","Try an example")}</h2>
      <span>{sheep?t("从一段会议记录开始","Start with a meeting note"):doc?t("给客服团队写一份手册","A guide for the support team"):t("看看两个不同的选择题","Two decisions to explore")}</span>
      <ProductEntry slug={slug} locale={locale} className="under"/>
    </header>
    <div className="trial-grid">
      <div>
        {sheep && <blockquote>“{example[locale][0]}”</blockquote>}
        {doc && <p>{t("试着把「任务协作」换成「工单流转」，看看第二章有什么变化。","Change “Task sharing” to “Ticket routing” and regenerate.")}</p>}
        {sheep||doc ? <form onSubmit={e=>{e.preventDefault();submit();}}>
          {!confirmed && fields.map((v,i)=><div key={i} className="field">
            {sheep && <label className="check"><input type="checkbox" aria-label={t("保留","Keep ")+labels[i]} checked={checks[i]}
              onChange={()=>{set({...state,checks:checks.map((b,j)=>j===i?!b:b)});invalid(-1);announce("");}}/></label>}
            <label htmlFor={"field-"+i}>{labels[i]}</label>
            <input type="text" id={"field-"+i} value={v} aria-invalid={error===i} aria-describedby={error===i?"missing":undefined}
              onChange={e=>{set({...state,fields:fields.map((f,j)=>j===i?e.target.value:f)});invalid(-1);announce("");}}/>
            {error===i && <p role="alert" id="missing">{labels[i]}{t("不能为空"," is required")}</p>}
          </div>)}
          {sheep && !count && <p role="alert">{t("至少选一项才能加入清单","Select at least one task.")}</p>}
          {doc && dirty && <p role="status">{t("有修改，重新生成后更新预览","Changes pending. Generate a new preview to apply them.")}</p>}
          {!confirmed && <button className="primary" disabled={sheep&&!count}>{sheep?t("确认 "+count+" 项","Confirm "+count):t("生成预览","Generate preview")}</button>}
        </form> : <fieldset>
          <legend>{t("选择一个问题","Choose a question")}</legend>
          {cases.map((c,i)=><label key={i}><input type="radio" name="case" checked={choice===i} onChange={()=>{
            set({...state,choice:i});announce(c.question+t("，结果已更新",", results updated"));
            const url=routeURL();url.searchParams.set("case",i?"delivery":"priority");
            saveURL(url);
          }}/>{c.question}</label>)}
        </fieldset>}
        <button className="reset" onClick={retry}>{t("还原示例","Reset example")}</button>
      </div>
      <div className="result">
        <motion.div key={revision+"-"+choice} initial={reduce || !(revision||choice)?false:{opacity:.6,y:6}} animate={{opacity:1,y:0}} transition={{duration:.2}}>
          {sheep ? <>
            <h3 ref={target} tabIndex={-1}>{confirmed?t("待办清单","Task list"):t("待核对","For review")}</h3>
            {confirmed ? <>
              <ul>{snapshot.map((v,i)=>checks[i] && <li key={i}>✓　{v}</li>)}</ul>
              <button className="under" onClick={()=>{set({...state,confirmed:false});announce("");requestAnimationFrame(()=>document.getElementById("field-0")?.focus());}}>{t("← 返回核对","← Back to review")}</button>
            </> : <p>{t("改改措辞，去掉暂时不做的事，再把剩下的加入清单。","Edit the titles or uncheck a task, then confirm your selection.")}</p>}
          </> : doc ? <>
            <h3>{snapshot[0]}</h3><p>{t("一、产品概览","01 / Overview")}</p>
            <p>{t("这份手册供","This guide is for ")}{snapshot[1]}{t("使用，介绍日常工作的三个模块。"," and covers three everyday workflows.")}</p>
            <div ref={chapter}>
              <h3 ref={target} tabIndex={-1}>{t("二、核心模块","02 / Key modules")}</h3>
              {snapshot.slice(2).map((v,i)=><p key={i} className={revision && v!==initial[i+2]?"changed":""}>
                <strong>{v}</strong>　{[t("查看客户资料和沟通记录。","Review client profiles and conversations."),t("分配负责人，更新处理状态并跟进进度。","Assign an owner and track progress."),t("查看处理量和完成情况。","Check volumes and completion rates.")][i]}
              </p>)}
            </div>
            <button className="under" onClick={copy}>{t("复制本章","Copy chapter")}</button>
          </> : <>
            <h3>{active.question}</h3>
            <table><thead><tr><th>{t("比较维度","Criteria")}</th><th>{active.a}</th><th>{active.b}</th></tr></thead>
              <tbody>{active.rows.map(([name,a,b])=><tr key={name}><th>{name}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
            <h4>{t("推荐理由","Recommendation")}</h4><p>{active.why}</p>
            <h4>{t("风险","Risk")}</h4><p>{active.risk}</p>
          </>}
        </motion.div>
        <p role="status">{status}</p>
      </div>
    </div>
  </section>;
}


