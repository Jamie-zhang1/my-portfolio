"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { AppLocale } from "@/i18n/routing";

type RailControlsProps = {
  trackId: string;
  locale: AppLocale;
  kind: "project" | "scenario";
};

const labels = {
  project: { zh: ["上一个作品", "下一个作品"], en: ["Previous project", "Next project"] },
  scenario: { zh: ["上一个场景", "下一个场景"], en: ["Previous scenario", "Next scenario"] },
};

function scrollOneCard(track: HTMLElement, direction: -1 | 1, current: number) {
  const end = track.scrollWidth - track.clientWidth;
  const first = track.firstElementChild;
  if (!first) return current;
  const start = first.getBoundingClientRect().left;
  const stops = Array.from(track.children, (card) => Math.min(end, card.getBoundingClientRect().left - start));
  const destination = direction === 1
    ? stops.find((stop) => stop > current + 2) ?? end
    : stops.reverse().find((stop) => stop < current - 2) ?? 0;
  track.scrollTo({
    left: destination,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
  return destination;
}

export function RailControls({ trackId, locale, kind }: RailControlsProps) {
  const rail = useRef<HTMLElement | null>(null);
  const requested = useRef<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [previous, next] = labels[kind][locale];

  const sync = useCallback((track: HTMLElement) => {
    const left = track.scrollLeft;
    const end = track.scrollWidth - track.clientWidth;
    if (requested.current !== null && Math.abs(left - requested.current) <= 2) requested.current = null;
    setEdges((prior) => {
      const current = { start: left <= 2, end: left >= end - 2 };
      return prior.start === current.start && prior.end === current.end ? prior : current;
    });
  }, []);

  const move = useCallback((direction: -1 | 1) => {
    const track = rail.current;
    if (!track) return;
    requested.current = scrollOneCard(track, direction, requested.current ?? track.scrollLeft);
    sync(track);
  }, [sync]);

  useLayoutEffect(() => {
    const track = document.getElementById(trackId);
    if (!track) return;
    rail.current = track;
    const controller = new AbortController();
    const { signal } = controller;

    function interrupt() { requested.current = null; }

    const resize = new ResizeObserver(() => { interrupt(); sync(track); });
    resize.observe(track);
    track.addEventListener("scroll", () => sync(track), { signal, passive: true });
    for (const event of ["scrollend", "pointerdown", "wheel"]) {
      track.addEventListener(event, interrupt, { signal, passive: true });
    }
    track.addEventListener("keydown", (event) => {
      if (event.target !== track || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }, { signal });
    return () => { controller.abort(); resize.disconnect(); rail.current = null; requested.current = null; };
  }, [trackId, move, sync]);

  return (
    <>
      <button type="button" aria-label={previous} aria-controls={trackId} disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={20} /></button>
      <button type="button" aria-label={next} aria-controls={trackId} disabled={edges.end} onClick={() => move(1)}><ArrowRight size={20} /></button>
    </>
  );
}
