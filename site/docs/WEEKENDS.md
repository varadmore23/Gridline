# Weekend analysis

Routes use a numeric round, a session name and an optional race view. For example, `/races/1?session=Race&view=pace&tyre=MEDIUM` compares clean medium-tyre times for the Australian GP. Pit strategy and overtakes use the `strategy` and `passes` views.

Run `sh scripts/sample-telemetry.sh` once to prepare the pinned partial clone. From the project root run `python3 -m scripts.weekends` then `python3 -m unittest discover -s tests -p test_weekends.py`. The job reads only the 23 race timing files and corresponding pass logs. Git reuses cached blobs. [TracingInsights](https://github.com/TracingInsights/2026) provides the telemetry, timing and inferred pass events under [Apache 2.0](../public/TracingInsights-LICENSE.txt). The script adapts these records into a compact offline snapshot. For race classifications see [Jolpica coverage and license](RESULTS.md).

## Interpretation

- **Recorded timing.** Practice and sprint qualifying show minutes, seconds and milliseconds, with a dash for a missing time. See [lap eligibility](TRACKS.md).
- **Derived mean pace.** Arithmetic mean of positive, accurate, explicitly undeleted, fully green race laps after lap 1 without pit entry or exit timestamps. Filtering by compound recalculates the mean using only that tyre. Eligible sample counts accompany every mean. Drivers can have very different stint lengths and conditions.
- **Estimated degradation proxy.** For each dry stint with at least six eligible laps, take the median of all pairwise changes in seconds divided by elapsed laps. This Theil–Sen slope is robust to isolated outliers. A positive slope indicates slowing. Traffic, weather, fuel burn and race management remain confounders. Avoid interpreting this as isolated physical wear.
- **Derived pit strategy.** Consecutive records sharing a stint ID and compound form the stint display. Each recorded pit entry with a later exit on the immediately following lap counts as one lane visit. An interval includes transit and possible race suspensions. It cannot measure stationary service. Incomplete visits are omitted, and a stint change alone does not prove a stop.
- **Inferred passes.** Keep only TracingInsights events with exclusion code zero. These include net start changes and re-passes. The event sector is the loop where the order changed. A sector of zero indicates start or unknown. Driver totals are reconciled against source made and lost counters during ingestion. Lap 1 includes the opening sequence and later lap-one passes. Counts are timing-based estimates.

## Pirelli dry compound selections

The hard, medium and soft designations use the three consecutive compounds in each cited 2026 allocation. Intermediate and wet tyres remain separate. Race metadata maps round 16 to Sepang in Malaysia. The hard compound number and press release are maintained in scripts/weekends.py.

| Round | Race | Hard | Medium | Soft | Source |
|---|---|---|---|---|---|
| 1 | Australian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/melbourne-writes-the-first-chapter-of-the-new-f1-season/) |
| 2 | Chinese Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/the-first-sprint-of-the-season-in-shanghai/) |
| 3 | Japanese Grand Prix | C1 | C2 | C3 | [Pirelli](https://press.pirelli.com/the-suzuka-challenge-with-the-hardest-trio-in-the-range/) |
| 4 | Miami Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-softest-trio-for-the-challenges-of-miami-and-montreal/) |
| 5 | Canadian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-softest-trio-for-the-challenges-of-miami-and-montreal/) |
| 6 | Monaco Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-tyre-compound-selections-for-monte-carlo-and-barcelona/) |
| 7 | Barcelona Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/the-tyre-compound-selections-for-monte-carlo-and-barcelona/) |
| 8 | Austrian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-full-pirelli-range-for-spielberg-and-silverstone/) |
| 9 | British Grand Prix | C1 | C2 | C3 | [Pirelli](https://press.pirelli.com/the-full-pirelli-range-for-spielberg-and-silverstone/) |
| 10 | Belgian Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/the-compounds-selected-for-belgium-and-hungary/) |
| 11 | Hungarian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-compounds-selected-for-belgium-and-hungary/) |
| 12 | Dutch Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-zandvoort-monza-and-madrid/) |
| 13 | Italian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-zandvoort-monza-and-madrid/) |
| 14 | Spanish Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-zandvoort-monza-and-madrid/) |
| 15 | Azerbaijan Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/tyre-compound-selections-for-baku-sepang-and-singapore/) |
| 16 | Bahrain Grand Prix in Malaysia | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/tyre-compound-selections-for-baku-sepang-and-singapore/) |
| 17 | Singapore Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/tyre-compound-selections-for-baku-sepang-and-singapore/) |
| 18 | United States Grand Prix | C2 | C3 | C4 | [Pirelli](https://press.pirelli.com/the-compound-selection-for-austin-mexico-city-and-so-paulo/) |
| 19 | Mexico City Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-compound-selection-for-austin-mexico-city-and-so-paulo/) |
| 20 | Brazilian Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/the-compound-selection-for-austin-mexico-city-and-so-paulo/) |
| 21 | Las Vegas Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-the-final-three-races-of-the-season/) |
| 22 | Qatar Grand Prix | C1 | C2 | C3 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-the-final-three-races-of-the-season/) |
| 23 | Abu Dhabi Grand Prix | C3 | C4 | C5 | [Pirelli](https://press.pirelli.com/tyre-compounds-selected-for-the-final-three-races-of-the-season/) |

## Race charts

Each trace stores lap number, lap-end position, eligible seconds and one-based stint index. Nulls preserve missing position or excluded pace. Count laps led and top-ten laps from available positions. Ideal time combines the fastest three respective sectors from at least two eligible laps whose sector sums agree within 3 ms. It describes a hypothetical lap across the race. Pace spread uses the median absolute deviation from the selected median with at least three laps. Stint trends include fuel burn, traffic and track evolution.

[TracingInsights](https://tracinginsights.com/) inspired the sector, top-ten and throttle comparisons. Button transitions adapt the Pan and Mimas ideas from [Codrops](https://tympanus.net/Development/ButtonHoverStyles/). Standings use 96 px official colour marks from media.formula1.com under common/f1/2026/{slug}/2026{slug}logo.webp. Rights remain with their owners.
