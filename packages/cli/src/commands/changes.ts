import { readFileSync } from "node:fs";
import {
  CampaignSnapshotSchema,
  CliError,
  diffCampaignSnapshots,
} from "@start-x-work/marketing-os-ads-core";
import { defineCommand } from "citty";
import { runSafely } from "../errors";
import { render } from "../output/render";
import { formatArg, parseQuiet, quietArg } from "../shared";

function readSnapshot(file: string) {
  let raw: string;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    throw new CliError(`書き出しを読めません: ${file}`, "E_INPUT");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new CliError(`書き出しが JSON ではありません: ${file}`, "E_INPUT");
  }
  const result = CampaignSnapshotSchema.safeParse(parsed);
  if (!result.success) {
    const schema = (parsed as { schema?: unknown } | null)?.schema;
    if (schema !== "mos-ads/campaign-snapshot/v1") {
      throw new CliError(
        "schema が違うので比べません。mos-ads/campaign-snapshot/v1 の書き出しを渡してください。",
        "E_INPUT",
      );
    }
    throw new CliError(
      `書き出しの形が違います: ${result.error.issues.map((issue) => issue.message).join(" / ")}`,
      "E_INPUT",
    );
  }
  return result.data;
}

export default defineCommand({
  meta: {
    name: "changes",
    description: "Compare two local campaign exports",
  },
  subCommands: {
    diff: defineCommand({
      meta: {
        name: "diff",
        description:
          "List what was added, removed, or changed between two local exports",
      },
      args: {
        before: {
          type: "positional",
          required: true,
          description: "Earlier campaign snapshot JSON",
        },
        after: {
          type: "positional",
          required: true,
          description: "Later campaign snapshot JSON",
        },
        format: formatArg,
        quiet: quietArg,
      },
      async run({ args }) {
        await runSafely(async () => {
          const diff = diffCampaignSnapshots(
            readSnapshot(String(args.before)),
            readSnapshot(String(args.after)),
          );
          render(diff, args.format, { quiet: parseQuiet(args.quiet) });
        });
      },
    }),
  },
});
