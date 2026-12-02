# Changelog

## 0.3.1

- `mos-ads changes diff <before> <after>` lists added, removed, and changed fields between two local `mos-ads/campaign-snapshot/v1` files. It does not judge the change. The output always says that unrecorded changes are unknown.
- One comparison at a time. Daily capture and a check 30 days later stay on Marketing-OS.

## 0.3.0

- Creative evaluation no longer returns numeric scores. Each aspect is a point to check (`points`) or a name in `missing` when the model omits it. Missing values are not filled with 0.
- Yahoo Ads API default is v20. Campaign fields and stats that the API omits are `null`, with metric names listed in `missing`.
- The README no longer tells readers to import `@start-x-work/marketing-os-ads-core`. That package is not published.
- `mos-kit` is `^0.3.0`. The CLI package includes `LICENSE`.

## 0.2.0

- Removed `createYahooAdsPlatformStub`. Missing Yahoo credentials throw `CliError` instead of a campaign named `campaign-<id>` with zero metrics.
- `mos-ads platform yahoo` without keys prints one line and exits 1.

## 0.1.3

- CLI already on main at `7dbf878`, not published from this branch. Tag that commit separately if that release is still wanted.
