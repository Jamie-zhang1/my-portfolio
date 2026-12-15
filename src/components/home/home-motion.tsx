"use client";
import { preview, routeURL, trialStorage } from "@/components/portfolio-navigation";


import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pearl } from "./pearl";

const clamp = (x: number) => Math.max(0,Math.min(1,x));
const between = (p:number,a:number,b:number) => clamp((p-a)/(b-a));

export function HomeMotion() {
  useEffect(() => {
    // ScrollTrigger reads the host's history on registration. The standalone
    // preview already has a passive scroll listener and does not need it.
    if (!preview) gsap.registerPlugin(ScrollTrigger);
    const home = document.getElementById("top")!;
    const intro = home.querySelector<HTMLElement>(".intro")!;
    const title = intro.querySelector("h1")!;
    const work = document.getElementById("work")!;
    const scenes = Array.from(home.querySelectorAll<HTMLElement>(".scene"));
    const layers = scenes.map(s=>s.querySelector<HTMLElement>(".scene-layer")!);
    const about = document.getElementById("about")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 900px) and (min-height: 560px) and (pointer: fine)");
    const controller = new AbortController();
    const {signal} = controller;
    let desk = false, w = 0, h = 0, start = 0, travel = 0, lastInput = -1000, residual = 0;
    let lens: ReturnType<typeof pearl>, transition: gsap.core.Timeline | undefined;
    let frame = 0, previous = -1;
    const position = (el: HTMLElement) => Math.round(el.getBoundingClientRect().top + scrollY);
    const stop = () => {transition?.progress(1); transition = undefined;};
    const current = () => [about,...scenes.slice().reverse()].find(s => s.getBoundingClientRect().top < h*.48);
    function paint() {
      if (document.hidden) return;
      const p = clamp(scrollY/travel);
      const visible = desk ? p >= .79 : scrollY >= start - h*.4;
      home.dataset.browse = String(visible);
      home.dataset.active = visible ? current()?.id || scenes[0].id : "top";
      if (reduce.matches || p === previous) return;
      previous = p;
      const a = between(p,0,.15), b = between(p,.15,.38), c = between(p,.38,.58), d = between(p,.58,.78);
      const compact = w < 768 || (h <= 500 && matchMedia("(pointer:coarse)").matches);
      const diameter = compact ? Math.min(w*.84,h*.46) : Math.min(w*.4,h*.57);
      const y = compact ? h*.485 : h*.52;
      const ty = h*((compact ? .195 : .17)+(desk ? a*.04+b*.12+c*.135+d*.24 : p*.12));
      const r = diameter/2 + (desk ? (a*.025+b*.13+c*.105)*h + d*d*Math.hypot(w,h)*.6 : p*diameter*.18);
      const ink = desk ? 1-between(p, .545, .705) : 1-between(p,.34,.88);
      const copy = String(1-between(p,.015,desk ? .16 : .82));
      intro.style.setProperty("--copy",copy);
      intro.style.setProperty("--title-opacity",String(ink));
      intro.style.setProperty("--title-y",ty+"px");
      intro.style.setProperty("--diameter",diameter+"px");
      intro.style.setProperty("--scale",String(r*2/diameter));
      intro.style.setProperty("--photo",String(desk ? 1-between(p,.32,.48) : 1-.3*p));
      intro.style.setProperty("--retreat",String(desk ? 1-b*.12-c*.1 : 1-p*.08));
      intro.style.setProperty("--sink",h*(desk ? b*.076+c*.08 : p*.04)+"px");
      intro.style.opacity = desk && p>=.86 ? "0" : "1";
      if (p<.86 || !desk) lens?.render(desk ? p : p*.51,r,y,ty,ink);
      if (desk) {
        home.style.setProperty("--details",String(between(p,.88,.90)));
        home.style.setProperty("--first",String(between(p, .58, .90)));
        home.style.setProperty("--shift",Math.min(0,scrollY-start)+"px");
        home.style.setProperty("--arrow",String(between(p, .85, .90)));
        home.style.setProperty("--count",String(between(p,.74,.88)));
        home.style.setProperty("--fade",String(1-between(p,.5,.81)));
      }
    }
    function size(restore = false) {
      const active = home.dataset.active;
      const p = previous;
      stop();
      desk = wide.matches && !reduce.matches;
      home.dataset.mode = reduce.matches ? "static" : desk ? "desktop" : "touch";
      w=intro.clientWidth; h=intro.clientHeight;
      if (desk && scenes.some(scene => (scene.querySelector(".columns")?.getBoundingClientRect().height ?? 0) > h - 220)) {
        desk = false;
        home.dataset.mode = "touch";
      }
      start=position(work);
      travel=Math.max(1,desk ? start : start-h);
      if (reduce.matches) {
        lens?.dispose();lens=undefined;
        intro.removeAttribute("style");
      } else {
        if (!lens) {try {lens=pearl(intro,title);} catch {lens=undefined;}}
        lens?.resize();
      }
      if (restore && active && active!=="top" && active!=="about") {
        const scene = document.getElementById(active);
        if (scene) window.scrollTo(0,position(scene));
      } else if (restore && p>=0 && p<1 && scrollY > 0) window.scrollTo(0,p*travel);
      previous=-1;
      paint();
    }
    function go(node: HTMLElement, animate = false, focus = true, offset = 0) {
      stop();
      const y = position(node) - offset;
      const target = node===work ? scenes[0] : node;
      const finish = () => {
        window.scrollTo(0,y); paint();
        if (focus) {
          const selector = target === home ? "h1" : target === about ? "h2" : ".work-link";
          target.querySelector<HTMLElement>(selector)?.focus({preventScroll:true});
        }
        transition=undefined; residual=Infinity; lastInput=performance.now();
      };
      if (!animate || reduce.matches) return finish();
      const pos = {y:scrollY};
      transition=gsap.timeline({onComplete:finish}).to(pos,{y,duration:.48,ease:"power2.inOut",onUpdate:()=>window.scrollTo(0,pos.y)});
    }
    function navigate(hash: string, animate=false) {
      const node = document.getElementById(hash.slice(1));
      if (node && home.contains(node)) go(node,animate);
    }
    function step(index:number, next:number) {
      const from=layers[index], to=layers[next], duration=Math.max(index,next)===1?.68:.64;
      const detail = layers[Math.max(index,next)].querySelectorAll(".trace i");
      const heading = to.querySelector(".work-name")!;
      const extras=to.querySelectorAll(".number,svg,.copy,.work-open");
      const dir = Math.sign(next-index);
      scenes[index].setAttribute("data-leaving","");
      const outgoingCopy = Array.from(from.querySelectorAll(".copy,.work-open"));
      window.scrollTo(0,position(scenes[next]));
      paint();
      // Both layers share the same visual origin until the outgoing name has left.
      gsap.set(from,{ y:position(scenes[next])-position(scenes[index]), zIndex:3 });
      const finish = () => {
        scenes[index].removeAttribute("data-leaving");
        gsap.set([from,to,heading,...outgoingCopy,...extras,...detail],{clearProps:"transform,opacity,zIndex,visibility"});
        transition=undefined; residual=Infinity; lastInput=performance.now();
      };
      transition=gsap.timeline({onComplete:finish,defaults:{ease:"power3.out"}})
        .to(outgoingCopy,{opacity:0,duration:.12},0)
        .to(from,{y:"-="+24*dir,opacity:0,duration:.25},0)
        .fromTo(heading,{opacity:0,scale:.92,y:dir*15},{opacity:1,scale:1,y:0,duration:duration-.38},.22)
        .fromTo(extras,{opacity:0,y:6},{opacity:1,y:0,duration:.16},duration-.16);
      detail.forEach((line,i)=>{
        const paper = duration===.68;
        transition!.fromTo(line,{opacity:0,y:(i?1:-1)*(paper?12:80),scaleX:paper?.8:.5},
          {opacity:paper?.82:.55,y:0,scaleX:1,duration:.25},0)
          .to(line,{opacity:0,y:paper?-60*dir:0,duration:.23},.25);
      });
    }
    function wheel(e: WheelEvent) {
      if (!desk || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.defaultPrevented ||
          document.querySelector("dialog[open]") || Math.abs(e.deltaX)>=Math.abs(e.deltaY) ||
          window.getSelection()?.toString() || (e.target as Element)?.closest("textarea,select,[contenteditable]")) return;
      const delta=e.deltaY*(e.deltaMode===1 ? 16 : e.deltaMode===2 ? h : 1);
      const now=performance.now(), gap=now-lastInput;
      lastInput=now;
      const end=position(scenes[2]);
      if (transition) {e.preventDefault();return;}
      if(scrollY<start-1 || scrollY>end+1) {
        if(scrollY<start && scrollY+delta>=start || scrollY>end && scrollY+delta<=end) {
          e.preventDefault(); window.scrollTo(0,scrollY<start?start:end); paint();
        }
        residual=Infinity; return;
      }
      if ((scrollY<=start+1 && delta<0) || (scrollY>=end-1 && delta>0)) {
        if(gap<180 && !Number.isFinite(residual) && scrollY>=end-1 && delta>0) e.preventDefault();
        else residual=0;
        return;
      }
      const index=scenes.findIndex(s=>Math.abs(position(s)-scrollY)<2);
      if (index<0) return;
      e.preventDefault();
      if (gap>=180) residual=0;
      if (!Number.isFinite(residual)) return;
      residual+=delta;
      if(Math.abs(residual)>=28) {step(index,index+Math.sign(residual));residual=Infinity;}
    }
    size();
    const trigger=preview ? null : ScrollTrigger.create({trigger:home,start:0,end:()=>position(about)+h,onUpdate:paint,onRefresh:paint});
    const reporter=typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.intersectionRatio>=.3) {
        entry.target.classList.add("seen");
        reporter?.unobserve(entry.target);
      }
    }),{threshold:.3});
    scenes.forEach(s=>reporter?.observe(s));
    window.addEventListener("scroll",paint,{passive:true,signal});
    window.addEventListener("wheel",wheel,{passive:false,signal});
    window.addEventListener("keydown",e=>{if(e.key==="Escape" || e.key==="Tab")stop();},{signal});
    home.addEventListener("click",e=>{
      if (preview) return;
      const link=(e.target as Element).closest("a");
      if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if(link.getAttribute("href")?.startsWith("#")) {
        e.preventDefault();
        if(routeURL().hash!==link.hash) history.pushState(null,"",link.hash);
        if (link.closest("dialog")) requestAnimationFrame(()=>navigate(link.hash));
        else navigate(link.hash,link.classList.contains("skip-intro"));
        } else if(link.target !== "_blank" && link.closest(".scene")) {
        history.replaceState({...history.state,portfolioReturn:link.closest(".scene")!.id},"");
      }
    },{signal});
    home.addEventListener("focusin",e=>{
      const scene=(e.target as Element).closest<HTMLElement>(".scene");
      if(!scene || !(e.target as Element).matches(":focus-visible")) return;
      const box = (e.target as Element).getBoundingClientRect();
      if(desk ? Math.abs(scene.getBoundingClientRect().top)>2 : (box.top<0 || box.bottom>h-88)) go(scene,false,false);
    },{signal});
    const refresh = () => {cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>size(true));};
    window.addEventListener("resize",refresh,{signal});
    reduce.addEventListener("change",refresh,{signal});
    wide.addEventListener("change",refresh,{signal});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else paint();},{signal});
    if (preview) window.addEventListener("portfolio:jump", event => {
      const { hash, animate } = (event as CustomEvent<{hash:string; animate:boolean}>).detail;
      navigate(hash, animate);
    }, {signal});
    else window.addEventListener("hashchange",()=>navigate(routeURL().hash),{signal});
    window.addEventListener("portfolio:language",()=>{
      try {trialStorage().setItem("portfolio-progress",JSON.stringify([previous,home.dataset.active]));}catch{}
    },{signal});
    function restore() {
      if (preview && routeURL().hash) {
        const hash=routeURL().hash;
        const source=preview.origin;
        const node=document.getElementById(hash.slice(1));
        if (!desk && source && source.slug===node?.id &&
          source.width===innerWidth && source.height===innerHeight && Math.abs(source.top)<h*.5) {
          go(node,false,true,source.top);
        } else navigate(hash);
        return;
      }
      let p = -1;
      try {
        const saved=trialStorage().getItem("portfolio-progress");
        if(saved && JSON.parse(saved)[1]==="top") p=JSON.parse(saved)[0];
        trialStorage().removeItem("portfolio-progress");
      }catch{}
      const back=preview ? null : history.state?.portfolioReturn;
      if(back) {
        history.replaceState({...history.state,portfolioReturn:null},"");
        navigate("#"+back);
      } else if(p>0 && !reduce.matches) window.scrollTo(0,p*travel);
      else if(routeURL().hash) navigate(routeURL().hash);
      paint();
    }
    window.addEventListener("pageshow",e=>{if(e.persisted) restore();},{signal});
    restore();
    void document.fonts?.ready.then(()=>{if(!signal.aborted){lens?.resize();previous=-1;paint();}});
    return () => {controller.abort(); reporter?.disconnect(); stop();trigger?.kill();lens?.dispose();cancelAnimationFrame(frame);};
  },[]);
  return null;
}
