# Setup checkpoint

Initialized a standalone Git repository on main. Tracked empty directories with .gitkeep. No application dependencies or runtime yet.

Verification covers the requested directory layout and Git exclusions. No application tests exist yet.

## Telemetry source checkpoint

The ZIP is superseded by [TracingInsights/2026](https://github.com/TracingInsights/2026) (Apache-2.0 per GitHub). Run `sh scripts/sample-telemetry.sh` with Git and jq to reproduce the pinned partial clone and field lengths. The ignored data/2026 directory uses a no-checkout clone. Read selected blobs with git show.

Verified 914 samples in each of 17 channels for Australian GP practice 1, ALB lap 10, excluding dataKey. Verified [varadmore23/Gridline](https://github.com/varadmore23/Gridline) is a fork of TracingInsights/2026. The data checkout tracks origin/main on the fork and retains TracingInsights as upstream. Both existing and fresh clones passed the sample check. The application repository remains separate.

## Phase 0 complete

Reviewed f1 proj.txt and audited the pinned fork. See [audit](DATA_AUDIT.md), [coverage](coverage.csv) and [feature availability](DATA_AVAILABILITY.md). Two audit tests and snapshot counts passed. No new dependencies. Pause for review before [Phase 1](IMPLEMENTATION_PLAN.md).

## Phase 1 complete

Built a Next.js comparison workspace for six drivers on Australian GP race lap 10. The prepared snapshot covers 3,844 samples, nine channels and 14 turn markers. Five selectable traces share a distance cursor with the map. Added CSV export, reference-clock playback, methodology and three derived [pedal metrics](METRICS.md).

Verified the production build, 11 TypeScript tests with source checks, two Python audit tests and Chromium interaction checks at 320, 390, 768, 1024 and 1440 px. Production dependency audit reported zero known vulnerabilities. The mobile tests emulate viewport widths only. No deployment or remote application push.

Pause for review. Phase 2 covers broader event, driver, team and circuit navigation with coverage-aware states. Only the prepared lap is available today.

## Phase 2 complete

Added the dashboard, global search, championship progression, 23 weekend and circuit pages, 25 driver profiles and 11 constructor profiles. The telemetry comparison moved to /telemetry. The 115 sessions distinguish classifications from best eligible laps. See [results](RESULTS.md) for five absent qualifying entries and noncommercial licensing, and [tracks](TRACKS.md) for lap selection and two missing marker sets.

Verified the production build, 11 TypeScript and eight Python tests, all 174 circuit, session and profile URLs and Chromium interaction tests at desktop and mobile widths. The owner-only preview runs on port 3000 and restarts on wake. The production dependency audit reported no known vulnerabilities.

Paused for review. Phase 3 expands selectable laps and drivers beyond the Australian comparison and adds distance-aligned comparison overlays. Multi-driver circuit overlays, mini-sector deltas and more detailed stint, weather and race control views remain outside this checkpoint.

## Phase 3 review checkpoint

Added a five-light intro, responsive race illustrations, client routing, separate animated standings and career and team profiles. Replaced single-lap circuit playback with an interactive venue guide. The driver workspace and comparison controls now index 68,013 lap files. Added race strategy, Pirelli allocation, average pace, estimated stint trends and inferred overtakes. See TELEMETRY.md, PEOPLE.md, CIRCUIT_HISTORY.md and WEEKENDS.md.

Production build, 14 TypeScript tests and 15 Python tests passed. Chromium checked the five lights, navigation without document reloads, race tabs, both standings, circuit controls, solo and paired telemetry, CSV export, and layouts across 320–1440 px. The owner-only preview runs on port 3000 and restarts on wake.

Limitations include uncached trace retrieval, partial corner naming, telemetry gaps, noncommercial results licensing and separate asset rights. The circuit projection does not model terrain. Stop for design and usage review before further analytics.

The restarted preview lacked inherited network settings. Configured both remotes in the ignored data checkout to use the existing credential-free Cloud proxy. Verified uncached Miami, China, Japan and paired British GP laps on the production preview. The preview also passed all 115 session URLs, 69 race analysis URLs, 23 circuit guides and 36 profile routes. The application repository contains no proxy configuration.

## Phase 4 review checkpoint

The dashboard now opens with slower, skippable starting lights once per tab. Race facts and a lap-by-lap position chart replace its standings panels. The separate grid retains both rankings and uses the official colour marks at up to 66 CSS pixels. The supplied images are 96 px, so higher-density sources remain desirable. Team profiles emphasize chassis names. Buttons use sliding fills with reduced-motion support.

Every race includes progression, expandable tyre timelines, compound-filtered pace with fitted stint trends, and a pass explorer with lap, driver and sector controls. The analytics add top-ten laps, opening gain, ideal lap and consistency. Telemetry adds full-throttle share, longest continuous full throttle and braking distance. See WEEKENDS.md and METRICS.md for definitions and limitations. Pass events are inferred and raw pace drift can reflect fuel, traffic and weather as well as tyres.

Production build, 15 TypeScript tests, 16 Python tests and Chromium checks at 320–1440 px passed. Verified all 92 race analysis URLs, 115 session URLs, 23 circuits and 36 profiles. The mobile control regression test covers lap sliders, driver filter reset, stint expansion and all 11 team marks. Preview on port 3000 restarts on wake. Pause for design and usage review.

## Navigation and deployment checkpoint

Restyled the header and current route, added motion and reduced-motion support, and updated search with ranked accent-insensitive matches, result categories and keyboard navigation. The Vercel runtime retrieves validated laps by pinned revision over HTTPS. The cloud workspace keeps its existing Git-backed cache.

The production build and 15 unit tests passed. Chromium verified routing from search across 390–1440 px and the season suite at 320–1440 px. A representative pinned remote lap returned HTTP 200.
