import type { AppLocale } from "@/i18n/routing";

export const works = [
  { slug: "heard-sheep", zh: "听到了咩", en: "Heard Sheep",
    teaser: { zh: "事情有点多？说给我听，我帮你列个清单。", en: "A lot to remember? Talk me through it and I’ll make a list." },
    guide: { zh: "也可以上传录音、粘贴聊天记录，或直接发张截图。", en: "You can also upload a recording, paste a chat, or share a screenshot." },
    resume: { zh: "将录音、聊天记录和截图整理成待办，逐条确认后加入任务清单。", en: "Extracts tasks from recordings, messages and screenshots for review before adding them to a list." },
    action: { zh: "记一件事", en: "Capture a task" },
    summary: { zh: "刚开完会，怕漏了哪件事？把录音或聊天截图发给我，我帮你把要做的事一条条列出来。你看一遍，勾选想留下的就好。", en: "Just out of a meeting? Share the recording, paste a chat or send screenshots. I’ll pull out the tasks so you can choose what goes on your list." } },
  { slug: "proddoc-ai", zh: "ProdDoc AI", en: "ProdDoc AI",
    teaser: { zh: "写说明书，就从手头的资料开始吧。", en: "Start your manual with the notes you already have." },
    guide: { zh: "把功能说明和截图放在一起，边写边改，最后导出 Word。", en: "Bring notes and screenshots together, edit the draft and export to Word." },
    resume: { zh: "根据功能清单和操作截图起草产品说明书，支持分章编辑和 Word 导出。", en: "Turns feature lists and screenshots into a manual with editable sections and Word export." },
    action: { zh: "写说明书", en: "Write a manual" },
    summary: { zh: "功能清单在表格里，操作步骤散在聊天记录里？把这些资料放在一起，告诉我这份说明书写给谁。我帮你理出初稿，你可以接着改、补上截图，再导出 Word。", en: "Features in a spreadsheet and instructions buried in chat? Bring them together and tell me who the manual is for. I’ll put together a draft you can edit, illustrate and export to Word." } },
  { slug: "ai-decision-copilot", zh: "AI 决策助手", en: "AI Decision Copilot",
    teaser: { zh: "有几个选择，拿不定主意？都列出来，我帮你比一比。", en: "Torn between a few options? List them and I’ll help you compare." },
    guide: { zh: "还没想好有哪些选择？也可以先说说你想做什么。", en: "No shortlist yet? Tell me what you’d like to do." },
    resume: { zh: "根据用户在意的条件比较不同方案，列出各自的优势、风险和取舍。", en: "Compares options against the user’s priorities and explains the benefits, risks and trade-offs." },
    action: { zh: "帮我选一选", en: "Compare options" },
    summary: { zh: "把你犹豫的几个选项都列出来，再说说你最在意什么。我帮你逐个比较，看看各有什么好处，又要做哪些取舍。还没想好有哪些选择，我们也可以一起想。", en: "List the options you’re weighing and tell me what matters most. I’ll walk you through the trade-offs. If you’re still exploring, we can come up with a few options together." } },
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
