import Link from "next/link";
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";
import "./season.css";
import "./motion.css";
import Lights from "@/components/Lights";
import Header from "@/components/Header";
import {
  drivers,
  races,
  teams,
  teamUrl,
  teamName,
  updated,
  stamp,
} from "@/lib/season";
export const metadata = {
  title: "Gridline • 2026 Motorsport Analytics",
  description:
    "Explore the 2026 championship, circuit traces and racing telemetry.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const items = [
    ...races.flatMap((r) => [
      [r.event, "/races/" + r.round],
      [r.circuit, "/circuits/" + r.round],
    ]),
    ...drivers.map((d) => [d.name + " · " + d.code, "/drivers/" + d.code]),
    ...teams.map((t) => [teamName(t.team), teamUrl(t.team)]),
    ["Methodology", "/methodology"],
  ];
  return (
    <html lang="en">
      <body>
        <Lights />
        <Header items={items} />
        {children}
        <footer className="wrap credits">
          <Link href="/methodology">Methodology</Link>
          <span>Results updated {stamp(updated)}</span>
          <a href="https://api.jolpi.ca/ergast/f1/2026/results/">
            Results adapted from Jolpica F1
          </a>
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
            CC BY-NC-SA 4.0
          </a>
          <a href="https://github.com/TracingInsights/2026">
            Telemetry by TracingInsights
          </a>
          <a href="/TracingInsights-LICENSE.txt">Apache 2.0</a>
        </footer>
      </body>
    </html>
  );
}
