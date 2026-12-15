// Both processes bind only to loopback. Never publish another app's build or configuration.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";

const versionFile = resolve("tmp/proddoc-version");
const build = existsSync(versionFile) ? readFileSync(versionFile, "utf8").trim() : "";
const local = resolve(process.env.PORTFOLIO_PRODDOC_DIR ||
  (/^[a-zA-Z0-9_-]{8,60}$/.test(build) ? "tmp/proddoc-" + build : "tmp/live-docs"));
const children = new Set();
function run(dir, port, extra = {}) {
  const runtime = createRequire(resolve(dir, "package.json"));
  // ProdDoc uses a TypeScript config. Node can load it even when the local
  // Windows SWC binary isn't installed for this machine.
  const configArgs = process.features.typescript && existsSync(resolve(dir, "next.config.ts"))
    ? ["--experimental-next-config-strip-types"] : [];
  const child = spawn(process.execPath, [runtime.resolve("next/dist/bin/next"), "start",
    "--hostname", "127.0.0.1", "--port", String(port), ...configArgs], {
    cwd:dir, stdio:"inherit", windowsHide:true,
    env:{...process.env, NODE_ENV:"production", ...extra}
  });
  children.add(child);
  child.once("exit", () => children.delete(child));
  return child;
}
function stop() { for (const child of children) child.kill(); }
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
if (existsSync(resolve(local,".next/BUILD_ID")) &&
    JSON.parse(readFileSync(resolve(local,".next/routes-manifest.json"),"utf8")).basePath === "/proddoc") {
  const docs = run(local,4622,{NEXT_PUBLIC_PRODDOC_PATH:"/proddoc"});
  docs.once("exit", code => { if (code) console.warn("Local ProdDoc unavailable. The portfolio can still open the public app."); });
}
run(process.cwd(),3004).once("exit", code=>{stop(); process.exitCode=code ?? 0;});
