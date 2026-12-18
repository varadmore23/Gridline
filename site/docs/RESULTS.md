# Championship snapshot

Gridline adapted the [Jolpica F1 2026 data](https://api.jolpi.ca/ergast/f1/2026/results/) by selecting fields, combining paginated records, matching telemetry event names and deriving cumulative points. The adapted dataset in `lib/data/results.json` is distributed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Retain credit, source and license links, identify changes and share adaptations under the same license. [Jolpica terms](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md) limit use to noncommercial projects unless authorized separately. Confirm permission before commercialization. This permission is separate from the telemetry license.

## Reproduce and verify

Run `python3 scripts/results.py` from the application root. The script uses only the Python standard library. It reuses cached pages in `work/results/`. Move that directory aside to request a complete refresh. Run `python3 -m unittest discover -s tests -p test_results.py` before publishing an update. The tests target the archived 2026 season.

The five endpoints under `https://api.jolpi.ca/ergast/f1/2026/` are driverstandings, constructorstandings, results, qualifying and sprint. The current snapshot requires 16 requests at 100 records per page. Fetches are sequential with at least one second between them. Respect the [current rate limits](https://github.com/jolpica/jolpica-f1/blob/main/docs/rate_limits.md), including any Retry-After header. The app serves a local snapshot. The updated date is the UTC cache acquisition date for driver standings.

## Coverage and semantics

- Jolpica is a community source. Its standings are recorded as supplied, without independent FIA verification. Round 23 has 25 ranked drivers and 11 constructors. The snapshot contains 506 race records, 501 qualifying records and 132 sprint records across six sprints. Australia has 19 qualifying entries and Spain has 20. Missing entries have no inferred time or position.
- Standings arrays follow source rank. The driver summary uses the first constructor in the source standings. Use each result's team for historical comparisons. Lawson drove for Red Bull in rounds 12–14 and RB F1 Team in other rounds.
- Progress is the cumulative sum of awarded sprint and race points through each round, starting at index zero for round one. A driver who did not compete carries forward the previous total. This calculation reconciles to each final standings total. It does not reconstruct the dates of any later decisions. Wins count race victories only.
- Position is the source ordering, including non-starters and retirements. Read status alongside position. Grid zero does not indicate pole. Race time strings include elapsed times or source gaps. Do not use lapped entries' time strings as comparable winner gaps. Empty strings indicate unavailable timing. Fastest rank and lap fields are nullable.
- Match TracingInsights by sourceEvent. The Bahrain Grand Prix in Malaysia corresponds to the Bahrain Grand Prix folder at Sepang. Brazilian Grand Prix corresponds to São Paulo Grand Prix. Coordinate fields are geographic degrees from the circuit listing.
