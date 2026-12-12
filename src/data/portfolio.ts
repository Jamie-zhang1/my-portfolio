import type { AppLocale } from "@/i18n/routing";

export const works = [
  { slug: "heard-sheep", zh: "听到了咩", en: "Heard Sheep",
    summary: { zh: "把口述、聊天文字、录音或截图里的交代整理成待办，核对后再加入清单。", en: "Turn speech, messages, recordings or screenshots into tasks you can check before saving." } },
  { slug: "proddoc-ai", zh: "ProdDoc AI", en: "ProdDoc AI",
    summary: { zh: "把分散的产品资料写成一份说明书，改好章节后再导出。", en: "Turn scattered product notes into a manual you can revise and export." } },
  { slug: "ai-decision-copilot", zh: "AI 决策助手", en: "AI Decision Copilot",
    summary: { zh: "有选项就直接比较，只有目标就先列出几种可能。", en: "Compare the options you have, or start with a goal and draw up a shortlist." } },
] as const;

export type Slug = typeof works[number]["slug"];

export const historyRows: Record<AppLocale, string[][]> = {
  zh: [
    ["2025.09 至今", "中国政法大学 · 逻辑学硕士在读"],
    ["2026.01 至今", "个人创作 · AI 应用原型与产品实践"],
    ["2026.03–2026.07", "企业数据分析领域 · 售前产品实习生"],
    ["2026.08–2026.11", "企业智能协同领域 · AI 产品运营实习生"],
  ],
  en: [
    ["Sep 2025 – Present", "China University of Political Science and Law · MA candidate in Logic"],
    ["Jan 2026 – Present", "Independent projects · AI products and prototypes"],
    ["Mar – Jul 2026", "Enterprise data analytics · Pre-sales product intern"],
    ["Aug – Nov 2026", "Enterprise collaboration · AI product operations intern"],
  ],
};
