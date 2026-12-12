# Jamie Zhang Portfolio

这是 2026 年 12 月 13 日改版的预览分支。它保留了三个作品的旧网址，首页改为气泡肖像、作品名和关于我。提交到此分支只运行验收，不会发布到正式站。

| 版本 | GitHub | 用途 |
| --- | --- | --- |
| 旧版源码快照 | [snapshot/release-20261125-155effb8](https://github.com/Jamie-zhang1/my-portfolio/tree/snapshot/release-20261125-155effb8) | 依据 11 月 25 日发布包恢复，保留旧版首页、三个项目与原导航 |
| 新版预览 | [redesign/pearl-portfolio-20261213](https://github.com/Jamie-zhang1/my-portfolio/tree/redesign/pearl-portfolio-20261213) | [对比全部变化](https://github.com/Jamie-zhang1/my-portfolio/compare/snapshot/release-20261125-155effb8...redesign/pearl-portfolio-20261213) |

快照对应发布包 `portfolio-155effb89b677dbc`，SHA-256 为 `155effb89b677dbc97d808d67518e1f6079b3d5764dc915c466e3afe368ac24e`。公开首页的栏目、文案和作品链接与发布包相符。未取得服务器当前目录的哈希。快照保留仓库工具，排除被忽略的验收截图和录屏。

- 线上站点：<https://heard-sheep.cloud/>
- 中文版：<https://heard-sheep.cloud/zh>
- English：<https://heard-sheep.cloud/en>
- Heard Sheep：<https://heard-sheep.cloud/sheep>

根路径固定跳转至 `/zh`。`/sheep` 由独立的 Heard Sheep 服务提供，本仓库只负责作品集及其案例展示。

## 项目内容

当前作品集收录三个案例：

| 项目 | 定位 | 站内页面 |
| --- | --- | --- |
| Heard Sheep | 将语音、图片与文本整理成候选任务的移动端工具 | `/[locale]/projects/heard-sheep` |
| ProdDoc AI | 产品文档整理、编辑与导出实验 | `/[locale]/projects/proddoc-ai` |
| AI Decision Copilot | 选项、比较标准与风险并列呈现的决策辅助实验 | `/[locale]/projects/ai-decision-copilot` |

其中 ProdDoc AI 与 AI Decision Copilot 提供作品集内的稳定演示页，Heard Sheep 可通过独立工具入口体验。

## 主要能力

- `zh` / `en` 双语内容、metadata、canonical、hreflang 与 sitemap
- 首页作品、独立案例、可暂停的样例演示、交互试用、制作过程和可打印简历
- 支持 WebGL 局部文字折射、GSAP 分段过渡与 Motion 试用反馈，并支持 `prefers-reduced-motion`
- 桌面端与移动端适配、浅色外观、键盘操作与横向溢出检查
- Playwright 验收脚本与截图/动效证据脚本
- 同域多服务部署：作品集位于 `/`，Heard Sheep 位于 `/sheep`

## 技术栈

- Next.js 16 App Router
- React 19 + TypeScript
- CSS、WebGL
- next-intl 4
- Motion for React、GSAP
- Playwright

## 本地运行

验收使用 Node.js 24 与 npm 11。

```bash
npm ci
npm run dev
```

访问 <http://localhost:3000>。本地开发时，Heard Sheep 按钮默认通过 `/sheep` 进入正式产品；如需覆盖：

```powershell
$env:NEXT_PUBLIC_HEARD_SHEEP_URL="https://example.com/sheep"
npm run dev
```

环境变量模板见 [`.env.example`](.env.example)。变量以 `NEXT_PUBLIC_` 开头，只能用于公开地址，不能存放密钥。

## 上线前本地验收

在 Windows 上双击 `start-preview.cmd`，它会打包当前网页组件并打开 `output/portfolio-preview.html`。也可以运行 `npm run review` 后直接打开该文件。离线版包含中英文首页、产品概览、三个独立详情、交互试用和公开简历。「听到了咩」的正式工具入口仍通过独立线上服务访问。

需要检查实际的 Next.js 服务、重定向或 HTTP 响应时，在构建后运行 `npm run preview`，访问 <http://127.0.0.1:3004/zh>。离线预览文件用于在不依赖端口的情况下验收页面和交互。

## 质量检查

```bash
npm run lint
npx tsc --noEmit
npm run build
```

`npm run test:e2e` 不会自动启动站点。先在另一个终端运行生产或开发服务器，再执行：

```powershell
$env:PORTFOLIO_BASE_URL="http://127.0.0.1:3004"
npm run test:e2e
```

验收脚本覆盖中英文首页、三个案例路由和已移除的路由、桌面与移动端布局、减少动效、作品滚动和返回、试用输入与菜单焦点和关键公开链接。输出写入被 Git 忽略的 `output/`。

首次运行前执行 `npx playwright install chromium`。验收输出保存到 `output/pearl-qa/`，包括桌面滚动录屏、开场关键帧、手机截图、试用结果和错误记录。

## 路由

```text
/
/zh
/en
/{locale}/products
/{locale}/resume
/{locale}/projects/heard-sheep
/{locale}/projects/proddoc-ai
/{locale}/projects/ai-decision-copilot
/{locale}/try
/{locale}/try/proddoc-ai
/{locale}/try/decision-copilot
/sheep
```

旧的 Decision Copilot 地址由 `next.config.mjs` 兼容跳转。Notes 子系统已经移除，不应重新出现在导航、sitemap 或验收基线中。

## 目录结构

```text
messages/                 双语短文案
public/                   简历、图片、项目截图与公开静态资源
scripts/                  验收、截图与简历生成脚本
src/app/[locale]/         双语页面与路由
src/components/           首页、案例页与交互组件
src/data/                 个人信息、项目数据与双语案例长文案
src/i18n/                 next-intl 路由与导航配置
docs/                     内容维护与部署手册
ops/analytics/            私有访问分析页面的生成与服务配置
```

首页作品、个人经历和简历共用 `src/data/portfolio.ts`。案例复盘在 `src/data/stories.ts`，分镜和试用在 `src/components/product-demo.tsx` 与 `src/components/product-trial.tsx`。生产部署、健康检查与回滚见 [部署手册](docs/DEPLOYMENT.md)。私有访问分析的统计口径与服务器文件见 [analytics 说明](ops/analytics/README.md)。

## 内容原则

- 本站是个人作品记录，不把原型描述成成熟商业系统。
- 案例只陈述已实现、可访问或能由仓库证据支持的能力。
- API 密钥、Basic Auth 凭据、服务器环境文件和访问日志不得提交。
- 项目长文案必须同步维护中文与英文版本。
- 公开截图不得包含调试浮层、浏览器扩展、真实密钥或私人数据。

## 生产架构

```text
Nginx 80/443
├── /sheep      → Heard Sheep service (127.0.0.1:3003)
├── /analytics/ → password-protected static dashboard
└── /           → Portfolio service (127.0.0.1:3004)
```

部署作品集时不得停止 Heard Sheep、改变其 3003 端口或破坏 `/sheep` 前缀。私有 analytics 页面不属于公开导航，并必须继续受认证、`noindex` 与禁止缓存策略保护。

## 设计参考

首页参考 [loumitech](https://loumi.tech/) 的气泡与标题关系。气泡由着色器在本地绘制，人像使用原始透明照片。三项演示以样例文字展现输入与结果，正式工具由独立服务提供。

## English summary

This preview branch contains Jamie Zhang’s bilingual portfolio, with three interactive case studies and a printable résumé. The snapshot above preserves the earlier release source. Preview checks do not deploy the site.
