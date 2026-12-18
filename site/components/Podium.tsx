"use client";
import Link from "next/link";
import { useState } from "react";
import { Timer } from "lucide-react";
type Entry = {
  code: string;
  name: string;
  tint: string;
  time: string;
  position: number;
};
export default function Podium({
  results,
  qualifying,
  fast,
}: {
  results: Entry[];
  qualifying: Entry[];
  fast: string[];
}) {
  const [qual, toggle] = useState(false);
  return (
    <div className="pod">
      <div className="podtabs">
        {["Race podium", "Qualifying"].map((label, i) => (
          <button
            key={label}
            onClick={() => toggle(i === 1)}
            aria-pressed={qual === (i === 1)}
          >
            {label}
          </button>
        ))}
      </div>
      {(qual ? qualifying : results).map((x) => (
        <Link href={"/drivers/" + x.code} key={x.code}>
          <strong>0{x.position}</strong>
          <i style={{ background: x.tint }} />
          {x.name}
          <small>{x.time}</small>
        </Link>
      ))}
      <div>
        <Timer />
        Fastest race lap <b>{fast[0]}</b>
        <small>{fast[1]}</small>
      </div>
    </div>
  );
}
