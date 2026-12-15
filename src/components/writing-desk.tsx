"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FilePlus2, ImagePlus, Save, X } from "lucide-react";
import { PortfolioLink } from "./portfolio-navigation";
import { Language } from "./site-chrome";
import type { AppLocale } from "@/i18n/routing";
import { manualDocx, type ManualImage } from "@/lib/manual-docx";

const blank = { name: "", audience: "", notes: "", body: "", images: [] as ManualImage[] };
type Draft = typeof blank;
const key = "portfolio:proddoc:desk:v1";
let memory: Draft | undefined;

function storeDraft(value?: Draft): Promise<Draft | undefined> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(key, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("drafts", value ? "readwrite" : "readonly");
      const drafts = tx.objectStore("drafts");
      const operation = value ? drafts.put(value, "current") : drafts.get("current");
      tx.oncomplete = () => { db.close(); resolve(value ?? operation.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

async function readImage(file: File): Promise<ManualImage> {
  if (!["image/png","image/jpeg"].includes(file.type) || file.size > 8*1024*1024) throw Error();
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = data;
  await image.decode();
  return {data, name:file.name, width:image.naturalWidth, height:image.naturalHeight};
}

export function WritingDesk({locale}: {locale: AppLocale}) {
  const zh = locale === "zh";
  const t = (cn:string,en:string) => zh ? cn : en;
  const [draft,setDraft] = useState(blank);
  const [status,setStatus] = useState("");
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [prior,setPrior] = useState<string>();
  const editor = useRef<HTMLTextAreaElement>(null);
  const {name,audience,notes,body,images} = draft;
  const ready = !!(name.trim() && notes.trim());
  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const saved = memory ?? await storeDraft();
        if (current && saved) setDraft(saved);
      } catch {
        if (current) setStatus(zh ? "浏览器未开放本地存储，请及时导出文档。" : "Storage unavailable. Export your document before leaving.");
      } finally { if (current) setLoading(false); }
    })();
    return () => { current = false; };
  },[zh]);
  function update(change: Partial<Draft>) {
    memory = {...draft,...change};
    setDraft(memory);
    setStatus("");
  }
  function compose() {
    const parts = notes.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    const sections = parts.map((line,i) => {
      const match = /^(.{1,40}?)(?:：|: |\s+[-—]\s+)(.+)$/.exec(line);
      return match ? "## "+(i+1)+". "+match[1].trim()+"\n"+match[2].trim() : (i+1)+". "+line;
    });
    const heading = "# "+name.trim()+t("使用手册"," user guide");
    const forWhom = audience.trim() ? t("适用对象　","For ")+audience.trim() : "";
    const next = [heading,forWhom,...sections].filter(Boolean).join("\n\n");
    setPrior(body || undefined);
    update({body:next});
    editor.current?.focus();
  }
  async function save() {
    setBusy(true);
    try {
      await storeDraft(draft);
      setStatus(t("已保存到这台设备，下次打开可继续编辑。","Saved on this device. Reopen to continue."));
    } catch {setStatus(t("保存失败。请先导出 Word，避免丢失修改。","Could not save locally. Export to Word to keep your changes."));}
    finally {setBusy(false);}
  }
  async function attach(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    try {
      if (images.length+files.length>8) throw Error();
      update({ images:[...images,...await Promise.all(files.map(readImage))] });
    } catch {setStatus(t("请选择 PNG 或 JPG 截图，最多 8 张，每张不超过 8 MB。","Choose up to 8 PNG or JPG files, 8 MB each at most."));}
    finally {setBusy(false);}
  }
  function download() {
    try {
      const link = document.createElement("a");
      const file = manualDocx(body,images);
      link.href = URL.createObjectURL(file);
      link.download = (name.trim() || "ProdDoc").replace(/[<>:"/\\|?*]/g,"_").slice(0,80)+".docx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    } catch {setStatus(t("导出失败，正文和图片已保留，请重试。","Could not export. Your text and images are still here."));}
  }
  return <article className="desk page-width">
    <header className="bar">
      <PortfolioLink href={"/"+locale+"/projects/proddoc-ai"}>← {t("回到产品介绍","Back to ProdDoc AI")}</PortfolioLink>
      <Language locale={locale} path="/tools/proddoc-ai"/>
    </header>
    <div className="desk-heading">
      <svg aria-hidden="true" viewBox="0 0 64 58" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M5 14l29-9 12 39-29 9Z" fill="#fdca52"/><path d="M18 6h30v43H18Z" fill="#a4c9ff"/>
        <path d="M30 4l20 5 7 12-8 33-29-7Z" fill="#fffffa"/><path d="M50 9l-2 10 9 2M32 23l15 4M30 30l15 4"/>
      </svg>
      <div><p>ProdDoc AI · {t("文档编辑器","Document editor")}</p>
      <h1>{t("写一份产品说明书","Write a product manual")}</h1></div>
    </div>
    <p className="desk-note">{t("按模板整理初稿，不调用模型。内容只在当前浏览器中处理，离开前请保存或导出。","This template runs in your browser without AI. Save or export before you leave.")}</p>
    <fieldset className="desk-grid" disabled={busy || loading}>
      <div>
        <label>{t("产品名称","Product name")}<input type="text" value={name} placeholder={t("例如，客户工作台","e.g. Client workspace")} onChange={e=>update({name:e.target.value})}/></label>
        <label>{t("写给谁看？","Who will read this?")}<input type="text" value={audience} placeholder={t("例如，客服团队（选填）","e.g. Support team (optional)")} onChange={e=>update({audience:e.target.value})}/></label>
        <label>{t("功能与操作步骤","Features and steps")}<textarea rows={7} value={notes}
          placeholder={t("每行写一项，用冒号分开标题和步骤。\n\n客户档案：搜索客户姓名，查看最近的沟通记录。\n工单流转：选择负责人，然后点击分配。","One feature per line.\n\nClients: Search for a client to view the latest messages.\nTickets: Pick an owner and click Assign.")}
          onChange={e=>update({notes:e.target.value})}/></label>
        {body && <p>{t("重新整理会替换当前正文，之后可以恢复上一次的内容。","Rebuilding replaces your text. You can restore the previous version.")}</p>}
        <div className="desk-actions">
          <button className="primary" disabled={!ready} onClick={compose}><FilePlus2/>{body?t("重新整理","Rebuild draft"):t("整理成初稿","Build draft")}</button>
          {prior!==undefined && <button className="under" onClick={()=>{update({body:prior});setPrior(undefined);}}>{t("恢复上次正文","Restore previous text")}</button>}
        </div>
      </div>
      <div className="desk-sheet">
        <label>{t("编辑正文","Edit the manual")}
          <textarea ref={editor} rows={11} value={body} placeholder={t("可以直接写，也可以先用资料生成初稿。用 # 标出标题，## 标出章节。","Write here or start with your notes. Use # for a title and ## for headings.")}
            onChange={e=>update({body:e.target.value})}/>
        </label>
        <div className="desk-images">
          {images.map((img,i)=><div key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.data} alt={img.name}/>
            <button onClick={()=>update({images:images.filter((_,j)=>j!==i)})} aria-label={t("移除 ","Remove ")+img.name}><X/></button>
          </div>)}
          <label className="desk-attach"><ImagePlus/>{t("在文末添加截图","Append screenshots")}
            <input type="file" accept="image/png,image/jpeg" multiple onChange={e=>{void attach(Array.from(e.target.files??[]));e.target.value="";}}/>
          </label>
        </div>
        <div className="desk-actions">
          <button className="under" onClick={save}><Save/>{t("保存草稿","Save draft")}</button>
          <button className="primary" disabled={!body.trim()} onClick={download}><Download/>{t("导出 Word","Export Word")}</button>
        </div>
        <p role="status">{status}</p>
      </div>
    </fieldset>
  </article>;
}
