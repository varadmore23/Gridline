import Link from "next/link";
import data from "@/lib/data/weekends.json";
import { color, driver, type Race } from "@/lib/season";
import styles from "./analysis.module.css";

export function lapTime(time: number | null) {
  if (time === null) return "—";
  const ms = Math.round(time * 1000);
  return (
    Math.floor(ms / 60000) +
    ":" +
    ((ms % 60000) / 1000).toFixed(3).padStart(6, "0")
  );
}

const colors: Record<string, string> = {
  SOFT: "#ff5c6b",
  MEDIUM: "#ffcf49",
  HARD: "#e8ebf3",
  INTERMEDIATE: "#40d190",
  WET: "#5094ff",
};
const names = ["HARD", "MEDIUM", "SOFT"];
function tyre(t: string, hard: number) {
  return names.includes(t)
    ? "C" + (hard + names.indexOf(t))
    : t === "None"
      ? "?"
      : t[0];
}

export function Allocation({ round }: { round: number }) {
  const w = data.find((d) => d.round === round)!;
  return (
    <div className={styles.key}>
      {names.map((name, i) => (
        <span key={name} style={{ color: colors[name] }}>
          ● C{w.hard + i} {name}
        </span>
      ))}
      <a
        className={styles.source}
        href={w.source}
        target="_blank"
        rel="noreferrer"
      >
        Pirelli selection ↗
      </a>
    </div>
  );
}

import RaceChart, { type Row } from "@/components/RaceChart";
import PassStudio from "@/components/PassStudio";
import {
  ArrowUpRight,
  Flag,
  Timer,
  ArrowLeftRight,
  Route,
  Activity,
} from "lucide-react";
import type { CSSProperties } from "react";

