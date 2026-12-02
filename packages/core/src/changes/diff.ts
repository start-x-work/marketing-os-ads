import { z } from "zod";

export const CAMPAIGN_SNAPSHOT_SCHEMA = "mos-ads/campaign-snapshot/v1" as const;
export const CAMPAIGN_DIFF_SCHEMA = "mos-ads/changes-diff/v1" as const;

/** 出力に必ず入れる注意。媒体が書いていない変更は、この差分からは分からない。 */
export const UNRECORDED_CHANGE_NOTE =
  "記録されていない変更は分からない" as const;

const CampaignRowSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string(),
  status: z.string().nullable(),
  budget: z.number().nullable(),
});

export const CampaignSnapshotSchema = z.strictObject({
  schema: z.literal(CAMPAIGN_SNAPSHOT_SCHEMA),
  exportedAt: z.string().min(1),
  campaigns: z.array(CampaignRowSchema),
});

export type CampaignSnapshot = z.infer<typeof CampaignSnapshotSchema>;
export type CampaignRow = z.infer<typeof CampaignRowSchema>;

export interface CampaignFieldChange {
  id: string;
  field: "name" | "status" | "budget";
  before: string | number | null;
  after: string | number | null;
}

export interface CampaignChangeDiff {
  schema: typeof CAMPAIGN_DIFF_SCHEMA;
  beforeExportedAt: string;
  afterExportedAt: string;
  added: CampaignRow[];
  removed: CampaignRow[];
  changed: CampaignFieldChange[];
  note: typeof UNRECORDED_CHANGE_NOTE;
}

const FIELDS = ["name", "status", "budget"] as const;

function copyRow(row: CampaignRow): CampaignRow {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    budget: row.budget,
  };
}

/**
 * 2 つの書き出しの差を並べる。良し悪しは付けない。入力は書き換えない。
 */
export function diffCampaignSnapshots(
  before: CampaignSnapshot,
  after: CampaignSnapshot,
): CampaignChangeDiff {
  const beforeRows = new Map(before.campaigns.map((row) => [row.id, row]));
  const afterRows = new Map(after.campaigns.map((row) => [row.id, row]));

  const added = after.campaigns
    .filter((row) => !beforeRows.has(row.id))
    .map(copyRow);
  const removed = before.campaigns
    .filter((row) => !afterRows.has(row.id))
    .map(copyRow);
  const changed: CampaignFieldChange[] = [];

  for (const row of after.campaigns) {
    const previous = beforeRows.get(row.id);
    if (!previous) continue;
    for (const field of FIELDS) {
      if (previous[field] !== row[field]) {
        changed.push({
          id: row.id,
          field,
          before: previous[field],
          after: row[field],
        });
      }
    }
  }

  return {
    schema: CAMPAIGN_DIFF_SCHEMA,
    beforeExportedAt: before.exportedAt,
    afterExportedAt: after.exportedAt,
    added,
    removed,
    changed,
    note: UNRECORDED_CHANGE_NOTE,
  };
}
