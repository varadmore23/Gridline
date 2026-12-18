import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, MapPin } from "lucide-react";
import { races, pad, stamp, countries, type Race } from "@/lib/season";
import { Badge } from "./Standings";
export function Scenery({ round }: { round: number }) {
  const i = round - 1;
  return (
    <span aria-hidden className="scenery">
      <img
        alt=""
        loading="lazy"
        src={"/weekends/" + Math.floor(i / 4) + ".webp"}
        style={{ transform: "translate(-50%,-" + (12.5 + (i % 4) * 25) + "%)" }}
      />
    </span>
  );
}
export default function Banner({ r, map = false }: { r: Race; map?: boolean }) {
  const url = map ? "/circuits" : "/races";
  return (
    <section className="gpBanner" key={r.round}>
      <Scenery round={r.round} />
      <div className="gpNav">
        <Link href={url}>
          <ChevronLeft /> {map ? "Circuits" : "Race weekends"}
        </Link>
        <div className="rounds">
          {r.round > 1 && (
            <Link aria-label="Previous round" href={url + "/" + (r.round - 1)}>
              <ChevronLeft />
            </Link>
          )}
          R{pad(r.round)} / {races.length}
          {r.round < races.length && (
            <Link aria-label="Next round" href={url + "/" + (r.round + 1)}>
              <ChevronRight />
            </Link>
          )}
        </div>
      </div>
      <div className="gpContent">
        <div>
          <small>
            <Badge iso={countries[r.round - 1]} /> {stamp(r.date)}
          </small>
          <h1>{map ? r.circuit : r.event}</h1>
          <p>
            <MapPin /> {map ? r.event : r.circuit} · {r.city}
          </p>
        </div>
        <Link className="cta" href={(map ? "/races/" : "/circuits/") + r.round}>
          {map ? "View weekend" : "Explore circuit"}
          <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
