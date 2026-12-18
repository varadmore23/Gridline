import { it, expect } from "vitest";
import { nearest, boundaries } from "../components/telemetry/plots";
import { snapshot } from "../lib/data/schemas";
import sample from "../lib/data/sample.json";

it("selects recorded samples including both ends and brackets sector splits", () => {
  for (const lap of snapshot.parse(sample).laps) {
    const p = lap.points;
    expect(nearest(p, -100)).toBe(p[0]);
    expect(nearest(p, 9999)).toBe(p.at(-1));
    expect(nearest(p, p[15].distance)).toBe(p[15]);
    const marks = boundaries(lap);
    for (const i of [1, 2]) {
      const t = lap.sectors.slice(0, i).reduce((x, y) => x + y);
      const index = p.findIndex((q) => q.distance === marks[i]);
      expect(p[index].time).toBeGreaterThanOrEqual(t);
      expect(p[index - 1].time).toBeLessThan(t);
    }
  }
});
