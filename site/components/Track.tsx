"use client";
import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import s from "@/app/circuits/atlas.module.css";

type Course = {
  path: number[][];
  turns: number[];
  sectors: number[];
  names: Record<string, string>;
  title: string;
};

export default function TrackView({
  path,
  turns,
  sectors,
  names,
  title,
}: Course) {
  const [tilt, setTilt] = useState(true);
  const [angle, rotate] = useState(-8);
  const [zoom, scale] = useState(1);
  const [center, move] = useState([0, 0]);
  const first = Math.max(0, Number(Object.keys(names)[0] ?? 1) - 1);
  const [turn, select] = useState(first);
  const [dragging, drag] = useState(false);
  const start = useRef<number[] | null>(null);
  const [x, y] = path[0];
  const shape = path.map((p) => p.join(",")).join(" ");
  const selected = turns[turn];
  const sector = selected < sectors[0] ? 1 : selected < sectors[1] ? 2 : 3;
  function flat() {
    setTilt(false);
    rotate(0);
    reset();
  }
  function reset() {
    scale(1);
    move([0, 0]);
  }
  return (
    <div className={s.viewer}>
      <div className={s.toolbar}>
        <div className={s.modes}>
          <button
            aria-pressed={tilt}
            onClick={() => {
              setTilt(true);
              rotate(-8);
              reset();
            }}
          >
            3D
          </button>
          <button aria-pressed={!tilt} onClick={flat}>
            2D
          </button>
        </div>
        <button
          title="Rotate circuit"
          aria-label="Rotate circuit"
          onClick={() => rotate(angle + 30)}
        >
          <RotateCw />
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => scale(zoom - 0.5)}
        >
          <Minus />
        </button>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={() => scale(zoom + 0.5)}
        >
          <Plus />
        </button>
        <button
          aria-label="Reset view"
          onClick={() => {
            reset();
            rotate(tilt ? -8 : 0);
            select(first);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <div
        className={s.stage}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("[role=button]")) return;
          start.current = [e.clientX, e.clientY, ...center];
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(true);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          const [px, py, a, b] = start.current;
          move([a + e.clientX - px, b + e.clientY - py]);
        }}
        onLostPointerCapture={() => {
          drag(false);
          start.current = null;
        }}
      >
        <div
          className={s.plane}
          style={{
            transform:
              "translate(" +
              center[0] +
              "px," +
              center[1] +
              "px) scale(" +
              zoom +
              ") rotateX(" +
              (tilt ? 39 : 0) +
              "deg) rotateZ(" +
              angle +
              "deg)",
            transition: dragging ? "none" : undefined,
          }}
        >
          <svg
            viewBox="0 0 400 230"
            aria-label={title + " sector map"}
            className={s.shadow}
            style={{ transform: "translateZ(" + (tilt ? -17 : 0) + "px)" }}
          >
            <polyline
              points={shape}
              fill="none"
              stroke="#000"
              strokeWidth={12}
            />
          </svg>
          {tilt &&
            [9, 6, 3].map((z, i) => (
              <svg
                aria-hidden
                key={z}
                viewBox="0 0 400 230"
                style={{ transform: "translateZ(-" + z + "px)" }}
              >
                <polyline
                  points={shape}
                  stroke={["#262a3e", "#424c65", "#687798"][i]}
                  strokeWidth={9}
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            ))}
          <svg viewBox="0 0 400 230" role="group" aria-label="Corner selector">
            <polyline
              fill="none"
              points={shape}
              stroke="#11141f"
              strokeWidth={9}
              strokeLinejoin="round"
            />
            {[0, ...sectors].map((j, k) => (
              <polyline
                key={k}
                points={path
                  .slice(j, (sectors[k] ?? path.length) + 1)
                  .map((p) => p.join(","))
                  .join(" ")}
                stroke={"var(--s" + k + ")"}
                strokeWidth={5.5}
                strokeLinejoin="round"
                fill="none"
              />
            ))}
            <polyline
              className={s.sweep}
              fill="none"
              stroke="white"
              strokeWidth={3}
              pathLength="100"
              strokeDasharray="3 97"
              points={shape}
            />
            <g transform={"translate(" + x + "," + y + ")"}>
              <path
                d="M0 0V-14H10V-8H0"
                fill="#fff"
                stroke="#13161f"
                strokeWidth=".9"
              />
              <circle r="2.5" fill="#fff" />
            </g>
            {turns.map((j, k) => (
              <g
                key={j}
                className={s.pin}
                transform={
                  "translate(" + path[j].join(" ") + ") rotate(" + -angle + ")"
                }
                role="button"
                tabIndex={0}
                aria-pressed={k === turn}
                aria-label={
                  "Turn " + (k + 1) + (names[k + 1] ? " · " + names[k + 1] : "")
                }
                onClick={() => select(k)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select(k);
                  }
                }}
              >
                <circle r={k === turn ? 8 : 6.7} />
                <text y="2.8" textAnchor="middle">
                  {k + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className={s.keys}>
        <span>S1</span>
        <span>S2</span>
        <span>S3</span>
        <small>Drag to pan</small>
      </div>
      {turns.length ? (
        <div className={s.details}>
          <button
            aria-label="Previous turn"
            onClick={() => select((turn + turns.length - 1) % turns.length)}
          >
            <ChevronLeft />
          </button>
          <div>
            <small>
              TURN {turn + 1} / {turns.length} · SECTOR {sector}
            </small>
            <h2>{names[turn + 1] ?? "Turn " + (turn + 1)}</h2>
          </div>
          <button
            aria-label="Next turn"
            onClick={() => select((turn + 1) % turns.length)}
          >
            <ChevronRight />
          </button>
        </div>
      ) : (
        <p className={s.unavailable}>
          Corner locations unavailable for this layout.
        </p>
      )}
    </div>
  );
}
