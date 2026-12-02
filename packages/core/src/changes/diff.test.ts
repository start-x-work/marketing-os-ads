import { describe, expect, it } from "vitest";
import {
  type CampaignSnapshot,
  diffCampaignSnapshots,
  UNRECORDED_CHANGE_NOTE,
} from "./diff";

function snapshot(
  exportedAt: string,
  campaigns: CampaignSnapshot["campaigns"],
): CampaignSnapshot {
  return {
    schema: "mos-ads/campaign-snapshot/v1",
    exportedAt,
    campaigns,
  };
}

const row = {
  id: "example-1",
  name: "Example",
  status: "enabled",
  budget: 100,
};

describe("diffCampaignSnapshots", () => {
  it("returns an empty diff for the same export", () => {
    const before = snapshot("2026-12-01T00:00:00Z", [row]);
    const after = snapshot("2026-12-02T00:00:00Z", [{ ...row }]);
    const diff = diffCampaignSnapshots(before, after);
    expect(diff.added).toEqual([]);
    expect(diff.removed).toEqual([]);
    expect(diff.changed).toEqual([]);
    expect(diff.beforeExportedAt).toBe("2026-12-01T00:00:00Z");
    expect(diff.afterExportedAt).toBe("2026-12-02T00:00:00Z");
    expect(diff.note).toBe(UNRECORDED_CHANGE_NOTE);
  });

  it("lists added, removed, and changed fields without judging them", () => {
    const before = snapshot("2026-12-01T00:00:00Z", [
      row,
      { id: "example-2", name: "Gone", status: "paused", budget: null },
    ]);
    const after = snapshot("2026-12-08T00:00:00Z", [
      { ...row, budget: 80, status: "paused" },
      { id: "example-3", name: "New", status: "enabled", budget: 10 },
    ]);
    const frozenBefore = JSON.stringify(before);
    const frozenAfter = JSON.stringify(after);
    const diff = diffCampaignSnapshots(before, after);

    expect(diff.removed.map((item) => item.id)).toEqual(["example-2"]);
    expect(diff.added.map((item) => item.id)).toEqual(["example-3"]);
    expect(diff.changed).toEqual([
      {
        id: "example-1",
        field: "status",
        before: "enabled",
        after: "paused",
      },
      { id: "example-1", field: "budget", before: 100, after: 80 },
    ]);
    expect(JSON.stringify(before)).toBe(frozenBefore);
    expect(JSON.stringify(after)).toBe(frozenAfter);
    expect(JSON.stringify(diff)).not.toMatch(/改善|悪化|問題/);
    expect(diff.note).toContain("記録されていない変更は分からない");
  });
});
