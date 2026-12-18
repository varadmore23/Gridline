"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowLeftRight, ChevronLeft, ChevronRight } from "lucide-react";
import { url, clock, choose, type Session, type Selection } from "./config";
import css from "./selectors.module.css";
export default function Selectors({ s }: { s: Session }) {
  const router = useRouter();
  const [pending, transition] = useTransition();
  const { round, session, sessions, roster, picks } = s;
  const move = (pair: Selection[], r = round, name = session) =>
    transition(() => router.push(url(pair, r, name), { scroll: false }));
  const reset = picks.map((p) => ({ ...p, lap: 0 }));
  const extra = roster.find((x) => x.code !== picks[0].code);
  return (
    <section className={css.bar} aria-busy={pending}>
      <div className={css.row}>
        <label>
          Grand Prix
          <select
            value={round}
            onChange={(e) => move(reset, +e.target.value, "Race")}
          >
            {s.events.map((event, i) => (
              <option key={i} value={i + 1}>
                {String(i + 1).padStart(2, "0")} · {event}
              </option>
            ))}
          </select>
        </label>
        <label>
          Session
          <select
            value={session}
            onChange={(e) => move(reset, round, e.target.value)}
          >
            {sessions.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className={css.mode}>
          <button
            aria-pressed={picks.length === 1}
            onClick={() => move([picks[0]])}
          >
            Single driver
          </button>
          <button
            aria-pressed={picks.length === 2}
            disabled={!extra}
            onClick={() =>
              extra && move([picks[0], picks[1] ?? choose(extra, picks[0].lap)])
            }
          >
            Compare
          </button>
        </div>
      </div>
      <div className={css.slots}>
        {picks.map((p, i) => {
          const row = roster.find((r) => r.code === p.code)!;
          const j = row.times.findIndex((t) => t[0] === p.lap);
          function update(n: Selection) {
            move(picks.map((x, k) => (i === k ? n : x)));
          }
          return (
            <div key={i} className={css.slot}>
              <label>
                Driver {i + 1}
                <select
                  aria-label={"Driver " + (i + 1)}
                  value={p.code}
                  onChange={(e) =>
                    update(
                      choose(
                        roster.find((r) => r.code === e.target.value)!,
                        p.lap,
                      ),
                    )
                  }
                >
                  {roster.map((d) => (
                    <option
                      key={d.code}
                      value={d.code}
                      disabled={d.code === picks[1 - i]?.code}
                    >
                      {d.code} · {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Lap · {p.code}
                <select
                  aria-label={"Lap for " + p.code}
                  value={p.lap}
                  onChange={(e) => update({ ...p, lap: +e.target.value })}
                >
                  {row.times.map((t) => (
                    <option key={t[0]} value={t[0]}>
                      L{t[0]} · {t[1] ? clock(t[1] / 1000) : "No time"}
                      {t[6] ? "" : " *"}
                    </option>
                  ))}
                </select>
              </label>
              <div className={css.arrows}>
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    aria-label={
                      (d === 1 ? "Next" : "Previous") + " lap for " + p.code
                    }
                    disabled={!row.times[j + d]}
                    onClick={() => update({ ...p, lap: row.times[j + d][0] })}
                  >
                    {d === 1 ? <ChevronRight /> : <ChevronLeft />}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {picks.length === 2 && (
          <button
            className={css.swap}
            aria-label="Swap drivers"
            onClick={() => move([...picks].reverse())}
          >
            <ArrowLeftRight />
          </button>
        )}
      </div>
      <small>
        {pending
          ? "Loading recorded samples…"
          : "* Includes incomplete timing or a lap outside the clean-lap filter. Each list shows available traces only."}
      </small>
    </section>
  );
}
