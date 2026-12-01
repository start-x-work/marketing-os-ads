import { CliError } from "@start-x-work/mos-kit";
import { afterEach, describe, expect, it } from "vitest";
import { createYahooAdsPlatformFromEnv } from "./yahoo";

describe("createYahooAdsPlatformFromEnv", () => {
  const previousToken = process.env.YAHOO_ADS_ACCESS_TOKEN;
  const previousAccount = process.env.YAHOO_ADS_ACCOUNT_ID;

  afterEach(() => {
    restore("YAHOO_ADS_ACCESS_TOKEN", previousToken);
    restore("YAHOO_ADS_ACCOUNT_ID", previousAccount);
  });

  it("throws instead of returning a zero-metric campaign when keys are missing", () => {
    delete process.env.YAHOO_ADS_ACCESS_TOKEN;
    delete process.env.YAHOO_ADS_ACCOUNT_ID;

    expect(() => createYahooAdsPlatformFromEnv()).toThrow(CliError);
    try {
      createYahooAdsPlatformFromEnv();
    } catch (error) {
      expect(error).toMatchObject({ code: "E_INPUT" });
      if (error instanceof Error) {
        expect(error.message).not.toMatch(/campaign-/);
        expect(error.message).not.toMatch(/^at /m);
      }
    }
  });
});

function restore(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}
