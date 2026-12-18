import { race, track } from "@/lib/tracks";
import { driver, fast, teamUrl } from "@/lib/season";
import Banner from "@/components/Banner";
import Link from "next/link";
import { Analysis, Allocation, lapTime } from "./analysis";
import { Outline } from "@/components/Catalog";
import { Team } from "@/components/Standings";
import { Timer, Flag, Medal } from "lucide-react";
function person(code: string) {
  const d = driver(code);
  return d ? <Link href={"/drivers/" + code}>{d.name}</Link> : code;
}
export default async function Weekend({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ session?: string; view?: string; tyre?: string }>;
}) {
  const r = race((await params).id),
    t = track(r),
    name = (await searchParams).session,
    s =
      t.sessions.find((x) => x.name === name) ??
      t.sessions.find((x) => x.name === "Race")!,
    f = fast(r);
  const qual = s.name === "Qualifying",
    main = s.name === "Race",
    sprint = s.name === "Sprint";
  const view = (await searchParams).view ?? "results";
  const headings = main
    ? [
        "Pos",
        "Driver",
        "Team",
        "Grid",
        "Laps",
        "Time / status",
        "Fastest",
        "Pts",
      ]
    : qual
      ? ["Pos", "Driver", "Q1", "Q2", "Q3"]
      : sprint
        ? ["Pos", "Driver", "Pts"]
        : ["Rank", "Driver", "Recorded laps", "Best clean lap"];
  const missing = s.results.filter(
    (x) => !r.qualifying.some((q) => q.code === x.code),
  );
  return (
    <main className="wrap hub">
      <Banner r={r} />
      <section className="summary panel">
        <Outline r={r} />
        <div>
          <small>
            <Medal />
            Race winner
          </small>
          <h2>{person(r.results[0].code)}</h2>
        </div>
        <div>
          <small>
            <Flag />
            Qualifying P1
          </small>
          <h2>
            {r.qualifying[0] ? person(r.qualifying[0].code) : "Unavailable"}
          </h2>
        </div>
        <div>
          <small>
            <Timer />
            Fastest race lap
          </small>
          <h2>{f ? f.code + " · " + f.fastest : "Unavailable"}</h2>
        </div>
      </section>
      <div className="choices">
        {t.sessions.map((x) => (
          <Link
            aria-current={s === x ? "page" : undefined}
            key={x.name}
            scroll={false}
            href={"?session=" + encodeURIComponent(x.name)}
          >
            {x.name}
          </Link>
        ))}
      </div>
      {main && (
        <div className="choices">
          {[
            ["results", "Results"],
            ["position", "Race progression"],
            ["strategy", "Pit strategy"],
            ["pace", "Pace & tyres"],
            ["passes", "Overtakes"],
          ].map(([id, label]) => (
            <Link
              key={id}
              href={"?session=Race&view=" + id}
              scroll={false}
              aria-current={view === id ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
      {main && ["position","pace", "strategy", "passes"].includes(view) ? (
        <Analysis r={r} view={view} compound={(await searchParams).tyre} />
      ) : (
        <section className="panel">
          <div className="caption">
            <h2>
              {s.name}{" "}
              {main || qual || sprint ? "results" : "· clean lap ranking"}
            </h2>
          </div>
          <Allocation round={r.round} />
          {qual && missing.length > 0 && (
            <p className="notice">
              Classification missing for {missing.map((x) => x.code).join(", ")}
              .
            </p>
          )}
          {!main && !qual && !sprint && (
            <p className="notice">
              {s.results.some((x) => x.time !== null)
                ? "Best eligible lap per driver, sorted by time. This view excludes pit laps, deleted laps and non-green laps."
                : "No eligible lap times in this session. Only recorded lap counts are available."}
            </p>
          )}
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {headings.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {main
                  ? r.results.map((x) => (
                      <tr key={x.code}>
                        <td>{x.position}</td>
                        <td>{person(x.code)}</td>
                        <td>
                          <Link href={teamUrl(x.team)}>
                            <Team name={x.team} />
                          </Link>
                        </td>
                        <td>{x.grid || "—"}</td>
                        <td>{x.laps}</td>
                        <td>
                          {x.status === "Finished"
                            ? x.time || x.status
                            : x.status}
                        </td>
                        <td>{x.fastest || "—"}</td>
                        <td>{x.points}</td>
                      </tr>
                    ))
                  : qual
                    ? r.qualifying.map((x) => (
                        <tr key={x.code}>
                          <td>{x.position}</td>
                          <td>{person(x.code)}</td>
                          <td>{x.q1 || "—"}</td>
                          <td>{x.q2 || "—"}</td>
                          <td>{x.q3 || "—"}</td>
                        </tr>
                      ))
                    : sprint
                      ? r.sprint.map((x) => (
                          <tr key={x.code}>
                            <td>{x.position}</td>
                            <td>{person(x.code)}</td>
                            <td>{x.points}</td>
                          </tr>
                        ))
                      : [...s.results]
                          .sort(
                            (a, b) =>
                              (a.time ?? Infinity) - (b.time ?? Infinity),
                          )
                          .map((x, i) => (
                            <tr key={x.code}>
                              <td>{x.time ? i + 1 : "—"}</td>
                              <td>{person(x.code)}</td>
                              <td>{x.laps}</td>
                              <td>{x.time ? lapTime(x.time) : "—"}</td>
                            </tr>
                          ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
