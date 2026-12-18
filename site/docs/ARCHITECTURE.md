# Phase 1 architecture

Next.js App Router with strict TypeScript validates a versioned snapshot using Zod on the server. Query parameters a and b select distinct drivers from a closed roster. Only two selected traces and roster summaries pass to the browser. No online Git access or secrets are required to serve requests. See [data preparation and caching](DATA_PIPELINE.md).

The comparison view uses one metre-based cursor across five channels and a relative XY map. Binary search selects the nearest recorded sample per driver. The cursor stops at the shorter final distance. Source lap times and per-driver metrics still use complete laps. Playback follows the first driver’s sample clock. Sector markers approximate boundaries using the first sample at or after the split. The second driver can be swapped into the reference position. The diagram rotates and uniformly scales raw coordinates without assigning physical units.

React components use native controls and SVG. CSS variables define graphite surfaces, crimson controls, team accents, a teammate fallback, optional amber/blue traces and separate sector colors. Self-hosted Inter and Barlow Condensed pair with system monospace. Reduced motion removes chart animation and smooth scrolling. Playback always requires user input.

The telemetry fork remains outside application history. For broader event coverage, shard the snapshot by revision, session, lap and driver. Use the same validators and [metric registry](METRICS.md) before exposing additional comparisons.

## Phase 2 routing

The root serves the season dashboard. Driver codes, constructor slugs and numeric rounds identify pages. Session names are query parameters under /races/[id]. Global search indexes the 2026 snapshot. The original lap workspace is at /telemetry with the same driver query parameters.

Server components join [results](RESULTS.md) to [tracks](TRACKS.md) by verified event alias. The dashboard passes only top-five progress series and latest race summaries to client controls. Circuit pages send only the selected circuit’s trace and summaries. The 2D map uses the selected lap’s recorded timestamps and preserves position across color mode changes. No external API key or runtime network fetch is needed.

## Phase 3 redesign

The shared header and internal navigation use Next.js client routing. Loading boundaries give immediate feedback as dynamic pages stream in. Large lists disable speculative fetches where a link would trigger lap ingestion. The once-per-tab lights intro is skippable and respects reduced motion. Race cards and detail banners reuse six WebP illustration sheets. Each sheet covers four locations and is positioned by round. Track diagrams are independent of these illustrations.

Standings use /standings and /standings?view=teams. Profiles use /drivers/[code] and /teams/[slug]. Old constructor routes redirect to Teams. The circuit directory selects a venue with ?round=, and individual guides retain their numeric paths. The circuit view sends geometry and historical context, while the driver lap workspace streams the requested traces after showing its selectors. This replaces the Phase 2 comparison-only constraint. See TELEMETRY.md for the new runtime requirement.
