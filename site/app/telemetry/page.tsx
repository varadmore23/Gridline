import { Suspense } from "react";
import { Flag } from "lucide-react";
import Console from "@/components/Console";
import Selectors from "@/components/telemetry/Selectors";
import type { Session } from "@/components/telemetry/config";
import { settings, load, revision, type Params } from "./source";
import { races, pad } from "@/lib/season";
import { track } from "@/lib/tracks";
import turns from "@/lib/data/turns.json";

async function Viewer({ s }: { s: Session }) {
  const race = races[s.round - 1];
  const t = track(race);
  const results = await Promise.allSettled(s.picks.map((p) => load(s, p)));
  const laps = results.flatMap((x) =>
    x.status === "fulfilled" ? [x.value] : [],
  );
  const failed = s.picks.filter((_, i) => results[i].status === "rejected");
  return (
    <>
      {failed.length > 0 && (
        <p role="alert">
          Unable to validate or retrieve{" "}
          {failed.map((p) => p.code + " L" + p.lap).join(", ")}. Choose another
          lap or retry.
        </p>
      )}
      {laps.length > 0 && (
        <Console
          laps={laps}
          revision={revision}
          session={s.session}
          round={s.round}
          event={race.event}
          turns={s.round === 1 ? turns : t.turns.map((i) => t.distance[i])}
        />
      )}
    </>
  );
}
export default async function Lab({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const s = settings(params);
  const race = races[s.round - 1];
  const fallback =
    ((params.driver ?? params.a) &&
      s.picks[0].code !== (params.driver ?? params.a)) ||
    (params.b && params.b !== s.picks[1]?.code) ||
    (params.lap && Number(params.lap) !== s.picks[0].lap) ||
    (params.lapB && Number(params.lapB) !== s.picks[1]?.lap) ||
    (params.round && Number(params.round) !== s.round) ||
    (params.session && params.session !== s.session);
  const key = [s.round, s.session, ...s.picks.map((p) => p.code + p.lap)].join(
    "/",
  );
  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <div className="eyebrow">
        <Flag />
        Telemetry · Round {pad(s.round)} <em />
        {race.city}
      </div>
      <h1>{race.event}</h1>
      <Selectors s={s} />
      {fallback && (
        <p role="alert">
          Part of the requested selection was unavailable. Showing{" "}
          {s.picks.map((p) => p.code + " L" + p.lap).join(" and ")} in{" "}
          {s.session}.
        </p>
      )}
      <Suspense
        key={key}
        fallback={<p role="status">Loading recorded laps…</p>}
      >
        <Viewer s={s} />
      </Suspense>
    </div>
  );
}
