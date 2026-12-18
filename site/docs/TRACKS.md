# Circuit and session snapshots

Run `sh scripts/sample-telemetry.sh` once to initialize the partial clone. Then use `python3 scripts/tracks.py` and `python3 -m unittest discover -s tests -p test_tracks.py` with Python 3.10+ and Git supporting --no-lazy-fetch. The script resolves paths at scripts/telemetry.rev, batches missing blobs from the upstream promisor and atomically replaces lib/data/tracks.json. Review exceptions when revising the source pin. Data adapted from [TracingInsights 2026](https://github.com/TracingInsights/2026/tree/c630979ebb5a7ecf58baf0dcb36641a2a89fe509) under [Apache 2.0](../public/TracingInsights-LICENSE.txt).

## Timing semantics

The 115 Grand Prix sessions use session_laptimes.json. Results rank each driver's fastest eligible recorded lap in seconds across the entire session. They do not represent grid order, classification or points. A lap needs positive numeric time, accurate timing, explicit non-deletion, green status 1 and no pit timestamps. Race and sprint opening laps are excluded. Lap counts include all observed timing rows, including ineligible rows. Null means no eligible time, including every Las Vegas FP1 participant. Drivers absent from timing have no row.

## Geometry and telemetry

The trace represents one driver and lap per event. Among the five quickest eligible laps with valid sectors, choose the fastest available with numeric aligned channels, increasing time and distance and a continuous projected path. Sector totals must agree within 3 ms and telemetry must span the timed lap within 1 ms. A gap greater than 25 SVG units, including the closure, fails the geometry check. All 23 selected traces matched their session's fastest eligible lap in this snapshot.

- Use race laps except for Monaco and Hungary. Monaco race samples had missing or collapsed positions and Hungary race traces had jumps. Qualifying supplied valid alternatives. Read session, driver and lap on the track object for provenance.
- Project XY into a 400 × 230 viewport using principal-axis rotation and uniform scaling with 22 units of padding. Screen Y increases downward. The 15,083 points retain their original ordering, without smoothing or interpolation. Length measures rounded telemetry distance span in metres, which differs from official circuit length.
- Time, distance, speed, throttle, brake and gear arrays share each path sample's index. Units are seconds, metres, km/h, percent, binary brake and gear number. Preserve throttle overshoot.
- Sector indices use nearest recorded time to cumulative sectors one and two. Corner indices use nearest telemetry distance to Race/corners.json Distance. Hungary uses MVDistance for numbered corners because Distance contains repeated and reversed values. Lettered variants 1A and 12A are excluded. These are approximate map markers.
- Spanish and Bahrain events lack corner distances. Their empty arrays mean unavailable. The latter folder is labelled Bahrain Grand Prix by upstream but its session_info.json lists round 16 in Kuala Lumpur, Malaysia, circuit key 12. Its corners.json confirms Kuala Lumpur and MAS.
