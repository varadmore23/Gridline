"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ChartSpline, RotateCcw } from "lucide-react";
import css from "./RaceChart.module.css";

type Sample = {
  lap: number;
  pos: number | null;
  time: number | null;
  stint: number;
  tyre: string;
};
export type Row = {
  code: string;
  color: string;
  laps: Sample[];
  stints: {
    tyre: string;
    start: number;
    end: number;
    drift: number | null;
    count: number;
  }[];
};
type Props = { rows: Row[]; mode: "pace" | "position"; compound?: string };

const median = (a: number[]) => {
  a.sort((x, y) => x - y);
  const n = Math.floor(a.length / 2);
  return a.length % 2 ? a[n] : (a[n - 1] + a[n]) / 2;
};
const time = (value: number, digits = 3) => {
  const ms = Math.round(value * 1000);
  return (
    Math.floor(ms / 60000) +
    ":" +
    String(Math.floor(ms / 1000) % 60).padStart(2, "0") +
    (digits
      ? "." +
        String(ms % 1000)
          .padStart(3, "0")
          .slice(0, digits)
      : "")
  );
};
const pct = (n: number) => n + "%";
const tone = (color: string) => ({ "--trace": color }) as CSSProperties;

export default function RaceChart(props: Props) {
  return (
    <Graph
      key={
        props.mode +
        (props.compound ?? "") +
        props.rows.map((r) => r.code).join("")
      }
      {...props}
    />
  );
}

