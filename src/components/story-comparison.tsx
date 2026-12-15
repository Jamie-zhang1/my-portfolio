"use client";

import { useRef } from "react";
import { Expand, X } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";

type Props = { locale: AppLocale; comparison: string[][]; caption: string };

export function StoryComparison({locale, comparison, caption}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zh = locale === "zh";
  const expand = zh ? "放大对照" : "Enlarge comparison";
  const pair = comparison.map(([label, text]) =>
    <div className="comparison-side" key={label}>
      <small>{label}</small>
      <p>{text}</p>
    </div>
  );
  return <figure className="comparison">
    {pair}
    <figcaption>
      <span>{caption}</span>
      <button className="compare-open" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Expand aria-hidden="true" size={16}/>{expand}
      </button>
    </figcaption>
    <dialog ref={dialog} className="compare-dialog" aria-label={caption}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="comparison-panel">
        <header>
          <span>{caption}</span>
          <button className="compare-close" aria-label={zh ? "关闭对照" : "Close comparison"}
            onClick={() => dialog.current?.close()}><X aria-hidden="true" size={20}/></button>
        </header>
        <div className="comparison-pair">{pair}</div>
      </div>
    </dialog>
  </figure>;
}
