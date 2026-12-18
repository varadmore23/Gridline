import { races, countries, pad, stamp } from "@/lib/season";
import { track } from "@/lib/tracks";
import { Outline } from "@/components/Catalog";
import { Badge } from "@/components/Standings";
import { Scenery } from "@/components/Banner";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
export default async function Weekends({
  searchParams,
}: {
  searchParams: Promise<{ format?: string }>;
}) {
  const format = (await searchParams).format;
  const sprint = format === "sprint";
  const standard = format === "standard";
  const filtered = races.filter((r) =>
    sprint ? r.sprint.length : standard ? !r.sprint.length : true,
  );
  return (
    <main className="wrap hub">
      <div className="heading">
        <div>
          <small>2026 · {filtered.length} ROUNDS</small>
          <h1>Race weekends</h1>
        </div>
        <div className="choices">
          {["All weekends", "Standard", "Sprint"].map((name, i) => (
            <Link
              key={name}
              href={
                ["/races", "/races?format=standard", "/races?format=sprint"][i]
              }
              aria-current={
                [!sprint && !standard, standard, sprint][i] ? "page" : undefined
              }
            >
              {name}
            </Link>
          ))}
        </div>
      </div>
      <div className="weekends" key={format}>
        {filtered.map((r, i) => (
          <Link
            key={r.round}
            prefetch={false}
            href={"/races/" + r.round}
            className="weekend"
            style={{ "--delay": Math.min(7, i) * 50 + "ms" } as CSSProperties}
          >
            <div className="weekArt">
              <Scenery round={r.round} />
              <div>
                <small>
                  R{pad(r.round)} · {stamp(r.date)}
                </small>
                {!!r.sprint.length && <strong>SPRINT</strong>}
              </div>
              <Outline r={r} />
            </div>
            <div className="weekText">
              <h2>
                <Badge iso={countries[r.round - 1]} />
                {r.event}
              </h2>
              <p>
                {r.city} · {track(r).sessions.length} sessions
              </p>
              <ArrowUpRight />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
