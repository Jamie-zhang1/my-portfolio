const publicEmail = "zhangjiangmin0902@gmail.com";

export const siteConfig = {
  name: "Jamie Zhang",
  title: "Jamie Zhang｜AI 产品个人作品集",
  description: "Jamie Zhang 的个人作品集：展示 AI 产品、Agent 工作流和可交互原型实践。",
  url: "https://heard-sheep.cloud",
  ogImage: "/screenshots/portfolio/home-desktop.png",
  author: "Jamie Zhang",
  email: publicEmail,
  gmailComposeUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(publicEmail)}`,
  github: "https://github.com/Jamie-zhang1",
  resume: "/resume",
  keywords: ["AI 产品", "Agent 工作流", "Vibe Coding", "Next.js", "TypeScript"] as string[],

  heardSheepLiveUrl: process.env.NEXT_PUBLIC_HEARD_SHEEP_URL ?? "/sheep",
};
