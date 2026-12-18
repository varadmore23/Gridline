# Lap comparison data

## Reproduce the shipped snapshot

Use Node 24, Git with partial clone support and jq. From the application root, install dependencies with `npm ci`, then run

```sh
sh scripts/sample-telemetry.sh
npm run prepare-data
GRIDLINE_CHECK_SOURCE=1 npx vitest run tests/data.test.ts
```

The first command initializes the ignored data/2026 clone. The second writes lib/data/sample.json, a server-side input. The third checks the prepared comparison against the source and verifies that Las Vegas FP1 has 18 untimed rows. Offline test runs omit the live repository check.

## Source and scope

The comparison uses the Australian Grand Prix race, lap 10, from [TracingInsights 2026](https://github.com/TracingInsights/2026) via [the Gridline fork](https://github.com/varadmore23/Gridline). The complete SHA in scripts/telemetry.rev is the sole input revision. The artifact records that SHA, event, session and schema version. TracingInsights supplies the original dataset under [Apache 2.0](../public/TracingInsights-LICENSE.txt). Gridline selects a subset, transposes columns, normalizes types and joins metadata. No audio or images are copied.

Six drivers have 3,844 samples in total. LEC, HAM, RUS, ANT and NOR were on medium tyres. VER was on hard tyres. PIA has no lap 10 file for this session. One lap does not establish underlying driver pace. Traffic and tyre differences can influence every comparison.

## Validation and units

- Read session_info.json paths from the pinned tree for discovery. Resolve only known event and session pairs. Read the roster from drivers.json and timing columns from session_laptimes.json.
- Use corners.json Distance values rounded to the nearest metre for turn markers. Require consecutive corner numbers and increasing distances. The companion file lib/data/turns.json is generated from the same revision.
- Normalize explicit missing timing values to null. Keep zero valid. Require exactly one roster entry and timing row for each selected driver. Omit lap 1, pit laps, non-green laps, inaccurate timing and deletions. Abort generation if a requested lap fails any check.
- Require positive sector times that sum to the recorded lap within 3 ms and telemetry spanning zero to the timed finish within 1 ms. These tolerances accommodate rounding at millisecond resolution.
- Preserve every sample from nine channels of each driver’s 10_tel.json. Require equal lengths and strictly increasing time and distance. Use lap-relative seconds, metres, km/h, percent throttle, binary braking, integer gear, rpm and unscaled XY coordinates. Small starting distance offsets and throttle values over 100 survive ingestion. No interpolation is applied.
- Schema v1 supports a single comparison lap per driver per snapshot. It does not certify other sessions. The remaining season requires additional checks before selection.

## Caching and updates

Each source instance uses one immutable SHA. Git caches fetched blobs by object ID across runs. A bounded in-process cache retains up to 16 parsed resources per instance, coalesces concurrent reads and removes failed entries for retry. The session inventory has a separate cache. No Git reads are necessary when serving the prepared snapshot.

To refresh, review the fork revision and coverage before changing scripts/telemetry.rev. Re-run the commands above, check any changes to timing or channel semantics and update the coverage expectations if appropriate. Run preparation offline before building. Both artifacts are validated and staged before individual atomic renames. A failed source read leaves published data untouched. Use the source check as a release gate to catch partial filesystem writes or revision drift. Publish the revision, matching artifacts and tests together.
