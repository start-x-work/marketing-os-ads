import type { AIProvider } from "@start-x-work/mos-kit";
import { z } from "zod";
import { parseJsonFromText } from "../json";

export const CREATIVE_ASPECTS = [
  "clarity",
  "relevance",
  "cta",
  "compliance",
] as const;

export type CreativeAspect = (typeof CREATIVE_ASPECTS)[number];

export const CreativePointSchema = z.object({
  aspect: z.enum(CREATIVE_ASPECTS),
  note: z.string().min(1),
  source: z.literal("ai"),
});

export const CreativeEvalSchema = z.object({
  creative: z.string(),
  points: z.array(CreativePointSchema),
  missing: z.array(z.enum(CREATIVE_ASPECTS)),
  feedback: z.array(z.string()),
});

export type CreativeEval = z.infer<typeof CreativeEvalSchema>;

export async function evaluateCreative(
  ai: AIProvider,
  creative: string,
): Promise<CreativeEval> {
  const prompt = [
    "広告文について、clarity, relevance, cta, compliance の観点ごとに、確かめる点を1〜2行で書く。",
    "点数を付けない。書き換えの案を出さない。",
    "JSON だけを返す。キーは points（{aspect, note} の配列）と feedback（文字列の配列）。",
    `広告文: ${JSON.stringify(creative)}`,
  ].join("\n");
  const json = await ai.complete(prompt, { json: true });
  const parsed = parseJsonFromText<{
    points?: Array<{ aspect?: string; note?: string }>;
    feedback?: string[];
  }>(json);

  const points: CreativeEval["points"] = [];
  const seen = new Set<CreativeAspect>();
  for (const point of parsed.points ?? []) {
    if (!isAspect(point.aspect) || seen.has(point.aspect)) continue;
    const note = point.note?.trim();
    if (!note) continue;
    seen.add(point.aspect);
    points.push({ aspect: point.aspect, note, source: "ai" });
  }
  const missing = CREATIVE_ASPECTS.filter((aspect) => !seen.has(aspect));

  return CreativeEvalSchema.parse({
    creative,
    points,
    missing,
    feedback: parsed.feedback ?? [],
  });
}

function isAspect(value: string | undefined): value is CreativeAspect {
  return CREATIVE_ASPECTS.some((aspect) => aspect === value);
}
