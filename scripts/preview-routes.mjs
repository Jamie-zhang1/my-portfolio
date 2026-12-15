// Deliberately validate the full path before handing it to the URL parser.
const steps = { capture:2, analysis:5, review:6, tasks:9, input:2, draft:6, choose:2, result:12 };
const aliases = { "try/proddoc-ai":"proddoc-ai", "try/decision-copilot":"ai-decision-copilot",
  "projects/decision-copilot":"ai-decision-copilot" };
const origin = "https://preview.invalid";

export function match(path, works) {
  const part = /^\/(zh|en)(?:\/([a-z0-9-]+(?:\/[a-z0-9-]+)?))?\/?$/.exec(path);
  if (!part) return null;
  const [, locale, tail = ""] = part;
  if (["", "resume", "products", "try", "tools/proddoc-ai"].includes(tail)) return {locale, page:tail || "home"};
  const work = works.find(w => "projects/"+w.slug === tail || aliases[tail] === w.slug);
  return work ? {locale, page:"project", work, trial:tail.startsWith("try/")} : null;
}

export function resolveRoute(input, works, seed) {
  const path = input.split(/[?#]/,1)[0];
  let found = match(path, works);
  if (!found) return null;
  const url = new URL(input, origin);
  const params = url.searchParams;
  for (const key of ["t","case","scenario","preset","moved"]) {
    if (seed?.has(key) && !params.has(key)) params.set(key, seed.get(key));
  }
  let hash = url.hash.slice(1);
  const legacy = works.find(w => hash === "showcase-"+w.slug || hash.startsWith("showcase-"+w.slug+"-"));
  if (legacy) {
    found = {locale:found.locale, page:"project", work:legacy};
    const step = hash.slice(legacy.slug.length+10);
    hash = "demo";
    if (legacy.slug === "ai-decision-copilot" && ["delivery","priority"].includes(step)) {
      params.set("case", step);
      hash = "try";
    } else if (Object.hasOwn(steps, step)) params.set("t", String(steps[step]));
    else params.set("moved","1");
  }
  const { page, locale, work, trial } = found;
  if (work) {
    url.pathname = "/"+locale+"/projects/"+work.slug;
    if (trial) hash = "try";
    if (params.has("t")) {
      const duration = work.slug === "heard-sheep" ? 12 : 16;
      params.set("t", String(Math.min(duration, Math.max(0, Number(params.get("t")) || 0))));
    }
    if (hash && !["demo","try","process"].includes(hash)) {
      hash = "demo";
      params.set("moved","1");
    }
  } else {
    url.pathname = "/"+locale+(page==="home" ? "" : "/"+page);
    if (page === "home") {
      if (!["top","work","about","experience","contact",...works.map(w=>w.slug)].includes(hash)) hash="";
    } else if (page !== "resume" || hash !== "experience") hash="";
  }
  url.hash = hash;
  return { page, locale, work, url };
}

export function memoryStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key,value) => entries.set(key,String(value)),
    removeItem: key => entries.delete(key)
  };
}
