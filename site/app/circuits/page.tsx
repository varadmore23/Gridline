import Link from "next/link";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { races, pad, countries } from "@/lib/season";
import circuitHistory from "@/lib/data/circuit-history.json";
import Atlas from "@/components/circuits/Atlas";
import { Badge } from "@/components/Standings";
import s from "./atlas.module.css";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ round?: string }>;
}) {
  const { round } = await searchParams;
  const r = races.find((x) => String(x.round) === round) ?? races[8];
  return (
    <main className="wrap hub">
      <div className="heading">
        <h1>Circuit explorer</h1>
        <span>2026 · {races.length} venues</span>
      </div>
      <div className={s.layout}>
        <aside className={s.directory} aria-label="Circuit directory">
          {races.map((course) => (
            <Link
              key={course.round}
              scroll={false}
              aria-current={course === r ? "page" : undefined}
              href={"/circuits?round=" + course.round}
            >
              <small>{pad(course.round)}</small>
              <Badge iso={countries[course.round - 1]} />
              <span>
                {course.city}
                <small>{course.country}</small>
              </span>
              <ChevronRight />
            </Link>
          ))}
        </aside>
        <div className={s.main}>
          <div className={s.title}>
            <div>
              <small>
                R{pad(r.round)} · {r.country} · {circuitHistory[r.round - 1].km}{" "}
                km
              </small>
              <h2>{r.circuit}</h2>
            </div>
            <Link href={"/circuits/" + r.round}>
              Circuit guide <ArrowUpRight />
            </Link>
          </div>
          <Atlas r={r} />
        </div>
      </div>
    </main>
  );
}
