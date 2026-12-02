/**
 * Public API for @start-x-work/marketing-os-ads-core v0.2+
 */
export {
  AIError,
  CliError,
  COMMERCIAL_HINT,
  createProvider,
  FetchError,
  isModelKind,
  type ModelKind,
  render as renderOutput,
} from "@start-x-work/mos-kit";
export {
  type Decision,
  type DecisionInput,
  DecisionSchema,
  recordDecision,
} from "./campaign/decision-log";
export {
  type DecisionRecordDraft,
  type DecisionRecordDraftResult,
  toDecisionRecordDraft,
} from "./campaign/decision-record-draft";
export {
  analyzeStructure,
  type CampaignStructure,
} from "./campaign/structure";
export {
  CAMPAIGN_DIFF_SCHEMA,
  CAMPAIGN_SNAPSHOT_SCHEMA,
  type CampaignChangeDiff,
  type CampaignFieldChange,
  type CampaignRow,
  type CampaignSnapshot,
  CampaignSnapshotSchema,
  diffCampaignSnapshots,
  UNRECORDED_CHANGE_NOTE,
} from "./changes/diff";
export {
  type CreativeEval,
  CreativeEvalSchema,
  evaluateCreative,
} from "./creative/evaluate";
export type {
  AdGroupInput,
  AdPlatform,
  Campaign,
  CampaignInput,
  CampaignMetrics,
} from "./platforms/provider";
export {
  createYahooAdsPlatform,
  createYahooAdsPlatformFromEnv,
  type YahooAdsConfig,
} from "./platforms/yahoo";
