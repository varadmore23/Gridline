import { z } from "zod";
import { gitSource } from "../../lib/data/adapters/git";
import { transpose } from "../../lib/data/normalization";
import { point, snapshot } from "../../lib/data/schemas";
import { races } from "../../lib/season";
import { memo } from "../../lib/cache/memo";
import {
  choose,
  type Option,
  type Session,
  type Selection,
  type Trace,
} from "../../components/telemetry/config";
import index from "./lap-index.json";
import sample from "../../lib/data/sample.json";

const catalog: Record<string, Record<string, string>> = index.events;
export const revision = index.revision;
const source = gitSource("data/2026", revision);
const preloaded = snapshot.parse(sample);
export type Params = Record<string, string | string[] | undefined>;
export function settings(params: Params): Session {
  const race = races.find((r) => String(r.round) === params.round) ?? races[0];
  const catalogEntry = catalog[race.sourceEvent];
  const sessions = Object.keys(catalogEntry);
  const session = sessions.find((s) => s === params.session) ?? "Race";
  const roster: Option[] = JSON.parse(catalogEntry[session]);
  const match = (code: unknown) => roster.find((d) => d.code === code);
  const first = match(params.driver ?? params.a) ?? match("LEC") ?? roster[0];
  const second = match(params.b) ?? match("RUS");
  const other =
    second && second !== first ? second : roster.find((d) => d !== first);
  const preferred = race.round === 1 && session === "Race" ? 10 : undefined;
  const picks = [choose(first, params.lap ? Number(params.lap) : preferred)];
  if (other && !params.driver)
    picks.push(choose(other, params.lapB ? Number(params.lapB) : preferred));
  return {
    events: races.map((r) => r.event),
    round: race.round,
    sessions,
    session,
    roster,
    picks,
  };
}

const series = z.array(point).min(2).max(20000);
export function validateTrace(raw: unknown, row: Option, lap: number): Trace {
  const points = series.parse(transpose(raw));
  const entry = row.times.find((t) => t[0] === lap);
  if (
    !entry ||
    points.some(
      (p, i) =>
        i > 0 &&
        (p.time <= points[i - 1].time || p.distance < points[i - 1].distance),
    ) ||
    points.at(-1)!.distance < 100
  )
    throw Error("Invalid trace");
  const timed = entry.length === 7;
  const seconds = timed ? entry[1] / 1000 : null;
  const sectors =
    timed &&
    Math.abs(entry[2] + entry[3] + entry[4] - entry[1]) <= 3 &&
    Math.abs(points.at(-1)!.time - entry[1] / 1000) < 0.01
      ? [entry[2] / 1000, entry[3] / 1000, entry[4] / 1000]
      : [];
  return {
    code: row.code,
    name: row.name,
    team: row.team,
    number: row.number,
    lap,
    points,
    seconds,
    sectors,
    compound: timed ? entry[5] || "Unknown" : "Unknown",
    clean: timed && !!entry[6],
  };
}
const read = memo<Trace>(async (key) => {
  const [round, name, code, lap] = JSON.parse(key) as [
    number,
    string,
    string,
    number,
  ];
  const race = races[round - 1];
  const event = race.sourceEvent;
  const row = (JSON.parse(catalog[event][name]) as Option[]).find(
    (d) => d.code === code,
  );
  if (!row?.times.some((t) => t[0] === lap)) throw Error("Unknown lap");
  if (
    preloaded.revision === revision &&
    event === preloaded.event &&
    name === preloaded.session
  ) {
    const embedded = preloaded.laps.find(
      (l) => l.code === code && l.lap === lap,
    );
    if (embedded) return { ...embedded, clean: true };
  }
  if (process.env.VERCEL) {
    const path = [event, name, code, lap + "_tel.json"].map(encodeURIComponent).join("/");
    const response = await fetch("https://raw.githubusercontent.com/TracingInsights/2026/" + revision + "/" + path, {signal: AbortSignal.timeout(20000)});
    if (!response.ok) throw Error("Could not retrieve recorded lap");
    return validateTrace(await response.json(), row, lap);
  }
  const view = await source.session(event, name);
  return validateTrace(await view.telemetry(code, lap), row, lap);
}, 24);
export function load(s: Session, pick: Selection) {
  return read(JSON.stringify([s.round, s.session, pick.code, pick.lap]));
}
