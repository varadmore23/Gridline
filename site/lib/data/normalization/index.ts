import { z } from "zod";
import { point, roster, times } from "../schemas";

const corners = z.object({
  Distance: z.array(z.number().nonnegative()).min(1),
  CornerNumber: z.array(z.number().int()),
}).refine(c => c.CornerNumber.length === c.Distance.length &&
  c.CornerNumber.every((n, i) => n === i + 1), "Expected sequential corner numbers");

export function normalizeTurns(input: unknown) {
  const turns = corners.parse(input).Distance.map(m => Math.round(m));
  if (turns.some((n, i) => i > 0 && n <= turns[i-1]))
    throw new Error("Expected increasing turn markers");
  return turns;
}

export function normalizeDrivers(input: unknown) {
  return roster.parse(input).drivers.map(d => ({
    code: d.driver, name: [d.fn,d.ln].join(" "), team: d.team, number: d.dn,
  }));
}

export function normalizeTiming(input: unknown) {
  const t = times.parse(input);
  return t.drv.map((code, i) => ({
    code,
    lap: t.lap[i],
    compound: t.compound[i],
    seconds: t.time[i],
    sectors: [t.s1[i], t.s2[i], t.s3[i]],
    clean: t.iacc[i] && t.del[i] === false && t.status[i] === "1" &&
      t.pin[i] === null && t.pout[i] === null && t.lap[i] > 1,
  }));
}

const channels = Object.keys(point.shape);
const telemetry = z.object({ tel: z.record(z.string(), z.unknown()) });

/** Transpose only the required channels. The snapshot validates every resulting point. */
export function transpose(input: unknown) {
  const { tel } = telemetry.parse(input);
  const columns = channels.map(key => z.array(z.unknown()).parse(tel[key]));
  if (columns.some(a => a.length !== columns[0].length))
    throw new Error("Mismatched telemetry column lengths");
  return columns[0].map((_, i) => Object.fromEntries(channels.map((key, j) => [key, columns[j][i]])));
}
