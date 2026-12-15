import { build } from "esbuild";
import { cp, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import manifest from "./manifest.json" with { type: "json" };
await rm("dist", { recursive: true, force: true });
await build({
  entryPoints: ["src/popup/popup.ts", "src/background.ts"],
  entryNames: "[name]",
  bundle: true,
  outdir: "dist",
  target: "chrome110",
});
for (const file of [
  "icons",
  "manifest.json",
  "src/popup/popup.html",
  "src/popup/popup.css",
])
  await cp(file, "dist/" + file.split("/").pop(), { recursive: true });
const archive = "cleartablediff-chrome-" + manifest.version + ".zip";
await rm(archive, { force: true });
execFileSync("zip", ["-Xqr", "../" + archive, "."], { cwd: "dist" });
