import { Trophy, Timer, FlagTriangleRight, ArrowUpRight } from "lucide-react";
import circuitHistory from "@/lib/data/circuit-history.json";
import { track } from "@/lib/tracks";
import type { Race } from "@/lib/season";
import TrackView from "@/components/Track";
import s from "@/app/circuits/atlas.module.css";
export default function Atlas({ r }: { r: Race }) {
  const c = circuitHistory[r.round - 1];
  const t = track(r);
  const names: Record<string, string> = {};
  for (const [key, value] of Object.entries(c.names))
    if (value) names[key] = value;
  return (
    <>
      <TrackView
        key={r.round}
        title={r.circuit}
        path={t.path}
        turns={t.turns}
        sectors={t.sectors}
        names={names}
      />
      <div className={s.history}>
        <section>
          <small>
            <Trophy />
            Most wins · {c.wins}
          </small>
          <h2>{c.leaders.join(" & ")}</h2>
          <p>{c.starts} Grands Prix through 2026</p>
        </section>
        <section>
          <small>
            <FlagTriangleRight />
            2025 winner
          </small>
          <h2>{c.previous.join(" & ") || "No race held"}</h2>
          <p>First Grand Prix · {c.first}</p>
        </section>
        <section>
          <small>
            <Timer />
            Race lap record
          </small>
          <h2>{c.record}</h2>
          <p>
            {c.holder} · {c.year}
          </p>
        </section>
      </div>
      <div className={s.sources}>
        <a href={c.url} target="_blank" rel="noreferrer">
          Circuit facts <ArrowUpRight />
        </a>
        <a
          href={
            "https://api.jolpi.ca/ergast/f1/circuits/" +
            c.id +
            "/results/1/?limit=100"
          }
          target="_blank"
          rel="noreferrer"
        >
          Winners <ArrowUpRight />
        </a>
        {c.cornerSource && (
          <a href={c.cornerSource} target="_blank" rel="noreferrer">
            Corner reference <ArrowUpRight />
          </a>
        )}
      </div>
      <p className={s.note}>
        The 3D view tilts a flat telemetry trace. Corner markers are
        approximate. Labels include selected names and nearby landmarks. Wins include previous layouts at this venue. Record times
        follow the published 2026 circuit guide.
      </p>
    </>
  );
}
