"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  Activity,
  ArrowRight,
  ArrowRightLeft,
  CircleDot,
  RotateCcw,
  ListFilter,
} from "lucide-react";
import s from "./PassStudio.module.css";

type Move = { lap: number; attacker: string; target: string; sector: number };
type Props = {
  moves: Move[];
  roster: string[];
  colors: Record<string, string>;
  total: number;
};
const sectors = [
  { id: 1, name: "Sector 1", color: "#ff5268" },
  { id: 2, name: "Sector 2", color: "#ac90ff" },
  { id: 3, name: "Sector 3", color: "#ffcc58" },
  { id: 0, name: "Start / unknown", color: "#8a97ad" },
];
const signed = (n: number) => (n > 0 ? "+" : "") + n;

export default function PassStudio({ moves, roster, colors, total }: Props) {
  const [driver, selectDriver] = useState("");
  const [sector, selectSector] = useState(-1);
  const [opening, includeOpening] = useState(true);
  const [lap, selectLap] = useState(0);
  const [hover, point] = useState(0);
  const [order, sort] = useState<"made" | "lost" | "net">("made");

  const phase = moves.filter((m) => opening || m.lap > 1);
  const forDriver = phase.filter(
    (m) => !driver || m.attacker === driver || m.target === driver,
  );
  const inSector = (m: Move) => sector === -1 || sector === m.sector;
  const filtered = forDriver.filter(inSector);
  const log = filtered.filter((m) => !lap || m.lap === lap);
  const laps = Array.from({ length: total }, (_, i) => i + 1).slice(
    opening ? 0 : 1,
  );
  const counts = laps.map((n) => {
    const events = filtered.filter((m) => m.lap === n);
    return {
      n,
      count: events.length,
      parts: sectors.map(
        (sec) => events.filter((m) => m.sector === sec.id).length,
      ),
    };
  });
  const peak = Math.max(0, ...counts.map((c) => c.count));
  const busiest = counts.find((c) => c.count === peak)?.n;
  const tick = Math.max(1, Math.ceil(peak / 4));
  const active = counts.find((c) => c.n === (hover || lap));
  const distinct = new Set(
    filtered.map((m) => [m.attacker, m.target].sort().join("-")),
  ).size;
  const drivers = roster
    .map((code) => {
      const made = phase.filter(
        (m) => inSector(m) && m.attacker === code,
      ).length;
      const lost = phase.filter((m) => inSector(m) && m.target === code).length;
      return { code, made, lost, net: made - lost };
    })
    .sort(
      (a, b) =>
        b[order] - a[order] || b.made - a.made || a.code.localeCompare(b.code),
    );
  const axis = Math.max(1, ...drivers.flatMap((d) => [d.made, d.lost]));
  const breakdown = sectors.map((sec) => ({
    ...sec,
    count: forDriver.filter((m) => m.sector === sec.id).length,
  }));
  let cumulative = 0;
  const stops = breakdown.map((sec) => {
    const from = cumulative;
    cumulative += (100 * sec.count) / Math.max(1, forDriver.length);
    return sec.color + " " + from + "% " + cumulative + "%";
  });
  function changeDriver(d: string) {
    selectDriver(d);
    selectLap(0);
    point(0);
  }
  function reset() {
    changeDriver("");
    selectSector(-1);
    includeOpening(true);
    sort("made");
  }
  return (
    <div className={s.studio}>
      <section className={s.shell}>
        <div className={s.top}>
          <h2>
            <Activity />
            Overtake analysis
          </h2>
          <div className={s.filters}>
            <label>
              <input
                type="checkbox"
                checked={opening}
                onChange={(e) => {
                  includeOpening(e.target.checked);
                  selectLap(0);
                  point(0);
                }}
              />
              Include lap 1
            </label>
            <select
              aria-label="Filter passes by driver"
              value={driver}
              onChange={(e) => changeDriver(e.target.value)}
            >
              <option value="">All drivers</option>
              {roster.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
            <button
              onClick={reset}
              title="Reset pass filters"
              aria-label="Reset pass filters"
            >
              <RotateCcw />
            </button>
          </div>
        </div>
        <div className={s.metrics}>
          <div>
            <span>Inferred passes</span>
            <strong>{filtered.length}</strong>
          </div>
          <div>
            <span>Active laps</span>
            <strong>
              {counts.filter((c) => c.count > 0).length}
              <small> / {laps.length}</small>
            </strong>
          </div>
          <div>
            <span>Busiest lap</span>
            <strong>
              {peak ? "L" + busiest : "—"}
              {peak > 0 && <small> · {peak} passes</small>}
            </strong>
          </div>
          <div>
            <span>Distinct driver pairs</span>
            <strong>{distinct}</strong>
          </div>
        </div>
        <div className={s.charts}>
          <div className={s.chart}>
            <div className={s.row}>
              <h3>Passes by lap</h3>
              {active ? (
                <strong>
                  Lap {active.n} · {active.count}
                </strong>
              ) : (
                <span>Select a lap for details</span>
              )}
            </div>
            <div className={s.plot} onMouseLeave={() => point(0)}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={s.guide}
                  style={{ bottom: i * 25 + "%" }}
                >
                  <span>{i * tick}</span>
                </div>
              ))}
              {counts.map(({ n, count, parts }, i) => (
                <button
                  key={n}
                  aria-pressed={lap === n}
                  aria-label={"Lap " + n + ", " + count + " passes"}
                  title={"Lap " + n + " · " + count + " passes"}
                  disabled={!count}
                  onClick={() => selectLap(n === lap ? 0 : n)}
                  onMouseEnter={() => point(n)}
                  onFocus={() => point(n)}
                  onBlur={() => point(0)}
                  className={s.bar}
                  style={{ "--delay": i * 6 + "ms" } as CSSProperties}
                >
                  {parts.map(
                    (v, j) =>
                      v > 0 && (
                        <i
                          key={j}
                          style={{
                            height: (v * 25) / tick + "%",
                            background: sectors[j].color,
                          }}
                        />
                      ),
                  )}
                  {(i === 0 ||
                    n === total ||
                    (n % 10 === 0 && total - n >= 5)) && <span>L{n}</span>}
                </button>
              ))}
              {!filtered.length && (
                <span className={s.empty}>No passes for these filters</span>
              )}
            </div>
          </div>
          <div className={s.sectors}>
            <div className={s.row}>
              <h3>Sector distribution</h3>
              <button
                className={s.clear}
                onClick={() => {
                  selectSector(-1);
                  selectLap(0);
                }}
                disabled={sector === -1}
              >
                All sectors
              </button>
            </div>
            <div className={s.ringRow}>
              <div
                className={s.ring}
                style={{
                  background: forDriver.length
                    ? "conic-gradient(" + stops.join(",") + ")"
                    : "#30343e",
                }}
              >
                <div>
                  {forDriver.length}
                  <small>passes</small>
                </div>
              </div>
              <div className={s.legend}>
                {breakdown.map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => {
                      selectSector(sector === sec.id ? -1 : sec.id);
                      selectLap(0);
                    }}
                    aria-pressed={sector === sec.id}
                  >
                    <i style={{ background: sec.color }} />
                    {sec.name}
                    <b>{sec.count}</b>
                  </button>
                ))}
              </div>
            </div>
            <p>
              Select a sector to isolate its events. The ring shows all sectors
              for the selected drivers.
            </p>
          </div>
        </div>
      </section>
      <div className={s.bottom}>
        <section className={s.shell}>
          <div className={s.top}>
            <h2>
              <ArrowRightLeft />
              Pass balance
            </h2>
            <select
              aria-label="Sort pass balance"
              value={order}
              onChange={(e) => sort(e.target.value as typeof order)}
            >
              <option value="made">Most made</option>
              <option value="lost">Most lost</option>
              <option value="net">Highest net</option>
            </select>
          </div>
          <p className={s.note}>
            Select a driver to inspect their passes. Net equals passes made
            minus passes lost.
          </p>
          <div className={s.compare}>
            <div className={s.labels}>
              <span>Driver</span>
              <span>Lost</span>
              <span>Made</span>
              <span>Net</span>
            </div>
            {drivers.map((d) => (
              <button
                key={d.code}
                className={s.duel}
                onClick={() => changeDriver(driver === d.code ? "" : d.code)}
                aria-pressed={driver === d.code}
              >
                <b style={{ borderColor: colors[d.code] ?? "#ccc" }}>
                  {d.code}
                </b>
                <span>
                  {d.lost}
                  <i style={{ width: (d.lost / axis) * 78 + "%" }} />
                </span>
                <span>
                  <i style={{ width: (d.made / axis) * 78 + "%" }} />
                  {d.made}
                </span>
                <strong
                  style={{
                    color:
                      d.net > 0 ? "#51dfc8" : d.net < 0 ? "#ff818d" : "#aaa",
                  }}
                >
                  {signed(d.net)}
                </strong>
              </button>
            ))}
          </div>
        </section>
        <section className={s.shell}>
          <div className={s.top}>
            <h2>
              <ListFilter />
              Pass log · {log.length}
            </h2>
            <select
              aria-label="Filter pass log by lap"
              value={lap}
              onChange={(e) => selectLap(+e.target.value)}
            >
              <option value={0}>All laps</option>
              {counts
                .filter((c) => c.count)
                .map((c) => (
                  <option key={c.n} value={c.n}>
                    Lap {c.n} ({c.count})
                  </option>
                ))}
            </select>
          </div>
          <p className={s.note}>
            Passing driver → driver passed · {driver || "All drivers"} ·{" "}
            {sector < 0
              ? "All sectors"
              : sectors.find((x) => x.id === sector)?.name}
          </p>
          <div
            className={s.log}
            key={[driver, sector, lap, opening].join("-")}
            tabIndex={0}
            aria-label="Pass events"
          >
            {log.map((m, j) => (
              <div key={j}>
                <small>L{m.lap}</small>
                <Link
                  href={"/drivers/" + m.attacker}
                  prefetch={false}
                  style={{ borderColor: colors[m.attacker] ?? "#ccc" }}
                >
                  {m.attacker}
                </Link>
                <ArrowRight />
                <Link
                  href={"/drivers/" + m.target}
                  prefetch={false}
                  style={{ borderColor: colors[m.target] ?? "#ccc" }}
                >
                  {m.target}
                </Link>
                <span
                  style={{
                    color: sectors.find((x) => x.id === m.sector)?.color,
                  }}
                >
                  {m.sector ? "S" + m.sector : "Start / ?"}
                </span>
              </div>
            ))}
            {log.length === 0 && (
              <p>
                No matching moves. Try all sectors or include the opening lap.
              </p>
            )}
          </div>
        </section>
      </div>
      <p className={s.source}>
        <CircleDot />
        Timing-loop estimates include re-passes and opening position changes.
        Pit-lane and neutralised swaps are excluded. Sector zero marks the start
        or an unknown location. Busiest lap shows the earliest tie.
      </p>
    </div>
  );
}
