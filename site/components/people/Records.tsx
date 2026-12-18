import { type CSSProperties } from "react";
import { ArrowUpRight, Activity, Trophy, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { badge, car, portrait } from "@/lib/people";
import {
  color,
  drivers,
  national,
  races,
  teams,
  teamName,
  teamUrl,
  pad,
} from "@/lib/season";
import people from "@/lib/data/people.json";
import { Badge } from "@/components/Standings";
import s from "./Profiles.module.css";

type TeamId = keyof typeof people.teams;
type Person = (typeof drivers)[number];
type SeasonTeam = (typeof teams)[number];
const heritage: Record<TeamId, string> = {
  mercedes:
    "The Silver Arrows won with Juan Manuel Fangio in the 1950s. The modern works team returned in 2010 and captured eight consecutive constructors’ championships from 2014 to 2021.",
  ferrari:
    "Ferrari entered the championship in 1950 and has contested every season. Its Maranello team won six constructors’ championships in succession between 1999 and 2004.",
  "red-bull":
    "Red Bull took over Jaguar’s Milton Keynes operation and raced under its own name in 2005. Sebastian Vettel led its first championship run, with four consecutive constructors’ titles from 2010.",
  mclaren:
    "Bruce McLaren took his team to its first Grand Prix in 1966. The Woking outfit won its first constructors’ championship in 1974 and built a dynasty with Honda in the late 1980s.",
  "racing-bulls":
    "The Faenza team traces its roots to Minardi. It raced as Toro Rosso, AlphaTauri and RB before adopting Racing Bulls in 2025. The records here begin with the current constructor name.",
  alpine:
    "Renault rebranded the Enstone team as Alpine in 2021. Esteban Ocon won the Hungarian Grand Prix that year, the first victory for the Alpine name.",
  haas: "Gene Haas brought an American-led entry to the grid in 2016. Romain Grosjean scored on debut in Melbourne, and the team reached fifth in the constructors’ championship in 2018.",
  audi: "Audi took over Sauber’s Hinwil operation for its 2026 works debut. Its chassis programme in Switzerland works alongside an in-house power unit programme in Germany.",
  williams:
    "Frank Williams and Patrick Head built the team that launched the FW06 in 1978. It won its first constructors’ championship in 1980 and four more between 1992 and 1997.",
  "aston-martin":
    "Aston Martin first raced in the championship in 1959. Its current Silverstone operation began as Jordan, then raced as Racing Point before taking the Aston Martin name in 2021.",
  cadillac:
    "Cadillac joined in 2026 as the eleventh team. Its debut pairing brought together two Grand Prix winners, Sergio Pérez and Valtteri Bottas, with Ferrari supplying the power unit.",
};
export const teamKey = (team: string) =>
  teamUrl(team).split("/").pop() as TeamId;
export const paint = (team: string) =>
  ({ "--livery": color(team) }) as CSSProperties;
export const record = (code: string) =>
  people.drivers[code as keyof typeof people.drivers];
export const teamRecord = (team: string) => people.teams[teamKey(team)];
const nationalName = (d: Person) => d.name.replace("Andrea Kimi", "Kimi");
export function Face({ d }: { d: Person }) {
  return (
    <img
      className={s.face}
      loading="lazy"
      src={portrait(d.code)}
      alt={nationalName(d)}
    />
  );
}
export function DriverCard({ d }: { d: Person }) {
  const career = record(d.code);
  return (
    <Link
      href={"/drivers/" + d.code}
      className={s.tile}
      prefetch={false}
      style={paint(d.team)}
    >
      <div className={s.scene}>
        <strong>{d.number}</strong>
        <Face d={d} />
        <img className={s.logo} src={badge(d.team)} alt="" />
      </div>
      <div className={s.label}>
        <small>
          <Badge iso={national[d.nationality]} />
          {teamName(d.team)}
        </small>
        <h2>
          {nationalName(d)}
          <ArrowUpRight />
        </h2>
        <div className={s.trio}>
          <span>
            {career.starts}
            <small>Starts</small>
          </span>
          <span>
            {career.wins}
            <small>Wins</small>
          </span>
          <span>
            {career.podiums}
            <small>Podiums</small>
          </span>
        </div>
      </div>
    </Link>
  );
}
export function TeamCard({ t }: { t: SeasonTeam }) {
  const info = teamRecord(t.team);
  return (
    <Link
      href={teamUrl(t.team)}
      className={s.teamTile}
      prefetch={false}
      style={paint(t.team)}
    >
      <div className={s.teamName}>
        <img src={badge(t.team)} alt="" />
        <div>
          <small>{info.base}</small>
          <h2>{teamName(t.team)}</h2>
        </div>
        <ArrowUpRight />
      </div>
      <img
        className={s.car}
        src={car(t.team)}
        loading="lazy"
        alt={info.chassis}
      />
      <div className={s.notes}>
        <span>{info.chassis}</span>
        <span>{info.wins} wins</span>
        <span>{info.titles.length} titles</span>
      </div>
    </Link>
  );
}
function Achievements({
  info,
}: {
  info: (typeof people.teams)[TeamId] | ReturnType<typeof record>;
}) {
  return (
    <section className={s.archive}>
      <h2>
        <Trophy /> Championship record
      </h2>
      <div className={s.stats}>
        {Object.entries({
          Titles: info.titles.length,
          "GP starts": info.starts,
          Wins: info.wins,
          Podiums: info.podiums,
          Poles: info.poles,
          "Fastest laps": info.fastest,
          "Best finish": "P" + info.best,
        }).map(([key, v]) => (
          <div key={key}>
            <small>{key}</small>
            {v}
          </div>
        ))}
      </div>
      {info.titles.length > 0 && (
        <p>Title seasons · {info.titles.join(" · ")}</p>
      )}
      <p>
        Career totals through 2026 ·{" "}
        <a href="https://github.com/f1db/f1db/releases/tag/v2026.23.0">
          Adapted from F1DB
        </a>{" "}
        · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </p>
    </section>
  );
}
function lap(code: string, round: number) {
  return "/telemetry?driver=" + code + "&round=" + round + "&session=Race";
}
export function DriverProfile({ d }: { d: Person }) {
  const info = record(d.code);
  const starts = races.flatMap((r) =>
    r.results.filter((x) => x.code === d.code).map((x) => ({ r, x })),
  );
  const initial = starts.find(({ x }) => x.laps > 0) ?? starts[0];
  return (
    <main className={"wrap hub " + s.page} style={paint(d.team)}>
      <Link className={s.back} href="/drivers">
        <ChevronLeft /> All drivers
      </Link>
      <section className={s.hero}>
        <div>
          <small>
            <Badge iso={national[d.nationality]} />
            {d.nationality} · {info.birthplace}
          </small>
          <h1>{nationalName(d)}</h1>
          <Link className={s.garage} href={teamUrl(d.team)}>
            <img src={badge(d.team)} alt="" />
            {teamName(d.team)}
            <ArrowUpRight />
          </Link>
          <div className={s.links}>
            {initial && (
              <Link
                className="cta"
                href={lap(d.code, initial.r.round)}
                prefetch={false}
              >
                <Activity /> Explore laps
              </Link>
            )}
            <Link href="#races">Race log ↓</Link>
          </div>
        </div>
        <strong>{d.number}</strong>
        <Face d={d} />
      </section>
      <Achievements info={info} />
      <section className={s.history}>
        <h2>Team history</h2>
        <div>
          {info.history.map((h, i) => (
            <div key={i}>
              <small>
                {h.first}
                {h.first !== h.last ? " – " + h.last : ""}
              </small>
              <h3>{h.name}</h3>
              <p>
                {h.entries} {h.entries === 1 ? "entry" : "entries"} · {h.wins}{" "}
                {h.wins === 1 ? "win" : "wins"}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section id="races" className="panel">
        <div className="caption">
          <h2>2026 race log</h2>
          <small>{d.points} PTS</small>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Race weekend",
                  "Team",
                  "Laps",
                  "Result",
                  "Best lap",
                  "Points",
                  "Telemetry",
                ].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {starts.map(({ r, x }) => (
                <tr key={r.round}>
                  <td>
                    <Link prefetch={false} href={"/races/" + r.round}>
                      {pad(r.round)} · {r.event}
                    </Link>
                  </td>
                  <td>
                    <Link href={teamUrl(x.team)} prefetch={false}>
                      {teamName(x.team)}
                    </Link>
                  </td>
                  <td>{x.laps}</td>
                  <td>
                    {["Lapped", "Finished"].includes(x.status)
                      ? "P" + x.position
                      : x.status}
                  </td>
                  <td>{x.fastest || "—"}</td>
                  <td>{x.points}</td>
                  <td>
                    {x.laps ? (
                      <Link
                        className={s.lap}
                        prefetch={false}
                        href={lap(d.code, r.round)}
                      >
                        <Activity /> View laps
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {d.code === "HIR" && (
        <a
          className={s.back}
          href="https://www.haasf1team.com/season/team/ryo-hirakawa"
        >
          Photo · Haas F1 Team <ArrowUpRight />
        </a>
      )}
    </main>
  );
}
export function TeamProfile({ t }: { t: SeasonTeam }) {
  const info = teamRecord(t.team);
  const entrants = drivers.filter((d) =>
    races.some((r) =>
      r.results.some((x) => x.team === t.team && x.code === d.code),
    ),
  );
  return (
    <main className={"wrap hub " + s.page} style={paint(t.team)}>
      <Link className={s.back} href="/teams">
        <ChevronLeft /> All teams
      </Link>
      <section className={s.teamHero}>
        <div>
          <img src={badge(t.team)} alt="" />
          <h1>{teamName(t.team)}</h1>
          <small>{info.full}</small>
        </div>
        <img className={s.car} src={car(t.team)} alt={info.chassis} />
      </section>
      <section className={s.info}>
        <div>
          <h2>Team history</h2>
          <p>{heritage[teamKey(t.team)]}</p>
          <a className={s.back} href={info.url}>
            Formula 1 team profile <ArrowUpRight />
          </a>
        </div>
        <dl>
          {Object.entries({
            "Team chief": info.chief,
            Base: info.base,
            "First entry under name": info.debut,
            Chassis: info.chassis,
            "Power unit": info.engine,
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className={k==="Chassis"?s.model:undefined}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Achievements info={info} />
      <h2>2026 race drivers</h2>
      <div className={s.roster}>
        {entrants.map((d) => (
          <Link href={"/drivers/" + d.code} key={d.code}>
            <Face d={d} />
            <div>
              <small>
                {
                  races.filter((r) =>
                    r.results.some(
                      (x) => x.team === t.team && x.code === d.code,
                    ),
                  ).length
                }{" "}
                race entries
              </small>
              <h2>{nationalName(d)}</h2>
            </div>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </main>
  );
}
