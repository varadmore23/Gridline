import Link from "next/link";
import { ArrowRight, CarFront, Trophy, Flag, Users } from "lucide-react";
import {
  races,
  drivers,
  teams,
  driver,
  teamName,
  teamUrl,
  color,
  national,
  pad,
  stamp,
  countries,
} from "@/lib/season";
export function Badge({ iso }: { iso: string }) {
  return <span aria-hidden className={"country f-" + iso} />;
}
export function Team({ name }: { name: string }) {
  return (
    <span className="teamtag">
      <i style={{ background: color(name) }} />
      {teamName(name)}
    </span>
  );
}
export function RacingCar({ team }: { team: string }) {
  return (
    <svg
      aria-hidden
      className="racecar"
      viewBox="0 0 200 49"
      style={{ color: color(team) }}
    >
      <path
        fill="#07080b"
        d="M4 22V8H22L25 23L74 22L125 19L173 32L196 34L199 42H5Z"
      />
      <path
        fill="currentColor"
        d="M3 7H24L20 19H5ZM17 28L57 19L80 5L88 5L96 17L111 19L116 15L132 17L189 34L194 38L151 33L111 30L93 40H21Z"
      />
      <path
        fill="#05070b"
        d="M40 33L87 19L119 22L110 25L80 28L70 37H45ZM87 6L97 7L105 18H96Z"
      />
      <path
        fill="#fff"
        opacity=".6"
        d="M45 24L79 8L66 17L88 17L50 26ZM127 20L165 29L143 27L111 21Z"
      />
      <path
        d="M6 41H146M170 40H197V36H183M104 13H117L122 19"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      {[32, 158].map((x) => (
        <g key={x}>
          <circle cx={x} cy="31" r="16" fill="#06070a" stroke="#525661" />
          <circle cx={x} cy="31" r="13" fill="#14171c" stroke="#b4b5b8" />
          <circle cx={x} cy="31" r="8" stroke="#484950" fill="#080a0f" />
          <circle cx={x} cy="31" r="3" fill="#4a4c50" />
        </g>
      ))}
    </svg>
  );
}
export function Board({
  team = false,
  full = false,
}: {
  team?: boolean;
  full?: boolean;
}) {
  const rows = team ? teams : drivers;
  const heading = team ? "Constructor" : "Driver";
  return (
    <section className="panel">
      <div className="caption">
        <h2>
          {team ? <CarFront /> : <Users />}
          {heading} standings
        </h2>
        {!full && (
          <Link href={team ? "/standings?view=teams" : "/standings"}>
            View all <ArrowRight />
          </Link>
        )}
      </div>
      <div className="scroll">
        <table className="rank">
          <thead>
            <tr>
              <th>Pos</th>
              <th>{heading}</th>
              <th>{team ? "Car" : "Team"}</th>
              <th>Wins</th>
              {full && <th>Podiums</th>}
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, full ? undefined : 5).map((row, i) => {
              const d = team ? null : drivers[i],
                url = d ? "/drivers/" + d.code : teamUrl(row.team);
              return (
                <tr key={url}>
                  <td>{pad(i + 1)}</td>
                  <td>
                    <Link href={url}>
                      {d ? (
                        <>
                          <Badge iso={national[d.nationality]} />
                          {d.name.replace("Andrea Kimi", "Kimi")}
                        </>
                      ) : (
                        <Team name={row.team} />
                      )}
                    </Link>
                  </td>
                  <td>
                    {d ? (
                      <Team name={row.team} />
                    ) : (
                      <RacingCar team={row.team} />
                    )}
                  </td>
                  <td>{row.wins}</td>
                  {full && (
                    <td>
                      {
                        races
                          .flatMap((r) => r.results)
                          .filter(
                            (r) =>
                              r.position <= 3 &&
                              (d ? r.code === d.code : r.team === row.team),
                          ).length
                      }
                    </td>
                  )}
                  <td>{row.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Calendar({
  compact = false,
  circuit = false,
}: {
  compact?: boolean;
  circuit?: boolean;
}) {
  return (
    <section className="panel">
      <div className="caption">
        <h2>
          <Flag />
          Season calendar
        </h2>
        {compact && (
          <Link href="/races">
            All weekends <ArrowRight />
          </Link>
        )}
      </div>
      <div className="fixtures">
        {(compact ? races.slice(-5) : races).map((r) => (
          <Link
            key={r.round}
            href={(circuit ? "/circuits/" : "/races/") + r.round}
          >
            <small>R{pad(r.round)}</small>
            <Badge iso={countries[r.round - 1]} />
            <b>{r.event}</b>
            <span>{r.circuit}</span>
            <small>{stamp(r.date)}</small>
            <ArrowRight />
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Profile({ code, team }: { code?: string; team?: string }) {
  const d = code ? driver(code) : null;
  const t = team ?? d!.team;
  const row = d ?? teams.find((s) => s.team === t)!;
  const finishes = races.map((r) =>
    r.results.filter((x) => (d ? x.code === code : x.team === t)),
  );
  return (
    <>
      <div className="caption">
        <h1>{d ? d.name : teamName(t)}</h1>
        {d ? (
          <Link href={teamUrl(t)}>
            <Team name={t} />
            <ArrowRight />
          </Link>
        ) : (
          <RacingCar team={t} />
        )}
      </div>
      <section className="panel">
        <div className="caption">
          <h2>
            <Trophy />
            {row.points} points · {row.wins} wins ·{" "}
            {finishes.flat().filter((f) => f.position <= 3).length} podiums
          </h2>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Round</th>
                <th>Grand Prix</th>
                <th>Race finishes</th>
                <th>Weekend pts</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {races.map((r, i) => (
                <tr key={i}>
                  <td>{pad(i + 1)}</td>
                  <td>
                    <Link href={"/races/" + r.round}>{r.event}</Link>
                  </td>
                  <td>
                    {finishes[i].map((f) => (
                      <Link
                        key={f.code}
                        href={d ? teamUrl(f.team) : "/drivers/" + f.code}
                      >
                        {d ? teamName(f.team) : f.code} · P{f.position}{" "}
                        {f.status === "Finished" ? "" : f.status}
                      </Link>
                    ))}
                    {!finishes[i].length && "—"}
                  </td>
                  <td>{row.progress[i] - (row.progress[i - 1] ?? 0)}</td>
                  <td>{row.progress[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
