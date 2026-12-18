"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
export default function Lights() {
  const [active, set] = useState(false);
  const path = usePathname();
  useEffect(() => {
    if (path !== "/" || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    try {
      if (sessionStorage.getItem("gridline-start")) return;
      sessionStorage.setItem("gridline-start", "1");
    } catch {}
    set(true);
    const timer = setTimeout(() => set(false), 6550);
    function skip(e: KeyboardEvent) {
      if (["Escape", "Enter", " ", "Tab"].includes(e.key)) set(false);
    }
    addEventListener("keydown", skip);
    return () => {
      clearTimeout(timer);
      removeEventListener("keydown", skip);
      set(false);
    };
  }, [path]);
  if (!active) return null;
  return (
    <button
      className="launch"
      onClick={() => set(false)}
      aria-label="Skip starting lights"
    >
      <strong>GRIDLINE</strong>
      <span className="gantry" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} style={{ animationDelay: 500 + i * 1000 + "ms" }} />
        ))}
      </span>
      <small>Skip intro ↗</small>
    </button>
  );
}
