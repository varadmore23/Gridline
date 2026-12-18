import { it, expect } from "vitest";
import { settings, load, validateTrace } from "../app/telemetry/source";
import { url } from "../components/telemetry/config";

it("selects independent laps, valid defaults and driver routes", async () => {
  const s = settings({ a: "LEC", b: "NOR", lap: "10", lapB: "11" });
  expect(s.events).toHaveLength(23);
  expect(s.picks).toEqual([
    { code: "LEC", lap: 10 },
    { code: "NOR", lap: 11 },
  ]);
  expect(url(s.picks, 1, s.session)).toContain("a=LEC&b=NOR");
  const solo = settings({ driver: "VER", round: "23", session: "Qualifying" });
  expect(solo.picks).toHaveLength(1);
  expect(solo.picks[0].code).toBe("VER");
  expect(solo.session).toBe("Qualifying");
  expect((await load(s, s.picks[0])).seconds).toBe(83.977);
});
it("only requests indexed files and validates sample data", async () => {
  const s = settings({ driver: "../", round: "-1", session: "../", lap: "-1" });
  expect(s.round).toBe(1);
  expect(s.picks[0].code).toBe("LEC");
  expect(s.picks[0].lap).toBeGreaterThan(0);
  expect(() => validateTrace({}, s.roster[0], 10)).toThrow();
  await expect(load(s, { code: "LEC", lap: 888888 })).rejects.toThrow(
    "Unknown lap",
  );
});
it.skipIf(!process.env.GRIDLINE_CHECK_SOURCE)(
  "loads additional telemetry directly from the pinned clone",
  async () => {
    const s = settings({ driver: "LEC", lap: "11" });
    const lap = await load(s, s.picks[0]);
    expect(lap.points.length).toBeGreaterThan(100);
    expect(lap.lap).toBe(11);
    expect(lap.seconds).toBe(83.798);
  },
);
