import type { Lap } from "../../lib/data/schemas";
export type Timing =
  [number] | [number, number, number, number, number, string, number];
export type Option = {
  code: string;
  name: string;
  team: string;
  number: string;
  times: Timing[];
};
export type Selection = { code: string; lap: number };
export type Trace = Omit<Lap, "sectors" | "seconds"> & {
  sectors: number[];
  seconds: number | null;
  clean?: boolean;
};
export type Session = {
  events: string[];
  round: number;
  sessions: string[];
  session: string;
  roster: Option[];
  picks: Selection[];
};
export const clock = (seconds: number) =>
  Math.floor(seconds / 60) + ":" + (seconds % 60).toFixed(3).padStart(6, "0");
export function choose(row: Option, requested?: number) {
  const exact = row.times.find((t) => t[0] === requested);
  const valid = row.times.filter((t) => t[6] === 1);
  const fastest = valid.sort((a, b) => a[1]! - b[1]!)[0];
  return {
    code: row.code,
    lap: (exact ?? fastest ?? row.times.find((t) => t[1]) ?? row.times[0])[0],
  };
}
export function url(picks: Selection[], round: number, session: string) {
  const [a, b] = picks;
  const q = new URLSearchParams(
    b ? { a: a.code, b: b.code } : { driver: a.code },
  );
  q.set("round", String(round));
  q.set("session", session);
  if (a.lap) q.set("lap", String(a.lap));
  if (b?.lap) q.set("lapB", String(b.lap));
  return "/telemetry?" + q;
}
