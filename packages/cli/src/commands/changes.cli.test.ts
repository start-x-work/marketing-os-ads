import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

function writeSnapshot(dir: string, name: string, budget: number): string {
  const file = path.join(dir, name);
  writeFileSync(
    file,
    JSON.stringify({
      schema: "mos-ads/campaign-snapshot/v1",
      exportedAt: "2026-12-01T00:00:00Z",
      campaigns: [
        {
          id: "example-1",
          name: "Example",
          status: "enabled",
          budget,
        },
      ],
    }),
  );
  return file;
}

describe("changes diff CLI", () => {
  it("prints an empty change list and the unrecorded-change note", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mos-ads-diff-"));
    const before = writeSnapshot(dir, "before.json", 100);
    const after = writeSnapshot(dir, "after.json", 100);
    const result = spawnSync(
      process.execPath,
      [
        "packages/cli/dist/index.cjs",
        "changes",
        "diff",
        before,
        after,
        "--format",
        "json",
        "--quiet",
      ],
      { cwd: repoRoot, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    const output = JSON.parse(result.stdout ?? "");
    expect(output.changed).toEqual([]);
    expect(output.added).toEqual([]);
    expect(output.removed).toEqual([]);
    expect(output.note).toBe("記録されていない変更は分からない");
    expect(result.stdout ?? "").not.toMatch(/改善|悪化|問題/);
  });
});
