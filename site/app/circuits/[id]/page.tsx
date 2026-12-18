import Link from "next/link";
import { race } from "@/lib/tracks";
import Atlas from "@/components/circuits/Atlas";
import Banner from "@/components/Banner";
import circuitHistory from "@/lib/data/circuit-history.json";
import s from "../atlas.module.css";
export default async function Circuit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const r = race((await params).id);
  const c = circuitHistory[r.round - 1];
  return (
    <main className="wrap hub">
      <Banner r={r} map />
      <div className={s.main}>
        <div className={s.title}>
          <h2>
            {c.km} km · {c.laps} scheduled laps
          </h2>
          <Link href={"/circuits?round=" + r.round}>All circuits</Link>
        </div>
        <Atlas r={r} />
      </div>
    </main>
  );
}
