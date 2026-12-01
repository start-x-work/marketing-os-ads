import { CliError } from "@start-x-work/mos-kit";
import type { AdPlatform, Campaign, CampaignMetrics } from "./provider";
import {
  fetchCampaignStats,
  fetchCampaigns,
  mapCampaign,
  type YahooAdsConfig,
} from "./yahoo-client";

export type { YahooAdsConfig };

export function createYahooAdsPlatform(config: YahooAdsConfig): AdPlatform {
  return {
    async list(): Promise<Campaign[]> {
      const campaigns = await fetchCampaigns(config);
      return campaigns.map(mapCampaign);
    },
    async get(id: string): Promise<Campaign> {
      const campaigns = await fetchCampaigns(config);
      const found = campaigns.find((c) => String(c.campaignId) === id);
      if (!found) {
        throw new Error(`Campaign ${id} not found`);
      }
      return mapCampaign(found);
    },
    async getMetrics(campaignId: string): Promise<CampaignMetrics> {
      const stats = await fetchCampaignStats(config, Number(campaignId));
      return {
        campaignId,
        ...stats,
      };
    },
  };
}

export function createYahooAdsPlatformFromEnv(): AdPlatform {
  const accessToken = process.env.YAHOO_ADS_ACCESS_TOKEN?.trim();
  const accountId = Number(process.env.YAHOO_ADS_ACCOUNT_ID);
  if (!accessToken || !Number.isFinite(accountId)) {
    throw new CliError(
      "Yahoo! 広告の鍵がありません。YAHOO_ADS_ACCESS_TOKEN と YAHOO_ADS_ACCOUNT_ID を設定してください。",
      "E_INPUT",
    );
  }
  return createYahooAdsPlatform({
    accessToken,
    accountId,
    apiVersion: process.env.YAHOO_ADS_API_VERSION,
    channel: process.env.YAHOO_ADS_CHANNEL === "display" ? "display" : "search",
  });
}
