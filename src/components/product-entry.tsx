"use client";

import { useEffect, useState } from "react";
import type { AppLocale } from "@/i18n/routing";
import { works, type Slug } from "@/data/portfolio";
import { productURL } from "@/data/product-urls";

// Only the dev launcher can use the full ProdDoc workbench on this computer.
// Published pages and downloadable previews always link to the configured app.
function hasWorkbench(url: string) {
  return new Promise<boolean>(resolve => {
    const image = new Image();
    const timer = setTimeout(() => finish(false), 4500);
    function finish(ok: boolean) {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      resolve(ok);
    }
    image.referrerPolicy = "no-referrer";
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url + "/images/empty-workspace.svg";
  });
}

const localDesk = "http://127.0.0.1:4622/proddoc";
let lookup: Promise<string> | undefined;
function checkWorkbench(remote: string) {
  if (!lookup) {
    lookup = Promise.all([hasWorkbench(remote), hasWorkbench(localDesk)])
      .then(([online, local]) => !online && local ? localDesk : remote)
      .catch(() => remote)
      .finally(() => { lookup = undefined; });
  }
  return lookup;
}

type Props = { slug: Slug; locale: AppLocale; className?: string };

export function ProductEntry({ slug, locale, className = "primary" }: Props) {
  const work = works.find(item => item.slug === slug)!;
  const configured = productURL(slug);
  const [desk, setDesk] = useState<string>();
  useEffect(() => {
    if (slug !== "proddoc-ai" || configured !== "https://heard-sheep.cloud/proddoc") return;
    if (!["http://127.0.0.1:3004", "http://localhost:3004"].includes(location.origin)) return;
    let active = true;
    const check = () => { void checkWorkbench(configured).then(url => { if (active) setDesk(url); }); };
    check();
    window.addEventListener("online", check);
    window.addEventListener("pageshow", check);
    return () => {
      active = false;
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", check);
    };
  }, [slug, configured]);
  const href = slug === "proddoc-ai" && desk ? desk : configured;
  const label = work.action[locale];
  const context = locale === "zh" ? "在新标签页打开" : "opens in a new tab";
  return <a href={href} className={className + " product-entry"}
    aria-label={[label, work[locale], context].join(" · ")}
    target="_blank" rel="noopener noreferrer">
    {label}<span aria-hidden="true">↗</span>
  </a>;
}
