import { useMemo } from "react";
import type { Point } from "@/lib/data/schemas";
import type { Trace as Lap } from "./config";

export const channels = {
  Speed: ["km/h", 420, 0],
  Throttle: ["%", 120, 0],
  Brake: ["on/off", 1, 0],
  Gear: ["gear", 8, 0],
  RPM: ["rpm", 15000, 0],
} as const;
export type Channel = keyof typeof channels;
export const read = (p: Point, c: Channel) =>
  p[c.toLowerCase() as "speed" | "throttle" | "brake" | "gear" | "rpm"];
export function nearest(points: Point[], d: number) {
  let lo = 0,
    hi = points.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (points[m].distance < d) lo = m + 1;
    else hi = m;
  }
  return lo > 0 && d - points[lo - 1].distance < points[lo].distance - d
    ? points[lo - 1]
    : points[lo];
}
export function boundaries(l: Lap) {
  if (!l.sectors.length || !l.seconds)
    return [l.points[0].distance, l.points.at(-1)!.distance];
  return [0, l.sectors[0], l.sectors[0] + l.sectors[1], l.seconds].map(
    (t) =>
      l.points.find((p) => p.time >= t)?.distance ?? l.points.at(-1)!.distance,
  );
}
type Props = {
  laps: Lap[];
  distance: number;
  end: number;
  seek: (d: number) => void;
};
export function Plot({
  laps,
  distance,
  end,
  seek,
  channel,
}: Props & { channel: Channel }) {
  const [, max, min] = channels[channel];
  const y = (p: Point) => (100 * (max - read(p, channel))) / (max - min);
  const lines = useMemo(
    () =>
      laps.map((l) =>
        l.points
          .map(
            (p, i) =>
              (i && ["Brake", "Gear"].includes(channel)
                ? "H" + ((1000 * p.distance) / end).toFixed(2) + "V"
                : (i ? "L" : "M") +
                  ((1000 * p.distance) / end).toFixed(2) +
                  " ") + y(p).toFixed(2),
          )
          .join(""),
      ),
    [laps, end, channel],
  );
  const marks = boundaries(laps[0]).map((m) => Math.max(0, Math.min(m, end)));
  const ticks = Math.max(1, Math.floor(end / 1000));
  const n = channel === "Brake" ? 1 : channel === "Gear" ? 4 : 6;
  return (
    <div
      className="plot"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.buttons) {
          const r = e.currentTarget.getBoundingClientRect();
          seek(((e.clientX - r.left) / r.width) * end);
        }
      }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        seek(((e.clientX - r.left) / r.width) * end);
      }}
    >
      {marks.length === 4 &&
        marks.slice(0, 3).map((s, i) => (
          <span
            className="sector"
            key={i}
            style={{
              left: (s / end) * 100 + "%",
              width: ((marks[i + 1] - s) / end) * 100 + "%",
            }}
          >
            S{i + 1}
          </span>
        ))}
      {Array.from({ length: n + 1 }, (_, i) => (
        <div
          key={i}
          className="horizontal"
          style={{ top: (i / n) * 100 + "%" }}
        >
          <span>{max - ((max - min) * i) / n}</span>
        </div>
      ))}
      {Array.from({ length: ticks + 1 }, (_, i) => (
        <div
          key={i}
          className="vertical"
          style={{ left: (100 * i * 1000) / end + "%" }}
        >
          <span>
            {i * 1000}
            {i === ticks ? " m" : ""}
          </span>
        </div>
      ))}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        aria-label={channel + " by lap distance"}
        role="img"
      >
        {lines.map((line, i) => (
          <path
            key={channel + i}
            d={line}
            stroke={"var(--c" + i + ")"}
            fill="none"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="cursor" style={{ left: (distance / end) * 100 + "%" }}>
        {laps.map((l, i) => (
          <i
            key={i}
            style={{
              top: y(nearest(l.points, distance)) + "%",
              background: "var(--c" + i + ")",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function MapView({
  turns,
  lap,
  distance,
  seek,
}: {
  turns: number[];
  lap: Lap;
  distance: number;
  seek: Props["seek"];
}) {
  const pts = lap.points;
  const { xy, parts, labels, valid } = useMemo(() => {
    const raw = pts.map((p) => [p.y - p.x, -p.y - p.x]);
    const xs = raw.map((a) => a[0]),
      ys = raw.map((a) => a[1]);
    const x0 = Math.min(...xs),
      y0 = Math.min(...ys),
      w = Math.max(...xs) - x0,
      h = Math.max(...ys) - y0;
    const k = Math.min(344 / (w || 1), 185 / (h || 1));
    const xy = (p: Point) => [
      200 + (p.y - p.x - x0 - w / 2) * k,
      113 + (-p.y - p.x - y0 - h / 2) * k,
    ];
    const marks = boundaries(lap);
    const parts = marks.slice(0, -1).map((m, i) =>
      pts
        .filter((p) => p.distance >= m && p.distance <= marks[i + 1])
        .map((p) => xy(p).join(","))
        .join(" "),
    );
    const labels = turns.map((d) => xy(nearest(pts, d)));
    const valid =
      w > 0 &&
      h > 0 &&
      pts.every(
        (p, i) =>
          !i || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) * k < 25,
      );
    return { parts, labels, xy, valid };
  }, [pts, lap, turns]);
  if (!valid)
    return (
      <p style={{ margin: "auto" }}>Position trace incomplete for this lap.</p>
    );
  const [x, y] = xy(nearest(pts, distance));
  const [sx, sy] = xy(pts[0]);
  return (
    <svg
      className="map"
      viewBox="0 0 400 226"
      role="group"
      aria-label="Circuit, current distance and sector boundaries"
    >
      <defs>
        <pattern id="flag" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="white" />
          <path d="M0 0h3v3H0zM3 3h3v3H3z" fill="#111" />
        </pattern>
      </defs>
      {parts.map((d, i) => (
        <polyline
          key={i}
          points={d}
          stroke={"var(--s" + i + ")"}
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {labels.map(([x, y], i) => (
        <g
          key={i}
          onClick={() => seek(turns[i])}
          className="turn"
          role="button"
          tabIndex={0}
          aria-label={"Turn " + (i + 1)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              seek(turns[i]);
            }
          }}
        >
          <title>{"Turn " + (i + 1)}</title>
          <circle cx={x} cy={y} r="8" />
          <text x={x} y={y + 3.5} textAnchor="middle">
            {i + 1}
          </text>
        </g>
      ))}
      <rect
        x={sx - 5}
        y={sy - 9}
        width="10"
        height="18"
        fill="url(#flag)"
        transform={"rotate(-35 " + sx + " " + sy + ")"}
      />
      <circle cx={x} cy={y} r="14" fill="#fff" opacity=".18" />
      <circle
        cx={x}
        cy={y}
        r="6"
        stroke="#13151b"
        strokeWidth="2"
        fill="white"
      />
    </svg>
  );
}
