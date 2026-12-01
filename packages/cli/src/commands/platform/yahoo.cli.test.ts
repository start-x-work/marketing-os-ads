import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../../",
);

describe("yahoo CLI without keys", () => {
  it("ends on one line and does not print a stack", () => {
    const result = spawnSync(
      process.execPath,
      ["packages/cli/dist/index.cjs", "platform", "yahoo", "list"],
      {
        cwd: repoRoot,
        encoding: "utf8",
        env: {
          ...process.env,
          YAHOO_ADS_ACCESS_TOKEN: "",
          YAHOO_ADS_ACCOUNT_ID: "",
        },
      },
    );

    const stderr = stripAnsi(result.stderr ?? "");
    const lines = stderr
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    expect(result.status).toBe(1);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain("Yahoo! 広告の鍵がありません");
    expect(stderr).not.toMatch(/^at /m);
    expect(result.stdout ?? "").not.toMatch(/campaign-/);
  });
});

function stripAnsi(value: string): string {
  const esc = String.fromCharCode(27);
  return value.replace(new RegExp(`${esc}\\[[0-9;]*m`, "g"), "");
}
