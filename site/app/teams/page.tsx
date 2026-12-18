import Link from "next/link";
import { teams } from "@/lib/season";
import { TeamCard } from "@/components/people/Records";
import s from "@/components/people/Profiles.module.css";
export default function Teams() {
  return (
    <main className="wrap hub">
      <div className="heading">
        <h1>Teams</h1>
        <Link href="/standings?view=teams">Constructor standings ↗</Link>
      </div>
      <div className={s.teams}>
        {[...teams]
          .sort((a, b) => a.team.localeCompare(b.team))
          .map((t) => (
            <TeamCard key={t.team} t={t} />
          ))}
      </div>
      <p>
        Career totals under each constructor name through 2026.{" "}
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
