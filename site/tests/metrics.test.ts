import { expect, it } from "vitest";
import { metrics, type Point } from "../lib/metrics";
import sample from "../lib/data/sample.json";

function trace(states: [number, number][]): Point[] {
  return states.map(([brake, throttle], i) => ({
    time: i / 5, distance: i * 15, speed: 250,
    brake, throttle, rpm: 10000, gear: 7, x: i, y: i,
  }));
}

const values = (points: Point[]) => metrics(points).map(m => m.value);

it("times two sustained recoveries, skipping a brief throttle spike and unfinished release", () => {
  const p = trace([
    [1, 0], [0, 0], [0, 95], [0, 104],
    [1, 0], [0, 99], [0, 70], [0, 100], [0, 100],
    [1, 0], [0, 30], [0, 99],
  ]);
  expect(values(p)[0]).toBe(0.3); // median of 0.2 and 0.4
  expect(values(p.slice(0, 8))[0]).toBeNull();
});

it("weights coast and high-speed lifts by distance and includes braking in the denominator", () => {
  const p = trace([[1,0], [0,2], [0,94], [0,95], [0,0], [0,0]]);
  const metres = [0, 40, 50, 70, 100, 130];
  p.forEach((v, i) => v.distance = metres[i]);
  p[4].speed = 249;
  expect(values(p)).toEqual([null, 40, 30, 0, 0, 40]);
  p[0].speed = 249;
  expect(values(p)[2]).toBeNull();
});

it("distinguishes zero from insufficient or invalid data", () => {
  const p = trace([[0,100], [0,104]]);
  expect(values(p)).toEqual([null, 0, null, 100, 0.2, 0]);
  expect(values([])).toEqual(Array(6).fill(null));
  for (const change of [{ time: 0 }, { time: 1.1 }, { distance: -1 }, { brake: 2 }, { throttle: NaN }]) {
    expect(values([p[0], { ...p[1], ...change }])).toEqual(Array(6).fill(null));
  }
});

it("keeps all Australian comparison lap measures within physical bounds", () => {
  expect(sample.laps.length).toBeGreaterThan(1);
  for (const {points, seconds} of sample.laps) {
    const [recovery, coast, lift] = values(points);
    expect(recovery).toBeGreaterThanOrEqual(0);
    expect(recovery).toBeLessThan(seconds);
    expect(coast).toBeGreaterThanOrEqual(0);
    expect(coast).toBeLessThanOrEqual(points[points.length - 1].distance - points[0].distance + 0.05);
    expect(lift).toBeGreaterThanOrEqual(0);
    expect(lift).toBeLessThanOrEqual(100);
  }
});

it("breaks full throttle runs on braking and weights distance independently", () => {
  const p = trace([[0,98],[0,104],[1,100],[0,99],[0,97]]);
  p[4].distance = 75;
  expect(values(p).slice(3)).toEqual([80,0.4,15]);
});
