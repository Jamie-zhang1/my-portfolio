import type { Slug } from "./portfolio";

// Direct links must work on the website as well as in the standalone HTML.
// Never send a visitor's case, document or other URL parameters to another app.
function publicURL(raw: string | undefined) {
  if (!raw?.trim()) return;
  try {
    const url = new URL(raw.trim(), "https://heard-sheep.cloud");
    if (url.protocol === "https:" && !url.username && !url.password &&
        (/^https:\/\//i.test(raw.trim()) || /^\/[^/\\]/.test(raw.trim()))) return url.href;
  } catch { /* Use the built-in destination for invalid settings. */ }
}

const destinations = {
  "heard-sheep": publicURL(process.env.NEXT_PUBLIC_HEARD_SHEEP_URL) ?? "https://heard-sheep.cloud/sheep",
  "proddoc-ai": publicURL(process.env.NEXT_PUBLIC_PRODDOC_AI_URL) ?? "https://heard-sheep.cloud/proddoc",
  "ai-decision-copilot": publicURL(process.env.NEXT_PUBLIC_DECISION_ASSISTANT_URL) ?? "https://heard-sheep.cloud/decision-copilot/index.html",
};

export function productURL(slug: Slug) {
  return destinations[slug];
}
