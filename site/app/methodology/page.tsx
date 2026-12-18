import { metricRegistry } from "@/lib/metrics";
export default function Page() {
  return (
    <main className="wrap hub prose">
      <h1>Methodology</h1>
      <h2>Championship and classification</h2>
      <p>
        Recorded results, points and wins come from Jolpica F1. Progression sums
        Grand Prix and sprint points by round and matches the final standings
        for 25 drivers and 11 constructors. The chart follows the final top
        five. Podiums count Grand Prix finishes in positions 1–3. Driver
        profiles use race-specific team assignments. Five qualifying rows are
        absent from the source across rounds 1 and 14.
      </p>
      <h2>Session timing</h2>
      <p>
        Practice and sprint qualifying rank the best clean lap in each session.
        Timing must be positive, marked accurate and explicitly undeleted, with
        green track status and no pit timestamps. Missing times appear as a
        dash. Lap counts include all observed records. This method cannot
        establish grid positions.
      </p>
      <h2>Circuit explorer</h2>
      <p>
        Each diagram follows one measured lap from TracingInsights. Coordinates
        are rotated and uniformly scaled. Monaco and Hungary use qualifying
        because the race recordings failed geometry checks. Bahrain in Malaysia
        and Spain lack verified turn distances. The 3D view projects a flat
        circuit. It does not model terrain or banking.
      </p>
      <h2>Race analysis</h2>
      <p>
        Average race pace uses the arithmetic mean of eligible green laps after
        lap one. Tyre trends estimate the median of pairwise time changes per
        lap within dry stints with at least six eligible laps. Fuel burn,
        traffic and weather also change these times. Pit intervals include lane
        transit. Inferred passes include starts and re-passes after source
        exclusions. Pirelli selections describe the compounds available for each
        weekend.
      </p>
      <h2>Lap telemetry</h2>
      <p>
        Select a weekend, session and recorded lap for one or two drivers. The
        cursor compares the nearest sample at a common distance. Missing timing
        or invalid traces can limit comparisons. Asterisks indicate incomplete
        or ineligible timing. The comparison metrics below are derived from
        sampled pedal inputs.
      </p>
      {metricRegistry.map((m) => (
        <p key={m.name}>
          <strong>{m.name} · Derived</strong> {m.formula} {m.limitation}
        </p>
      ))}
      <h2>Sources and use</h2>
      <p>
        This independent archive covers the 2026 season. The adapted Jolpica
        results dataset is available for noncommercial use with attribution and
        share-alike terms. Telemetry is adapted under Apache 2.0. Weekend
        banners are generated illustrations. The animated standings show
        championship order. Team imagery and driver photographs remain subject
        to their owners’ rights.
      </p>
    </main>
  );
}
