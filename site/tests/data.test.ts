import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { memo } from "../lib/cache/memo";
import { gitSource } from "../lib/data/adapters/git";
import { comparison } from "../lib/data/ingestion/comparison";
import turns from "../lib/data/turns.json";
import { normalizeTiming, normalizeTurns, transpose } from "../lib/data/normalization";
import { lap, point, snapshot } from "../lib/data/schemas";
import data from "../lib/data/sample.json";

const revision = readFileSync("scripts/telemetry.rev", "utf8").trim();
const record = {
  drv: ["ABC"], lap: [2], compound: ["MEDIUM"], time: ["None"],
  s1: [null], s2: ["NaN"], s3: [""], pin: [0], pout: [null],
  del: [false], iacc: [true], status: ["1"],
};

describe("timing and telemetry", () => {
  it("keeps missing timing distinct from a zero timestamp", () => {
    expect(normalizeTiming(record)[0]).toMatchObject({
      seconds: null, sectors: [null, null, null], clean: false,
    });
    expect(() => normalizeTiming({ ...record, time: [] })).toThrow(/column lengths/);
  });

  it("requires accurate green laps with no deletion or pit markers", () => {
    const valid = { ...record, time: [60], pin: [null] };
    expect(normalizeTiming(valid)[0].clean).toBe(true);
    for (const bad of [{del:[true]}, {del:["None"]}, {status:["12"]}, {iacc:[false]}, {lap:[1]}, {pout:[42]}])
      expect(normalizeTiming({...valid, ...bad})[0].clean).toBe(false);
  });

  it("preserves overshoot and rejects truncated or invalid samples", () => {
    const p = data.laps[0].points[0];
    const columns = Object.fromEntries(Object.entries(p).map(([key, n]) => [key, [n]]));
    expect(() => transpose({tel: {...columns, speed: []}})).toThrow(/column lengths/);
    expect(point.parse({...p, throttle: 104}).throttle).toBe(104);
    expect(point.safeParse({...p, brake: 0.5}).success).toBe(false);
    expect(point.safeParse({...p, distance: null}).success).toBe(false);
    const l = data.laps[0];
    expect(lap.safeParse({...l, points: l.points.slice(1)}).success).toBe(false);
    expect(lap.safeParse({...l, points: [p, p, l.points.at(-1)]}).success).toBe(false);
    expect(lap.safeParse({...l, sectors: [1, 2, 3]}).success).toBe(false);
  });

  it("validates the published comparison against the pinned revision", () => {
    const parsed = snapshot.parse(data);
    expect(parsed.revision).toEqual(revision);
    expect(parsed.laps.map(l => l.code).sort()).toEqual(["ANT", "HAM", "LEC", "NOR", "RUS", "VER"]);
    expect(snapshot.safeParse({...data, laps: [data.laps[0], data.laps[0]]}).success).toBe(false);
  });
});

it("coalesces requests, evicts old entries, and retries rejected reads", async () => {
  const load = vi.fn(async (key: string) => key).mockRejectedValueOnce(new Error("offline"));
  const read = memo(load, 1);
  await expect(read("a")).rejects.toThrow("offline");
  const pending = read("a");
  expect(read("a")).toBe(pending);
  await expect(pending).resolves.toBe("a");
  await read("b");
  await read("a");
  expect(load).toHaveBeenCalledTimes(4);
});

it.runIf(process.env.GRIDLINE_CHECK_SOURCE === "1")("verifies the pinned session inventory and empty FP1", async () => {
  const source = gitSource("data/2026", revision);
  const inventory = await source.discover();
  expect(inventory).toHaveLength(115);
  expect(new Set(inventory.map(s => s.event)).size).toBe(23);
  const vegas = await source.session("Las Vegas Grand Prix", "Practice 1");
  const rows = normalizeTiming(await vegas.timings());
  expect(rows).toHaveLength(18);
  expect(rows.every(t => t.seconds === null)).toBe(true);
  await expect(source.session("../", "Race")).rejects.toThrow("Unknown session");
  expect(() => vegas.telemetry("../", 1)).toThrow();
  const race = await source.session(data.event, data.session);
  expect(normalizeTurns(await race.corners())).toEqual(turns);
  const original = await comparison(source, data.event, data.session, 10, data.laps.map(l => l.code));
  expect(original).toEqual(data);
}, 90_000);
