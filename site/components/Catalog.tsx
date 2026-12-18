import { countries, races, pad, stamp, type Race } from "@/lib/season";
import { track } from "@/lib/tracks";
import { Badge } from "./Standings";
import { ArrowRight } from "lucide-react";
export function Outline({ r }: { r: Race }) {
  const t = track(r);
  return (
    <svg viewBox="0 0 400 230" aria-label={r.circuit} role="img">
      <polyline
        points={t.path
          .filter((_, i) => i % 3 === 0)
          .map((p) => p.join(","))
          .join(" ")}
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
export default function Catalog({ circuits = false }: { circuits?: boolean }) {
  return (
    <main className="wrap hub">
      <div className="heading">
        <h1>{circuits ? "Circuit explorer" : "Race weekends"}</h1>
        <span>2026 · {races.length} rounds</span>
      </div>
      <div className="catalog">
        {races.map((r) => (
          <a
            className="panel"
            key={r.round}
            href={(circuits ? "/circuits/" : "/races/") + r.round}
          >
            <small>
              R{pad(r.round)} · {stamp(r.date)}
            </small>
            <Outline r={r} />
            <h2>
              <Badge iso={countries[r.round - 1]} />
              {circuits ? r.circuit : r.event}
            </h2>
            <p>
              {circuits
                ? r.event
                : track(r).sessions.length + " sessions · " + r.city}{" "}
              <ArrowRight />
            </p>
          </a>
        ))}
      </div>
    </main>
  );
}
