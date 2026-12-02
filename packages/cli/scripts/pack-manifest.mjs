import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const manifestPath = new URL("../package.json", import.meta.url);
const backupPath = new URL("../package.json.pack-backup", import.meta.url);
const name = "@start-x-work/marketing-os-ads-core";

if (process.argv[2] === "pre") {
  const raw = readFileSync(manifestPath, "utf8");
  const pkg = JSON.parse(raw);
  const spec = pkg.devDependencies?.[name];
  if (typeof spec === "string" && spec.startsWith("workspace:")) {
    writeFileSync(backupPath, raw);
    pkg.devDependencies[name] = "^0.3.0";
    writeFileSync(manifestPath, `${JSON.stringify(pkg, null, 2)}\n`);
  }
} else if (existsSync(backupPath)) {
  writeFileSync(manifestPath, readFileSync(backupPath));
  unlinkSync(backupPath);
}