function prepare(r: Race) {
  const w = data[r.round - 1];
  const colorsByCode = Object.fromEntries(
    r.results.map((d, i) => [
      d.code,
      r.results.slice(0, i).some((x) => x.team === d.team)
        ? "color-mix(in srgb," + color(d.team) + " 56%,white)"
        : color(d.team),
    ]),
  );
  const rows = r.results.map((x) => {
    const d = w.drivers.find((d) => d.code === x.code);
    const trace: [number, number | null, number | null, number][] = JSON.parse(
      d?.trace ?? "[]",
    );
    const laps = trace.map(([lap, pos, time, stint]) => ({
      lap,
      pos,
      time,
      stint,
      tyre: d!.stints[stint - 1].tyre,
    }));
    return {
      code: x.code,
      color: colorsByCode[x.code],
      laps,
      stints: d?.stints ?? [],
      pits: d?.pits ?? [],
      ideal: d?.ideal ?? null,
      team: x.team,
    };
  });
  return {
    rows,
    w,
    total: Math.max(...r.results.map((x) => x.laps)),
    colorsByCode,
  };
}
type Driver = ReturnType<typeof prepare>["rows"][number];
function label(d: Driver) {
  return (
    <Link className={styles.who} prefetch={false} href={"/drivers/" + d.code}>
      <i style={{ background: d.color }} />
      {d.code}
    </Link>
  );
}
function spread(times: number[]) {
  if (times.length < 3) return null;
  function median(a: number[]) {
    a.sort((x, y) => x - y);
    return (
      (a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2
    );
  }
  const mid = median([...times]);
  return median(times.map((t) => Math.abs(t - mid)));
}
function paceRows(rows: Driver[], filter = "") {
  return rows
    .map((d) => {
      const times = d.laps.flatMap((l) =>
        l.time !== null && (!filter || l.tyre === filter) ? [l.time] : [],
      );
      return {
        ...d,
        count: times.length,
        mean: times.length
          ? times.reduce((a, b) => a + b, 0) / times.length
          : null,
        spread: spread(times),
      };
    })
    .sort((a, b) => (a.mean ?? Infinity) - (b.mean ?? Infinity));
}
function Progression({ rows }: { rows: Driver[] }) {
  const series: Row[] = rows
    .filter((x) => x.laps.length)
    .map(({ code, color, laps, stints }) => ({ code, color, laps, stints }));
  return <RaceChart rows={series} mode="position" />;
}
export function RaceOverview({ r }: { r: Race }) {
  const { rows, w, total } = prepare(r);
  const leader = paceRows(rows).find((x) => x.mean !== null);
  const facts = [
    {
      label: "Quickest mean pace",
      value: leader ? lapTime(leader.mean) : "—",
      extra: leader?.code,
      view: "pace",
      Icon: Timer,
    },
    {
      label: "Inferred passes",
      value: w.moves.length,
      extra: "Race",
      view: "passes",
      Icon: ArrowLeftRight,
    },
    {
      label: "Pit lane visits",
      value: rows.reduce((s, x) => s + x.pits.length, 0),
      extra: "Matched",
      view: "strategy",
      Icon: Route,
    },
    {
      label: "Laps led",
      value: rows[0].laps.filter((l) => l.pos === 1).length,
      extra: rows[0].code + " / " + total,
      view: "position",
      Icon: Flag,
    },
  ];
  return (
    <>
      <div className={styles.facts}>
        {facts.map(({ label, value, extra, view, Icon }) => (
          <Link key={view} href={"/races/" + r.round + "?view=" + view}>
            <small>
              <Icon />
              {label}
              <ArrowUpRight />
            </small>
            <div>
              {value} <span>{extra}</span>
            </div>
          </Link>
        ))}
      </div>
      <Progression rows={rows} />
    </>
  );
}
export function Analysis({
  r,
  view,
  compound,
}: {
  r: Race;
  view: string;
  compound?: string;
}) {
  const { rows, w, total, colorsByCode } = prepare(r);
  if (view === "passes")
    return (
      <PassStudio
        moves={w.moves}
        roster={w.roster}
        total={total}
        colors={colorsByCode}
      />
    );
  if (view === "position")
    return (
      <>
        <Progression rows={rows} />
        <section className="panel">
          <div className="caption">
            <h2>
              <Flag />
              Track position
            </h2>
          </div>
          <p className="notice">
            Lap-end positions only. Opening gain uses the starting grid and the
            end of lap one.
          </p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Driver",
                    "Opening gain",
                    "Best position",
                    "Laps led",
                    "Top 10 laps",
                    "Observed laps",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((d, i) => {
                  const positions = d.laps.flatMap((l) =>
                    l.pos === null ? [] : [l.pos],
                  );
                  const first = d.laps.find((l) => l.lap === 1)?.pos;
                  const gain =
                    first && r.results[i].grid
                      ? r.results[i].grid - first
                      : null;
                  return (
                    <tr key={d.code}>
                      <td>{label(d)}</td>
                      <td>
                        {gain === null ? "—" : (gain > 0 ? "+" : "") + gain}
                      </td>
                      <td>
                        {positions.length ? "P" + Math.min(...positions) : "—"}
                      </td>
                      <td>
                        {positions.length
                          ? positions.filter((p) => p === 1).length
                          : "—"}
                      </td>
                      <td>
                        {positions.length
                          ? positions.filter((p) => p <= 10).length
                          : "—"}
                      </td>
                      <td>{positions.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  if (view === "strategy")
    return <Strategy rows={rows} total={total} round={r.round} hard={w.hard} />;
  const available = [...names, "INTERMEDIATE", "WET"].filter((t) =>
    rows.some((d) => d.stints.some((s) => s.tyre === t)),
  );
  const selected = compound && available.includes(compound) ? compound : "";
  const order = paceRows(rows, selected);
  const best = order[0].mean ?? 0,
    range = Math.max(0.001, ...order.map((x) => (x.mean ?? best) - best));
  return (
    <>
      <div className="choices" aria-label="Compare pace by compound">
        {["", ...available].map((t) => (
          <Link
            key={t}
            aria-current={selected === t ? "page" : undefined}
            href={"?session=Race&view=pace" + (t ? "&tyre=" + t : "")}
            scroll={false}
          >
            {t && <b style={{ color: colors[t] }}>●</b>}
            {t
              ? names.includes(t)
                ? tyre(t, w.hard) + " " + t.toLowerCase()
                : t.toLowerCase()
              : "All tyres"}
          </Link>
        ))}
      </div>
      <RaceChart
        rows={rows.filter((d) => d.laps.length)}
        mode="pace"
        compound={selected || undefined}
      />
      <section className="panel">
        <div className="caption">
          <h2>
            <Activity />
            Clean race pace
          </h2>
        </div>
        <p className="notice">
          Bars show seconds behind the quickest mean. Spread is the median
          absolute deviation of at least three clean laps. Ideal time combines
          the fastest verified sectors across all tyres.
        </p>
        <div className="scroll">
          <div className={styles.pace}>
            <div className={styles.columns}>
              <span>Driver</span>
              <span>Mean lap</span>
              <span>Gap to quickest</span>
              <span>Spread</span>
              <span>Clean laps</span>
              <span>Ideal lap</span>
            </div>
            {order.map((d) => (
              <div key={d.code} className={styles.paceRow}>
                {label(d)}
                <strong>{lapTime(d.mean)}</strong>
                <div className={styles.gap}>
                  {d.mean === null ? (
                    "—"
                  ) : (
                    <>
                      <i
                        style={{
                          width: (100 * (d.mean - best)) / range + "%",
                          background: d.color,
                        }}
                      />
                      <span>
                        {d.mean === best
                          ? "Reference"
                          : "+" + (d.mean - best).toFixed(3)}
                      </span>
                    </>
                  )}
                </div>
                <span>
                  {d.spread === null ? "—" : d.spread.toFixed(3) + " s"}
                </span>
                <span>{d.count}</span>
                <span>{lapTime(d.ideal)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
function Strategy({
  rows,
  total,
  round,
  hard,
}: {
  rows: Driver[];
  total: number;
  round: number;
  hard: number;
}) {
  const ticks = Array.from(
    { length: Math.floor((total - 1) / 10) },
    (_, i) => (i + 1) * 10,
  );
  return (
    <section className="panel">
      <div className="caption">
        <h2>
          <Route />
          Pit strategy
        </h2>
        <small>{total} laps</small>
      </div>
      <Allocation round={round} />
      <p className="notice">
        Each segment covers a tyre stint. Expand a driver for stint lengths,
        lane times and links to individual laps. Lane visits include transit and
        any stoppages.
      </p>
      <div className="scroll">
        <div className={styles.board}>
          <div className={styles.axis}>
            <span>Driver</span>
            <div>
              <strong>L1</strong>
              {ticks
                .filter((t) => total - t > 3)
                .map((t) => (
                  <b key={t} style={{ left: (100 * t) / total + "%" }}>
                    {t}
                  </b>
                ))}
              <strong>L{total}</strong>
            </div>
            <span>Stops</span>
          </div>
          {rows.map((d) => (
            <details key={d.code} className={styles.strategy}>
              <summary>
                <strong style={{ borderLeftColor: d.color }}>{d.code}</strong>
                <div className={styles.track}>
                  {ticks.map((t) => (
                    <i key={t} style={{ left: (100 * t) / total + "%" }} />
                  ))}
                  {!d.stints.length && <small>No timing</small>}
                  {d.stints.map((s) => {
                    const n = s.end - s.start + 1,
                      text = tyre(s.tyre, hard);
                    return (
                      <span
                        key={s.start}
                        title={
                          s.tyre +
                          " · L" +
                          s.start +
                          "–" +
                          s.end +
                          " · " +
                          n +
                          " laps"
                        }
                        style={
                          {
                            "--tyre": colors[s.tyre] ?? "#a1a6b2",
                            left: (100 * (s.start - 1)) / total + "%",
                            width: (100 * n) / total + "%",
                          } as CSSProperties
                        }
                      >
                        {n / total > 0.07 && <b>{text}</b>}
                        {n / total > 0.19 && <em>{n} laps</em>}
                      </span>
                    );
                  })}
                </div>
                <span>
                  {d.laps.length ? d.pits.length : "—"} <ArrowUpRight />
                </span>
              </summary>
              <div className={styles.log}>
                {d.stints.map((s, i) => (
                  <Link
                    prefetch={false}
                    key={i}
                    href={
                      "/telemetry?driver=" +
                      d.code +
                      "&round=" +
                      round +
                      "&lap=" +
                      s.start
                    }
                  >
                    <b style={{ color: colors[s.tyre] }}>
                      {tyre(s.tyre, hard)} · L{s.start}–{s.end}
                    </b>
                    {s.end - s.start + 1} laps ↗
                  </Link>
                ))}
                {d.pits.map((p) => (
                  <span key={p.lap}>
                    Pit L{p.lap}
                    <b>{lapTime(p.seconds)}</b>
                  </span>
                ))}
                {!d.laps.length && "No recorded stints."}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
