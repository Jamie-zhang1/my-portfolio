// @ts-check
import path from "node:path";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import("next").NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  images: {
    qualities: [75, 95],
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/resume-jamie-zhang.pdf", destination: "/zh/resume", permanent: false },
      {
        source: "/sheep",
        has: [{ type: "host", value: "(?:localhost|127\\.0\\.0\\.1)" }],
        destination: "https://heard-sheep.cloud/sheep",
        permanent: false,
      },
      {
        source: "/decision-copilot/:path*",
        destination: "/zh/projects/ai-decision-copilot/:path*",
        permanent: false,
      },
      {
        source: "/proddoc-ai/:path*",
        destination: "/zh/projects/proddoc-ai/:path*",
        permanent: false,
      },
      {
        source: "/projects/decision-copilot/:path*",
        destination: "/zh/projects/ai-decision-copilot/:path*",
        permanent: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);

