import Link from "next/link";
import { races, driver, color, stamp, fast } from "@/lib/season";
import { Calendar } from "@/components/Standings";
import Podium from "@/components/Podium";
import { RaceOverview } from "@/app/races/[id]/analysis";
import {
  ArrowRight,
  MapPin,
  CalendarDays,
  FlagTriangleRight,
  Layers,
} from "lucide-react";
import Image from "next/image";
import banner from "../public/yas.png";
function entry(x: {
  code: string;
  position: number;
  team: string;
  time: string;
}) {
  return {
    code: x.code,
    position: x.position,
    name: driver(x.code)?.name.replace("Andrea Kimi", "Kimi") ?? x.code,
    tint: color(x.team),
    time: x.time || "—",
  };
}
export default function Dashboard() {
  const r = races.at(-1)!,
    f = fast(r);
  return (
    <main className="wrap hub">
      <div className="heading">
        <h1>Season overview</h1>
        <span>
          <Layers />
          2026 season <em /> {races.length} rounds
        </span>
      </div>
      <section className="hero">
        <Image alt="" src={banner} fill priority sizes="92vw" />
        <div className="story">
          <small>
            <FlagTriangleRight /> LATEST RACE <em /> ROUND {r.round}
          </small>
          <h2>{r.event}</h2>
          <p>
            <MapPin />
            {r.circuit} <CalendarDays /> {stamp(r.date)}
          </p>
          <div>
            <Link className="cta" href={"/races/" + r.round}>
              View weekend <ArrowRight />
            </Link>
            <Link href={"/circuits/" + r.round}>Explore circuit</Link>
          </div>
        </div>
        <Podium
          results={r.results.slice(0, 3).map(entry)}
          qualifying={r.qualifying
            .slice(0, 3)
            .map((x) => entry({ ...x, time: x.q3 }))}
          fast={[f?.code ?? "—", f?.fastest ?? "—"]}
        />
      </section>
      <RaceOverview r={r} />
      <Calendar compact />
    </main>
  );
}
