"use client";

import type { ComponentPropsWithoutRef } from "react";

type Preview = {
  url: URL;
  origin?: { slug: string; top: number; width: number; height: number };
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  open: (href: string, language: boolean, animate: boolean) => void;
};

// Installed only by the offline entry point. The website keeps native links.
export let preview: Preview | undefined;

export function installPreview(value: Preview) {
  preview = value;
}

export function routeURL() {
  return new URL(preview?.url.href ?? window.location.href);
}

export function saveURL(url: URL) {
  if (preview) {
    preview.url = url;
    return;
  }
  try {
    window.history.replaceState(window.history.state, "", url);
  } catch {
    // A disabled history API must not prevent choosing a different example.
  }
}

export function trialStorage() {
  return preview?.storage ?? window.sessionStorage;
}

type Props = ComponentPropsWithoutRef<"a"> & { href: string };

export function PortfolioLink({ href, children, ...props }: Props) {
  if (!preview) return <a {...props} href={href}>{children}</a>;
  if (/^(https:\/\/|mailto:)/i.test(href)) {
    return <a {...props} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
  }
  const { hrefLang, className } = props;
  return <button type="button" data-route={href} className={className}
    id={props.id} aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]}
    aria-describedby={props["aria-describedby"]} tabIndex={props.tabIndex}
    onClick={() => preview?.open(href, !!hrefLang, className === "skip-intro")}>
    {children}
  </button>;
}
