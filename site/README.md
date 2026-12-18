# Gridline

Start at `/` for the season dashboard and a skippable lights sequence on your first visit per tab. Switch championships in `/standings`. Browse career records in `/drivers` and `/teams`. Open any race log to inspect individual laps, or use `/telemetry` to select a Grand Prix, session and independent driver laps. Scrub by distance, play against the first driver’s clock or export samples as CSV.

## Local application

Use Node 24 and npm. Run `npm ci`, then `npm run dev` and visit http://localhost:3000. For all laps, run `sh scripts/sample-telemetry.sh` with Git and jq installed. Keep the filtered checkout in data/2026 accessible to the server. Uncached laps require network access. Production uses `npm run build` and `npm start`.

- `npm test` checks normalization, caching, telemetry comparisons and chart alignment.
- `python3 -m unittest discover -s tests` checks the audit helpers.
- For browser tests, start the built application with `npm start`. Set CHROMIUM_PATH to a local Chromium executable or install the Playwright browser, then run `node tests/browser.mjs`, `node tests/season.mjs` and `node tests/navigation.mjs`.
- See the [data pipeline](docs/DATA_PIPELINE.md) for source checks and regeneration.

## Scope and provenance

The telemetry index covers 68,013 trace files across 115 sessions. Six Australian laps are preloaded. Additional traces undergo validation on demand. The circuit explorer uses recorded geometry with a flat 3D projection and sourced records. See [telemetry](docs/TELEMETRY.md), [circuit history](docs/CIRCUIT_HISTORY.md), [weekend analysis](docs/WEEKENDS.md) and [profiles](docs/PEOPLE.md) for scope, source notes and refresh instructions.

Data adapted from [TracingInsights, 2026: Public F1 telemetry data](https://github.com/TracingInsights/2026) under [Apache 2.0](public/TracingInsights-LICENSE.txt). Changes include field selection, normalization, rounded corner distances and derived measurements. See [methods](docs/METRICS.md), [architecture](docs/ARCHITECTURE.md), [progress](docs/PROGRESS.md) and [working instructions](AGENTS.md).

Season results are adapted from [Jolpica F1](https://api.jolpi.ca/ergast/f1/2026/results/) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See the [results](docs/RESULTS.md) and [circuit](docs/TRACKS.md) notes for transformations, refresh steps and limitations. Flag graphics use [flag-icons](https://github.com/lipis/flag-icons) under [MIT](public/flags-license.txt).

Career records are adapted from [F1DB](https://github.com/f1db/f1db/releases/tag/v2026.23.0) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The generated banners illustrate venues. Check rights for photos, team marks and car graphics before distribution.
