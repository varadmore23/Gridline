"use client";
import Link from "next/link";
import { useState } from "react";
import { ChartSpline } from "lucide-react";
type Series = { name: string; progress: number[]; color: string };
export default function Progress({
  series,
  events,
}: {
  series: Series[][];
  events: string[];
}) {
  const [which, choose] = useState(0),
    [i, round] = useState(events.length - 1);
  const rows = series[which],
    max = Math.ceil(rows[0].progress.at(-1)! / 100) * 100;
  return (
    <section className="panel">
      <div className="caption">
        <h2>
          <ChartSpline />
          Championship progression
        </h2>
        <div className="tabs">
          {["Drivers", "Teams"].map((s, j) => (
            <button
              aria-pressed={which === j}
              key={s}
              onClick={() => choose(j)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="trend">
        <div>
          <svg
            viewBox="0 0 610 190"
            preserveAspectRatio="none"
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              round(
                Math.max(
                  0,
                  Math.min(
                    events.length - 1,
                    Math.round(
                      ((((e.clientX - rect.left) / rect.width) * 610 - 35) /
                        565) *
                        (events.length - 1),
                    ),
                  ),
                ),
              );
            }}
          >
            {[0, 1, 2, 3, 4].map((j) => (
              <g key={j}>
                <text x={0} y={14 + j * 41}>
                  {(max * (4 - j)) / 4}
                </text>
                <path
                  d={"M35 " + (10 + j * 41) + "h565"}
                  stroke="#34363e"
                  strokeDasharray="4 4"
                />
              </g>
            ))}
            <path
              d={"M" + (35 + (565 * i) / (events.length - 1)) + " 10v164"}
              stroke="#a9adba"
            />
            {rows.map((r) => (
              <g key={r.name}>
                <polyline
                  strokeWidth="2.4"
                  stroke={r.color}
                  points={r.progress
                    .map((v, j) =>
                      [
                        35 + (565 * j) / (events.length - 1),
                        174 - (164 * v) / max,
                      ].join(","),
                    )
                    .join(" ")}
                  fill="none"
                />
                <circle
                  cx={35 + (565 * i) / (events.length - 1)}
                  cy={174 - (164 * r.progress[i]) / max}
                  fill={r.color}
                  r="4"
                />
              </g>
            ))}
          </svg>
          <input
            aria-label="Championship round"
            type="range"
            min={0}
            max={events.length - 1}
            value={i}
            onChange={(e) => round(+e.target.value)}
          />
        </div>
        <div>
          <Link href={"/races/" + (i + 1)}>
            R{i + 1} · {events[i]}
          </Link>
          {rows.map((r) => (
            <p key={r.name}>
              <i style={{ background: r.color }} />
              {r.name}
              <strong>{r.progress[i]}</strong>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
