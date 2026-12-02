import type { AIProvider } from "@start-x-work/mos-kit";
import { describe, expect, it, vi } from "vitest";
import { evaluateCreative } from "./evaluate";

const mockAI: AIProvider = {
  complete: vi.fn().mockResolvedValue(
    JSON.stringify({
      points: [
        { aspect: "clarity", note: "見出しの主語が二つある" },
        { aspect: "relevance", note: "商品名が本文に無い" },
        { aspect: "cta", note: "次の行動が文末にだけある" },
        { aspect: "compliance", note: "比較の対象が書かれていない" },
      ],
      feedback: ["Clarify the primary benefit in the headline"],
    }),
  ),
  embed: vi.fn(),
};

describe("evaluateCreative", () => {
  it("returns points and does not generate new copy", async () => {
    const result = await evaluateCreative(mockAI, "Start your trial today");
    expect(result.creative).toBe("Start your trial today");
    expect(result.points.map((point) => point.aspect)).toEqual([
      "clarity",
      "relevance",
      "cta",
      "compliance",
    ]);
    expect(result.points.every((point) => point.source === "ai")).toBe(true);
    expect(result.missing).toEqual([]);
    expect(result).not.toHaveProperty("scores");
    expect(JSON.stringify(result)).not.toMatch(/"clarity":\s*\d/);
  });

  it("records missing aspects instead of filling them with 0", async () => {
    vi.mocked(mockAI.complete).mockResolvedValueOnce(
      JSON.stringify({
        points: [{ aspect: "clarity", note: "主語が長い" }],
      }),
    );
    const result = await evaluateCreative(mockAI, "Start your trial today");
    expect(result.points).toEqual([
      { aspect: "clarity", note: "主語が長い", source: "ai" },
    ]);
    expect(result.missing).toEqual(["relevance", "cta", "compliance"]);
    expect(JSON.stringify(result)).not.toContain(":0");
  });
});
