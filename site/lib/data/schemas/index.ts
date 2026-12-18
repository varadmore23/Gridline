import { z } from "zod";

export const revision = z.string().regex(/^[a-f0-9]{40}$/);
export const code = z.string().regex(/^[A-Z]{3}$/);
const label = z.string().trim().min(1);
const positive = z.number().positive();
export const lapNumber = positive.int();
const missing = z.union([z.null(), z.literal("None"), z.literal("NaN"), z.literal("")]).transform(() => null);
const optionalSeconds = z.union([z.number(), missing]);

export const roster = z.object({
  drivers: z.array(z.object({
    driver: code, dn: label, fn: label, ln: label, team: label,
  })).min(1),
});

export const times = z.object({
  drv: code.array(),
  lap: lapNumber.array(),
  compound: label.array(),
  time: optionalSeconds.array(),
  s1: optionalSeconds.array(),
  s2: optionalSeconds.array(),
  s3: optionalSeconds.array(),
  pin: optionalSeconds.array(),
  pout: optionalSeconds.array(),
  del: z.union([z.boolean(), missing]).array(),
  iacc: z.boolean().array(),
  status: label.array(),
}).refine(columns => Object.values(columns).every(a => a.length === columns.lap.length),
  "Mismatched timing column lengths");

export const point = z.object({
  time: z.number().nonnegative(),
  distance: z.number(),
  speed: z.number().nonnegative(),
  throttle: z.number().nonnegative(),
  brake: z.union([z.literal(0), z.literal(1)]),
  gear: z.number().int(),
  rpm: z.number().nonnegative(),
  x: z.number(),
  y: z.number(),
});
export type Point = z.infer<typeof point>;

export const lap = z.object({
  code,
  name: label,
  team: label,
  number: label,
  lap: lapNumber,
  seconds: positive,
  sectors: z.tuple([positive, positive, positive]),
  compound: label,
  points: point.array().min(2),
}).superRefine((value, ctx) => {
  const { points, sectors, seconds } = value;
  if (Math.abs(sectors.reduce((a,b) => a+b) - seconds) > 0.003)
    ctx.addIssue({ code: "custom", message: "Sector total disagrees with timing" });
  if (points[0]?.time !== 0 || Math.abs(points[points.length - 1].time - seconds) > 0.001)
    ctx.addIssue({ code: "custom", message: "Telemetry does not span timed lap" });
  if (points.some((p, i) => i > 0 && (p.time <= points[i - 1].time || p.distance <= points[i - 1].distance)))
    ctx.addIssue({ code: "custom", message: "Non-increasing telemetry time or distance" });
});
export type Lap = z.infer<typeof lap>;

export const snapshot = z.object({
  schemaVersion: z.literal(1), revision, event: label, session: label, laps: lap.array().min(1),
}).refine(({laps}) => new Set(laps.map(l => l.code)).size === laps.length && laps.every(l => l.lap === laps[0].lap),
  "Comparison requires distinct drivers on the same lap");
export type Snapshot = z.infer<typeof snapshot>;
