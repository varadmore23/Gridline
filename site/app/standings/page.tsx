import {
  drivers,
  teams,
  races,
  teamName,
  teamUrl,
  color,
  pad,
} from "@/lib/season";
import { mark } from "@/lib/marks";
import { portrait } from "@/lib/people";
import Link from "next/link";
import { ChevronRight, Trophy } from "lucide-react";
import type { CSSProperties } from "react";
export default async function Standings({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const isTeam = (await searchParams).view === "teams";
  const ranking = isTeam ? teams : drivers;
  return (
    <main className="wrap hub">
      <div className="heading">
        <div>
          <small>2026 · {races.length} ROUNDS</small>
          <h1>Championship standings</h1>
        </div>
        <div className="choices">
          <Link aria-current={!isTeam ? "page" : undefined} href="/standings">
            Drivers
          </Link>
          <Link
            aria-current={isTeam ? "page" : undefined}
            href="/standings?view=teams"
          >
            Constructors
          </Link>
        </div>
      </div>
      <ol className="gridOrder" key={isTeam ? "team" : "driver"}>
        {ranking.map((row, i) => {
          const d = isTeam ? null : drivers[i],
            url = d ? "/drivers/" + d.code : teamUrl(row.team),
            src = d ? portrait(d.code) : mark(row.team);
          const podiums = races.reduce(
            (n, r) =>
              n +
              r.results.filter(
                (x) =>
                  x.position <= 3 &&
                  (d ? x.code === d.code : x.team === row.team),
              ).length,
            0,
          );
          return (
            <li
              key={url}
              style={
                {
                  "--paint": color(row.team),
                  "--delay": Math.min(i * 65, 650) + "ms",
                } as CSSProperties
              }
            >
              <Link href={url} prefetch={false}>
                <strong>{pad(i + 1)}</strong>
                <span className={"gridHead " + (isTeam ? "logo" : "")}>
                  {src ? (
                    <img alt="" src={src} loading={i < 6 ? "eager" : "lazy"} />
                  ) : (
                    d?.code
                  )}
                </span>
                <div>
                  <h2>
                    {d
                      ? d.name.replace("Andrea Kimi", "Kimi")
                      : teamName(row.team)}
                  </h2>
                  <small>
                    {d && teamName(row.team) + " · "}
                    {row.wins} wins · {podiums} podiums
                  </small>
                </div>
                <div className="score">
                  {i === 0 && <Trophy />}
                  {row.points}
                  <small> PTS</small>
                </div>
                <ChevronRight />
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
