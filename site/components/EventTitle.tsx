import { races, pad, stamp, type Race } from "@/lib/season";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
export default function EventTitle({
  r,
  map = false,
}: {
  r: Race;
  map?: boolean;
}) {
  const base = map ? "/circuits" : "/races";
  return (
    <>
      <div className="caption">
        <a href={base}>
          <ChevronLeft />
          {map ? "Circuit explorer" : "Race weekends"}
        </a>
        <div className="rounds">
          {r.round > 1 && (
            <a aria-label="Previous round" href={base + "/" + (r.round - 1)}>
              <ChevronLeft />
            </a>
          )}
          R{pad(r.round)} / {races.length}
          {r.round < races.length && (
            <a aria-label="Next round" href={base + "/" + (r.round + 1)}>
              <ChevronRight />
            </a>
          )}
        </div>
      </div>
      <div className="heading">
        <div>
          <h1>{map ? r.circuit : r.event}</h1>
          <p>
            {map ? r.event : r.circuit} · {stamp(r.date)}
          </p>
        </div>
        <a className="cta" href={(map ? "/races/" : "/circuits/") + r.round}>
          {map ? "View weekend" : "Explore circuit"}
          <ArrowRight />
        </a>
      </div>
    </>
  );
}