function Graph({ rows, mode, compound }: Props) {
  const pace = mode === "pace";
  const matches = (s: Sample) =>
    !compound || compound === "ALL" || s.tyre === compound;
  const presets = useMemo(
    () =>
      rows
        .filter((row) =>
          row.laps.some((s) =>
            pace ? matches(s) && s.time !== null : s.pos !== null,
          ),
        )
        .slice(0, pace ? 3 : 5)
        .map((r) => r.code),
    [rows, pace, compound],
  );
  const [picked, choose] = useState<string[] | null>(null);
  const [lap, seek] = useState<number | null>(null);
  const [focus, highlight] = useState("");
  const codes = picked ?? presets;
  const traces = useMemo(() => {
    const used = new Set<string>();
    const fallback = [
      "#c19aff",
      "#52e8ff",
      "#ffd569",
      "#f795da",
      "#92d64d",
      "#f0f4ff",
    ];
    return rows
      .filter((r) => codes.includes(r.code))
      .map((row) => {
        const color = used.has(row.color)
          ? (fallback.find((v) => !used.has(v)) ?? row.color)
          : row.color;
        used.add(color);
        return { ...row, color };
      });
  }, [rows, codes]);
  const maxLap = Math.max(2, ...rows.flatMap((r) => r.laps.map((s) => s.lap)));
  const end = Math.max(
    2,
    rows.length,
    ...rows.flatMap((r) => r.laps.map((s) => s.pos ?? 0)),
  );
  const times = traces.flatMap((r) =>
    r.laps.filter((s) => matches(s) && s.time !== null).map((s) => s.time!),
  );
  const low = pace
    ? times.length
      ? Math.floor(Math.min(...times) - 0.2)
      : 0
    : 1;
  const high = pace
    ? times.length
      ? Math.ceil(Math.max(...times) + 0.2)
      : 1
    : end;
  const x = (n: number) => (100 * (n - 1)) / (maxLap - 1);
  const y = (n: number) => (100 * (pace ? high - n : n - low)) / (high - low);
  const current = Math.min(maxLap, lap ?? (pace ? bestLap() : maxLap));
  function bestLap() {
    const counts = Array(maxLap + 1).fill(0);
    for (const row of traces)
      for (const p of row.laps)
        if (matches(p) && p.time !== null) counts[p.lap]++;
    return Math.max(1, counts.lastIndexOf(Math.max(...counts)));
  }
  function path(r: Row) {
    let last = -1;
    return r.laps
      .map((s) => {
        const val = pace ? (matches(s) ? s.time : null) : s.pos;
        if (val === null) return "";
        const line = (last === s.lap - 1 ? "L" : "M") + x(s.lap) + "," + y(val);
        last = s.lap;
        return line;
      })
      .join("");
  }
  const tickStep = maxLap > 62 ? 15 : 10;
  const marks = [
    1,
    ...Array.from(
      { length: Math.floor((maxLap - 5) / tickStep) },
      (_, i) => (i + 1) * tickStep,
    ),
    maxLap,
  ];
  const ticks = pace
    ? Array.from({ length: 6 }, (_, i) => low + ((high - low) * i) / 5)
    : [1, 5, 10, 15, 20, end].filter(
        (v, i, a) => v <= end && a.indexOf(v) === i,
      );
  function scrub(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = (e.clientX - rect.left) / rect.width;
    seek(
      Math.max(1, Math.min(maxLap, Math.round(fraction * (maxLap - 1)) + 1)),
    );
  }
  function toggle(code: string) {
    if (codes.includes(code)) {
      if (codes.length > 1) choose(codes.filter((c) => c !== code));
    } else choose([...codes.slice(-5), code]);
    highlight("");
  }
  return (
    <section
      className={css.frame}
      aria-label={pace ? "Tyre degradation chart" : "Race position chart"}
    >
      <div className={css.title}>
        <h2>
          <ChartSpline />
          {pace ? "Tyre degradation" : "Race progression"}
        </h2>
        <button
          onClick={() => {
            choose(null);
            seek(null);
            highlight("");
          }}
        >
          <RotateCcw /> Reset
        </button>
      </div>
      <div className={css.caption}>
        {pace
          ? "Clean lap times · Solid lines show estimated pace change per dry stint"
          : "Position at each lap end · Faint lines show the rest of the field"}
      </div>
      <div className={css.content}>
        <div className={css.graphArea}>
          <div className={css.plot} onPointerMove={scrub} onClick={scrub}>
            {ticks.map((v) => (
              <div key={v} className={css.row} style={{ top: pct(y(v)) }}>
                <span>{pace ? time(v, 1) : "P" + v}</span>
              </div>
            ))}
            {marks.map((v) => (
              <div key={v} className={css.col} style={{ left: pct(x(v)) }}>
                <span>{v}</span>
              </div>
            ))}
            <svg
              role="img"
              aria-label={
                pace
                  ? "Clean lap duration by race lap"
                  : "Running position by race lap"
              }
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {!pace &&
                rows
                  .filter((r) => !codes.includes(r.code))
                  .map((r) => (
                    <path
                      key={r.code}
                      d={path(r)}
                      stroke="#505562"
                      strokeWidth="1.2"
                      opacity=".54"
                    />
                  ))}
              {traces.map((r) => (
                <g
                  key={r.code}
                  opacity={focus && focus !== r.code ? 0.22 : 1}
                  stroke={r.color}
                >
                  {!pace ? (
                    <path d={path(r)} strokeWidth="2.5" />
                  ) : (
                    r.stints.map((st) => {
                      if (st.drift === null) return null;
                      const slope = st.drift;
                      const run = r.laps.filter(
                        (p) =>
                          matches(p) &&
                          p.lap >= st.start &&
                          p.lap <= st.end &&
                          p.time !== null,
                      );
                      if (run.length < 6) return null;
                      const intercept = median(
                        run.map((p) => p.time! - slope * p.lap),
                      );
                      const first = run[0].lap,
                        last = run[run.length - 1].lap;
                      return (
                        <path
                          key={st.start}
                          strokeWidth="2.7"
                          d={
                            "M" +
                            x(first) +
                            "," +
                            y(intercept + first * slope) +
                            "L" +
                            x(last) +
                            "," +
                            y(intercept + last * slope)
                          }
                        />
                      );
                    })
                  )}
                </g>
              ))}
            </svg>
            {pace && !times.length && (
              <div className={css.empty}>
                No eligible laps for this selection
              </div>
            )}
            {traces.map((r) => (
              <div
                key={r.code}
                style={{
                  ...tone(r.color),
                  opacity: focus && focus !== r.code ? 0.22 : 1,
                }}
              >
                {r.laps.map((p) => {
                  const v = pace ? (matches(p) ? p.time : null) : p.pos;
                  if (v === null) return null;
                  return (
                    <i
                      className={p.lap === current ? css.activeDot : css.dot}
                      key={p.lap}
                      style={{ top: pct(y(v)), left: pct(x(p.lap)) }}
                    />
                  );
                })}
              </div>
            ))}
            <div className={css.cursor} style={{ left: pct(x(current)) }}>
              <b>L{current}</b>
            </div>
          </div>
          <input
            type="range"
            aria-label={pace ? "Tyre analysis lap" : "Race progression lap"}
            min={1}
            max={maxLap}
            value={current}
            onChange={(e) => seek(Number(e.target.value))}
          />
        </div>
        <div className={css.readout}>
          <div className={css.readTitle}>
            Lap {current} <span>/ {maxLap}</span>
          </div>
          {traces.map((r) => {
            const sample = r.laps.find((p) => p.lap === current);
            const stint = r.stints.find(
              (st) => st.start <= current && st.end >= current,
            );
            const show = sample && matches(sample);
            const slope = stint?.drift;
            const before = r.laps.find((p) => p.lap === current - 1)?.pos;
            const delta = before && sample?.pos ? before - sample.pos : 0;
            return (
              <div
                key={r.code}
                className={css.stat}
                style={tone(r.color)}
                onPointerEnter={() => highlight(r.code)}
                onPointerLeave={() => highlight("")}
              >
                <b>{r.code}</b>
                <strong>
                  {pace
                    ? show && sample.time !== null
                      ? time(sample.time)
                      : "—"
                    : sample?.pos
                      ? "P" + sample.pos
                      : "—"}
                </strong>
                {pace ? (
                  <span>
                    {show ? sample.tyre : "—"} ·{" "}
                    {show && slope != null
                      ? (slope > 0 ? "+" : "") + slope.toFixed(3) + " s/lap"
                      : "No fit"}
                  </span>
                ) : (
                  <span>
                    {sample?.pos && before
                      ? delta === 0
                        ? "Held position"
                        : delta > 0
                          ? "↑ " + delta + " gained"
                          : "↓ " + -delta + " lost"
                      : "—"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className={css.filter}>
        Compare up to six drivers <small>{codes.length} / 6</small>
      </div>
      <div className={css.chips}>
        {rows.map((r) => {
          const active = traces.find((t) => t.code === r.code);
          return (
            <button
              key={r.code}
              aria-pressed={!!active}
              style={tone(active?.color ?? r.color)}
              onClick={() => toggle(r.code)}
              onPointerEnter={() => active && highlight(r.code)}
              onPointerLeave={() => highlight("")}
            >
              {r.code}
            </button>
          );
        })}
      </div>
      {pace && (
        <div className={css.note}>
          Each dot represents one eligible lap. A positive slope means slower
          laps. Trends require six clean laps on the same dry stint and also
          reflect fuel, traffic and weather.
        </div>
      )}
    </section>
  );
}
