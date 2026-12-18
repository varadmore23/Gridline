"use client";
import {
  useEffect,
  useRef,
  useState,
  useMemo,
  type CSSProperties,
} from "react";
import {
  Activity,
  BookOpen,
  Download,
  GitCompareArrows,
  Gauge,
  Play,
  Pause,
  RotateCcw,
  Route,
  SlidersHorizontal,
  X,
  Info,
  ChartNoAxesCombined,
  StepBack,
  StepForward,
} from "lucide-react";

import { metrics, metricRegistry } from "@/lib/metrics";
import { clock, type Trace } from "./telemetry/config";
import {
  Plot,
  MapView,
  channels,
  Channel,
  nearest,
  read,
  boundaries,
} from "./telemetry/plots";

const colors: Record<string, string> = {
  "Racing Bulls": "#94a5ff",
  "Aston Martin": "#28c6ad",
  Alpine: "#fa97cc",
  Audi: "#ff8e6b",
  Williams: "#609aff",
  Cadillac: "#d5ced3",
  "Haas F1 Team": "#e0e1ea",
  Ferrari: "#ff4257",
  Mercedes: "#38e2cf",
  McLaren: "#ff9c39",
  "Red Bull Racing": "#699cff",
};
type Props = {
  laps: Trace[];
  revision: string;
  session: string;
  round: number;
  event: string;
  turns: number[];
};
export default function Console({
  laps,
  revision,
  session,
  round,
  event,
  turns,
}: Props) {
  const [a, b] = laps;
  const end = Math.min(...laps.map((l) => l.points.at(-1)!.distance));
  const start = Math.max(0, ...laps.map((l) => l.points[0].distance));
  const [channel, change] = useState<Channel>("Speed"),
    [distance, set] = useState(Math.max(start, Math.min(2460, end))),
    [playing, play] = useState(false),
    [rate, speed] = useState(1);
  const [mode, show] = useState(""),
    dialog = useRef<HTMLDialogElement>(null);
  const [contrast, toggle] = useState(false);
  useEffect(() => {
    toggle(sessionStorage.getItem("contrast") === "true");
  }, []);
  const seek = (d: number) => {
    play(false);
    set(Math.max(start, Math.min(end, d)));
  };
  const points = laps.map((l) => nearest(l.points, distance));
  const derived = useMemo(() => laps.map((l) => metrics(l.points)), [laps]);
  const open = (m: string) => {
    play(false);
    show(m);
    dialog.current?.showModal();
  };
  const marks = boundaries(a);
  const sector = distance < marks[1] ? 0 : distance < marks[2] ? 1 : 2;
  useEffect(() => {
    if (!playing) return;
    const initial = distance >= end ? 0 : nearest(a.points, distance).time;
    const t = performance.now();
    let frame = 0,
      index = 0;
    function tick(now: number) {
      const elapsed = initial + ((now - t) * rate) / 1000;
      while (index < a.points.length - 1 && a.points[index + 1].time <= elapsed)
        index++;
      const d = a.points[index].distance;
      set(Math.min(end, Math.max(start, d)));
      if (d >= end || index === a.points.length - 1) play(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, rate, a, end, start]);
  function download() {
    const fields = [
      "distance",
      "time",
      "speed",
      "throttle",
      "brake",
      "gear",
      "rpm",
    ] as const;
    const csv = [
      "driver,lap,distance_m,time_s,speed_kmh,throttle_pct,brake,gear,rpm",
      ...laps.flatMap((l) =>
        l.points.map((p) =>
          [l.code, l.lap, ...fields.map((f) => p[f])].join(","),
        ),
      ),
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download =
      "Gridline-2026-R" +
      round +
      "-" +
      session +
      "-" +
      laps.map((l) => "L" + l.lap).join("-") +
      "-" +
      laps.map((l) => l.code).join("-") +
      ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return (
    <div
      style={
        {
          "--c0": contrast ? "#ffc259" : (colors[a.team] ?? "#ff7588"),
          "--c1": contrast
            ? "#75caff"
            : !b || a.team === b.team
              ? "#b89aff"
              : (colors[b.team] ?? "#87bcff"),
        } as CSSProperties
      }
    >
      <header className="subhead">
        <div className="bar">
          <nav>
            <a href="#compare">
              <GitCompareArrows />
              {b ? "Lap comparison" : "Driver lap"}
            </a>
            <a href="#metrics">
              <ChartNoAxesCombined />
              Driving metrics
            </a>
            <button onClick={() => open("Methodology")}>
              <BookOpen />
              Methodology
            </button>
          </nav>
          <button
            className="plain"
            aria-label="Display settings"
            onClick={() => open("Display settings")}
          >
            <SlidersHorizontal />
          </button>
        </div>
      </header>
      <main id="compare">
        <div className="title">
          <h2>
            {session} · {laps.map((l) => l.code + " L" + l.lap).join(" / ")}
          </h2>
          <div className="actions">
            <button onClick={download}>
              <Download />
              Export CSV
            </button>
          </div>
        </div>
        <section className="drivers">
          {laps.map((l, i) => (
            <div
              key={l.code}
              className="driver"
              style={{ "--driver": "var(--c" + i + ")" } as CSSProperties}
            >
              <div className="number">{l.number}</div>
              <div className="identity">
                <div className="name">{l.name}</div>
                <span>
                  {l.team} <em /> <b className={l.compound}>{l.compound[0]}</b>
                  {l.compound.toLowerCase()}
                </span>
              </div>
              <div className="time">
                {l.seconds === null ? "—" : clock(l.seconds)}
                <small>
                  {!b || !a.clean || !b.clean || !a.seconds || !b.seconds
                    ? l.clean
                      ? "Clean timing"
                      : "Review timing"
                    : l.seconds === Math.min(a.seconds, b.seconds)
                      ? a.seconds === b.seconds
                        ? "TIED"
                        : "FASTER LAP"
                      : "+" + Math.abs(a.seconds - b.seconds).toFixed(3) + " s"}
                </small>
              </div>
            </div>
          ))}
        </section>{" "}
        <section className="workspace">
          <article className="trace">
            <div className="top">
              <h2>
                <Activity />
                Telemetry
              </h2>
              <div className="tabs">
                {(Object.keys(channels) as Channel[]).map((c) => (
                  <button
                    key={c}
                    aria-pressed={c === channel}
                    onClick={() => change(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="legend">
              {laps.map((l, i) => (
                <span key={i}>
                  <b style={{ color: "var(--c" + i + ")" }}>━ {l.code}</b>{" "}
                  {Math.round(read(points[i], channel))}{" "}
                  <small>
                    {channel === "Brake"
                      ? points[i].brake
                        ? "ON"
                        : "OFF"
                      : channels[channel][0]}
                  </small>
                </span>
              ))}
            </div>
            <Plot {...{ laps, distance, end, seek, channel }} />
          </article>
          <article className="circuit">
            <div className="top">
              <h2>
                <Route />
                Track map
              </h2>
              <small>
                {a.code} · L{a.lap}
              </small>
            </div>
            <MapView turns={turns} lap={a} distance={distance} seek={seek} />
            <div className="splits">
              {!a.sectors.length && <small>Sector timing unavailable</small>}
              {a.sectors.map((t, i) => (
                <button
                  key={i}
                  title={
                    b && b.sectors.length
                      ? a.code +
                        " " +
                        t.toFixed(3) +
                        " s · " +
                        b.code +
                        " " +
                        b.sectors[i].toFixed(3) +
                        " s"
                      : a.code + " " + t.toFixed(3) + " s"
                  }
                  onClick={() => seek(marks[i])}
                  style={{ "--sector": "var(--s" + i + ")" } as CSSProperties}
                  aria-pressed={sector === i}
                >
                  <i />S{i + 1} <strong>{t.toFixed(3)}</strong>
                </button>
              ))}
            </div>
          </article>
          <div className="player">
            <button title="Reset" aria-label="Reset" onClick={() => seek(0)}>
              <RotateCcw />
            </button>
            <button
              aria-label="Back 50 metres"
              onClick={() => seek(distance - 50)}
            >
              <StepBack />
            </button>
            <button
              className="play"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => play(!playing)}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              aria-label="Forward 50 metres"
              onClick={() => seek(distance + 50)}
            >
              <StepForward />
            </button>
            <button
              title="Change playback speed"
              onClick={() =>
                speed(rate === 1 ? 2 : rate === 2 ? 4 : rate === 4 ? 0.5 : 1)
              }
            >
              {rate}×
            </button>
            <input
              type="range"
              aria-label="Lap distance in metres"
              min={start}
              max={end}
              step="1"
              value={distance}
              onChange={(e) => seek(+e.target.value)}
              style={{ "--pct": (distance / end) * 100 + "%" } as CSSProperties}
            />
            <output>
              {Math.round(distance).toLocaleString("en-US")} m{" "}
              <small>/ {Math.round(end).toLocaleString("en-US")} m</small>
            </output>
          </div>
        </section>
        <section id="metrics">
          <div className="top">
            <h2>
              <Gauge />
              Driving metrics
            </h2>
            <button className="plain" onClick={() => open("Methodology")}>
              <Info />
              How it’s calculated
            </button>
          </div>
          <div className="cards">
            {derived[0].map((m, j) => (
              <button key={j} onClick={() => open(m.name)}>
                <h3>
                  {m.name} <Info />
                </h3>
                {laps.map((l, i) => (
                  <span key={i}>
                    <b style={{ color: "var(--c" + i + ")" }}>{l.code}</b>{" "}
                    {derived[i][j].value ?? "—"}{" "}
                    <small>{derived[i][j].value === null ? "" : m.unit}</small>
                  </span>
                ))}
                <p>{m.description}</p>
              </button>
            ))}
          </div>
        </section>
      </main>
      <dialog ref={dialog}>
        <div className="top">
          <h2>{mode}</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {mode === "Display settings" ? (
          <label>
            <input
              type="checkbox"
              checked={contrast}
              onChange={() => {
                sessionStorage.setItem("contrast", String(!contrast));
                toggle(!contrast);
              }}
            />{" "}
            Use amber and blue comparison colors
          </label>
        ) : (
          <>
            <p>
              Recorded · {event} 2026 · {session}. Choose individual laps or
              compare two drivers. Times are in seconds. The chart pairs nearest
              recorded samples by distance within the shared range. Lines
              connect samples. Interpolated source throttle can exceed 100%.
            </p>
            <p>
              The map, available sector times and playback clock follow {a.code}
              . Sector boundaries use the first sample at or after each split.
              Turn markers use approximate source distances. Press a sector to
              jump, or use the slider to scrub.
            </p>
            {metricRegistry
              .filter((m) => m.name === mode || mode === "Methodology")
              .map((m) => (
                <div key={m.id}>
                  <h3>{m.name} · Derived</h3>
                  <p>
                    {m.formula} {m.filter} {m.minimum}. {m.limitation}
                  </p>
                </div>
              ))}
            <p>
              Missing results appear as —. Tyres, traffic and session conditions
              can affect comparisons. Source revision {revision.slice(0, 8)}.
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
