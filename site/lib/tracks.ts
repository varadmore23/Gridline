import tracks from "./data/tracks.json";
import { races, type Race } from "./season";
import { notFound } from "next/navigation";
export type Track = (typeof tracks)[number];
export function track(r: Race) {
  return tracks.find((t) => t.event === r.sourceEvent)!;
}
export function race(id: string) {
  const r = races.find((r) => String(r.round) === id);
  if (!r) notFound();
  return r;
}
