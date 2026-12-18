import Link from "next/link";
import { drivers, teams, teamName } from "@/lib/season";
import { DriverCard, teamKey } from "@/components/people/Records";
import s from "@/components/people/Profiles.module.css";
export default async function Drivers({
  searchParams,
}: {
  searchParams: Promise<{ team?: string }>;
}) {
  const filter = (await searchParams).team;
  const scope = teams.find((t) => teamKey(t.team) === filter);
  const field = drivers
    .filter((d) => !scope || d.team === scope.team)
    .sort((a, b) =>
      a.name.split(" ").at(-1)!.localeCompare(b.name.split(" ").at(-1)!),
    );
  return (
    <main className="wrap hub">
      <div className="heading">
        <h1>Drivers</h1>
        <Link href="/standings">2026 standings ↗</Link>
      </div>
      <div className={s.filters}>
        <Link aria-current={!scope ? "page" : undefined} href="/drivers">
          All drivers
        </Link>
        {teams.map((t) => (
          <Link
            key={t.team}
            aria-current={scope === t ? "page" : undefined}
            href={"/drivers?team=" + teamKey(t.team)}
            prefetch={false}
          >
            {teamName(t.team)}
          </Link>
        ))}
      </div>
      <div className={s.drivers}>
        {field.map((d) => (
          <DriverCard key={d.code} d={d} />
        ))}
      </div>
      <p>
        Career totals through the 2026 season. Team filters follow season
        standings.{" "}
        <a
          className={s.source}
          href="https://github.com/f1db/f1db/releases/tag/v2026.23.0"
        >
          Adapted from F1DB
        </a>{" "}
        ·{" "}
        <a
          className={s.source}
          href="https://creativecommons.org/licenses/by/4.0/"
        >
          CC BY 4.0
        </a>
      </p>
    </main>
  );
}
