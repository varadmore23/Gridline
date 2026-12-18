# 2026 data audit

[TracingInsights, 2026: Public F1 telemetry data](https://github.com/TracingInsights/2026/tree/c630979ebb5a7ecf58baf0dcb36641a2a89fe509) via varadmore23/Gridline. GitHub reported 5,601,556 KiB for the repository, including history. The initial filtered clone occupied 2.6 MiB. The tree has 83,657 files. Counts below exclude testing, cache and assets.

Run `sh scripts/sample-telemetry.sh` then `python3 scripts/audit.py` from the project root. The latter reads the Git tree at the pinned revision and selected blobs. It writes [coverage](coverage.csv) and local work/audit.json with byte sizes, ranges, array lengths, types and missing counts. The CSV counts files, not valid timed laps. The drivers column counts individual laptimes files.

## Coverage

23 events, 115 sessions, 2,509 driver timing files and 68,013 lap telemetry files. Each event has FP1, qualifying and race folders. Seventeen have FP2 and FP3. Six have sprint qualifying and sprint. All sessions contain corners, drivers, race control, session info, session timing and weather. All 29 races and sprints have overtakes. Only five sessions have cor.json and 92 have radio metadata. images/manifest.json indexes visual assets. No dedicated results, championship standings or pit service feed was identified.

## Sample findings

- Australian ALB lap 10 in FP1 and race and Chinese VER lap 10 in qualifying and sprint span 126,004–178,249 bytes per telemetry file. Driver timing files span 6,161–17,396 bytes. Australian race session timing is 301,936 bytes. The tel object contains 17 channels and dataKey metadata. The schema explicitly allows throttle above 100 despite the reference table. Observed maximum 104. Brake values span 0–1.
- Australian ALB race lap 10 spans 86.03 s and about 5,223 m with speeds of 88–309 km/h. Initial distance is slightly negative. Raw Y spans over 17,000 units, incompatible with metres for this lap despite DATA_REFERENCE.md. Use relative geometry until calibrated. corners.json contains 14 X and Distance entries. cor.json has a separate nested layout.
- Australian FP1 ALB has two missing time strings in 24 rows. Race pin mixes numbers and 55 missing strings in 57 rows. Las Vegas FP1 has 16 telemetry files and all 18 session timing rows lack numeric lap times. Disable timed rankings there. Cause unknown.
- Australian race drivers.json lists 20 entries with driver, dn and team. The overtakes file has 321 candidate rows, 120 with x=0. The dictionary covers eight file families but omits overtakes. Use DATA_REFERENCE.md for exclusion codes and schemas/telemetry.schema.json for telemetry constraints.
- No full-season value validation was performed. Presence alone cannot establish session completeness or official classification.
