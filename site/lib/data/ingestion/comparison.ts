import type { gitSource } from "../adapters/git";
import { normalizeDrivers, normalizeTiming, transpose } from "../normalization";
import { snapshot } from "../schemas";

export async function comparison(source: ReturnType<typeof gitSource>, event: string, session: string,
  lap: number, drivers: string[]) {
  const view = await source.session(event, session);
  const roster = normalizeDrivers(await view.drivers());
  const timings = normalizeTiming(await view.timings());
  const laps = [];
  for (const code of drivers) {
    const driver = roster.filter(d => d.code === code);
    const timing = timings.filter(t => t.code === code && t.lap === lap);
    if (driver.length !== 1 || timing.length !== 1 || !timing[0].clean || timing[0].seconds === null)
      throw new Error(`No unique clean timed lap for ${code} lap ${lap}`);
    const points = transpose(await view.telemetry(code, lap));
    laps.push({...driver[0], ...timing[0], points});
  }
  return snapshot.parse({schemaVersion: 1, revision: source.revision, event, session, laps});
}
