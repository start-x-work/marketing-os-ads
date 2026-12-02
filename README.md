# Marketing-OS Ads

AI-native ad operations toolkit for diagnosis, structured decision logs, and creative evaluation.

v0.1 CLI focuses on **decision support only** — no auto submission, auto budget changes, or creative generation.

思想・境界線: **[manifesto / 広告編](https://github.com/start-x-work/manifesto/blob/main/ads/README.md)**  
共通基盤: **[@start-x-work/mos-kit](https://github.com/start-x-work/mos-kit)**

## Install

```bash
npx @start-x-work/mos-ads campaign analyze '{"name":"Brand","budget":100000,"adGroups":[{"name":"Core","keywords":["marketing"],"ads":["Try Marketing-OS"]}]}' --format json
```

## v0.1 CLI Features

- Campaign structure diagnosis: `mos-ads campaign analyze '<json>'`
- Delivery decision log: `mos-ads campaign log '<json>'`
  - Add `--export decision-record` to also print a [decision-record/v1](https://github.com/start-x-work/mos-kit/blob/main/docs/decision-record.md) draft. Only the decision, the rationale (as the first premise), and the date are copied; everything else is listed under `missing` for you to fill in.
- Creative evaluation: `mos-ads creative evaluate "<text>" [--model gemini|openai|anthropic]`
- Change comparison: `mos-ads changes diff <before.json> <after.json>` — added, removed, and changed fields only. 1 回の差分まで。毎日の記録と 30 日後の照合は Marketing-OS。

All commands support `--format json|table|markdown` and `--quiet` (suppress commercial footer).

**Quickstart:** [docs/QUICKSTART.md](./docs/QUICKSTART.md) — CLI, Web BYOK, Yahoo 連携

## Web UI (N7)

```bash
cd packages/web && pnpm build && pnpm deploy
```

Live: https://marketing-os-ads.pages.dev

Campaign structure diagnosis and creative evaluation in the browser. **AI keys are BYOK** — users enter Gemini/OpenAI/Anthropic keys in Settings (sessionStorage). No operator-side AI Secrets required on Cloudflare Pages.

ライブラリとしては配っていません。CLI と Web を使ってください。

## Yahoo! Ads platform (read-only)

`createYahooAdsPlatformFromEnv()` reads `YAHOO_ADS_ACCESS_TOKEN` and `YAHOO_ADS_ACCOUNT_ID`. If either is missing it throws `CliError` and does not return a campaign. The default API version is v20. Set `YAHOO_ADS_API_VERSION` to replace it.

CLI:

```bash
mos-ads platform yahoo list --format json
mos-ads platform yahoo metrics <campaign-id> --format json
```

## OSS vs Commercial

| OSS (this repo) | Commercial [Marketing-OS](https://marketing-os.jp) |
|---|---|
| Structure diagnosis, creative eval, Yahoo read-only | Delivery ops, team workflows, SLA |
| CLI / Web (Apache-2.0) | Managed BPO & decision OS |

Boundary: [manifesto / Ads](https://github.com/start-x-work/manifesto/blob/main/ads/README.md)

## 関連 OSS / Marketing-OS OSS line

- [marketing-os-seo](https://github.com/start-x-work/marketing-os-seo) — SEO (LLMO/AEO) · `npx @start-x-work/mos-seo`
- [marketing-os-social](https://github.com/start-x-work/marketing-os-social) — Social · `npx @start-x-work/mos-social`
- [mos-video](https://github.com/start-x-work/mos-video) — SNS 動画の内製パイプライン（Python）
- [mos-creative](https://github.com/start-x-work/mos-creative) — クリエイティブ制作支援
- [mos-kit](https://github.com/start-x-work/mos-kit) — 共通基盤 · [manifesto](https://github.com/start-x-work/manifesto) — 思想・境界線

## Docs

- [API research](./docs/api-research.md)
- [Architecture](./docs/architecture.md)

## Development

```bash
pnpm install --frozen-lockfile
pnpm lint && pnpm build && pnpm test && pnpm typecheck
```

Requires `@start-x-work/mos-kit`（npm 公開済み。モノレポ開発時はワークスペースの `../mos-kit` を使用）。

## License

Apache-2.0

---

🔗 marketing-os.jp / https://marketing-os.jp
