import { readFile, rename, writeFile, rm } from "node:fs/promises";
import { gitSource } from "../lib/data/adapters/git";
import { comparison } from "../lib/data/ingestion/comparison";
import { normalizeTurns } from "../lib/data/normalization";

const source = gitSource("data/2026", (await readFile("scripts/telemetry.rev", "utf8")).trim());
const data = await comparison(source, "Australian Grand Prix", "Race", 10,
  ["LEC", "HAM", "NOR", "ANT", "RUS", "VER"]);
const race = await source.session(data.event, data.session);
const turns = normalizeTurns(await race.corners());

const artifacts = [
  { path: "lib/data/turns.json", content: JSON.stringify(turns, null, 2) + "\n" },
  { path: "lib/data/sample.json", content: JSON.stringify(data) + "\n" },
].map(entry => ({ ...entry, temp: entry.path + "." + process.pid + ".tmp" }));

try {
  for (const {temp, content} of artifacts)
    await writeFile(temp, content, { flag: "wx" });
  for (const {temp, path} of artifacts)
    await rename(temp, path);
} finally {
  for (const {temp} of artifacts) await rm(temp, {force: true});
}
console.log("Prepared", data.laps.length, "laps and", turns.length, "turns at", data.revision);
