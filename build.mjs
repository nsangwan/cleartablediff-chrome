import { build } from "esbuild";
import { cp, mkdir, readdir, rm, utimes, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import manifest from "./manifest.json" with { type: "json" };

const firefox = process.argv.includes("--firefox");
const outdir = firefox ? "output/firefox" : "dist";
const archive = `cleartablediff-${firefox ? "firefox" : "chrome"}-${manifest.version}`;

async function zip(dir, name) {
  const path = resolve(name + ".zip");
  await rm(path, { force: true });
  // Stable ordering and timestamps let reviewers compare rebuilt archives.
  const files = (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) =>
      resolve(entry.parentPath, entry.name).slice(resolve(dir).length + 1),
    )
    .sort();
  for (const file of files)
    await utimes(resolve(dir, file), 946684800, 946684800);
  execFileSync("zip", ["-Xq", path, ...files], {
    cwd: dir,
    env: { ...process.env, TZ: "UTC" },
  });
}

await rm(outdir, { recursive: true, force: true });
await build({
  entryPoints: firefox
    ? ["src/popup/popup.ts"]
    : ["src/popup/popup.ts", "src/background.ts"],
  entryNames: "[name]",
  bundle: true,
  outdir,
  define: { __FIREFOX__: String(firefox) },
  target: firefox ? "firefox140" : "chrome140",
});
const includeAsset = (path) => !/\.(pem|key|p12|pfx)$/i.test(path);
for (const file of ["icons", "src/popup/popup.html", "src/popup/popup.css"])
  await cp(file, outdir + "/" + file.split("/").pop(), {
    recursive: true,
    filter: includeAsset,
  });

if (firefox) {
  const { background, minimum_chrome_version, ...shared } = manifest;
  const gecko = {
    id: "cleartablediff@pistacks.com",
    strict_min_version: "140.0",
    data_collection_permissions: {
      required: ["none"],
    },
  };
  await writeFile(
    outdir + "/manifest.json",
    JSON.stringify(
      {
        ...shared,
        browser_specific_settings: { gecko },
      },
      null,
      2,
    ) + "\n",
  );

  const source = "output/firefox-source";
  await rm(source, { recursive: true, force: true });
  await mkdir(source, { recursive: true });
  for (const file of [
    "README.md",
    "STORE_LISTING.md",
    "build.mjs",
    "scripts/sign-license.mjs",
    "manifest.json",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "src",
    "test",
    "icons",
  ]) {
    await cp(file, source + "/" + file, {
      recursive: true,
      filter: (path) =>
        includeAsset(path) &&
        !/(^|\/)(node_modules|dist|output|\.git)$|\.zip$/i.test(path),
    });
  }
  await zip(source, archive + "-source");
  await rm(source, { recursive: true });
} else {
  await cp("manifest.json", "dist/manifest.json");
}
await zip(outdir, archive);
