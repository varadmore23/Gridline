"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Search, X, Menu, ChevronRight, Activity } from "lucide-react";
export const links = [
  ["Dashboard", "/"],
  ["Race weekends", "/races"],
  ["Circuits", "/circuits"],
  ["Standings", "/standings"],
  ["Drivers", "/drivers"],
  ["Teams", "/teams"],
  ["Telemetry", "/telemetry"],
];
export default function Header({ items }: { items: string[][] }) {
  const path = usePathname();
  const box = useRef<HTMLDialogElement>(null);
  const [q, query] = useState(""),
    [menu, toggle] = useState(false);
  const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const term = normalize(q);
  const results = (term ? [...links, ...items] : links)
    .filter(([title]) => normalize(title).includes(term))
    .sort(([a], [b]) => Number(normalize(b).startsWith(term)) - Number(normalize(a).startsWith(term)))
    .slice(0, 16);
  function close() {
    box.current?.close();
    toggle(false);
  }
  useEffect(() => close(), [path]);
  function open() {
    query("");
    box.current?.showModal();
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <header className="mast">
      <div className="wrap bar">
        <Link href="/" className="brand">
          <svg viewBox="0 0 40 32" width="38" height="32">
            <path
              fill="#ff354e"
              d="M12 3H40L35 11H16L10 21H24L26 18H17L20 13H34L25 29H0Z"
            />
          </svg>
          GRIDLINE
        </Link>
        <nav className={menu ? "opened" : ""}>
          {links.map(([label, url]) => (
            <Link
              key={url}
              onClick={close}
              href={url}
              aria-current={
                path === url || path.startsWith(url + "/") ? "page" : undefined
              }
            >
              {url === "/telemetry" && <Activity />}
              {label}
            </Link>
          ))}
        </nav>
        <button className="finder" onClick={open} aria-label="Search">
          <Search />
          <span>Search</span>
          <kbd>⌘ K</kbd>
        </button>
        <Link className="guide" href="/methodology" aria-label="Methodology">
          ?
        </Link>
        <button
          className="burger"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <dialog ref={box} aria-label="Site search" className="searchbox" onKeyDown={e => {
          const rows = Array.from(e.currentTarget.querySelectorAll("a"));
          const i = rows.indexOf(document.activeElement as HTMLAnchorElement);
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && rows.length) {
            e.preventDefault();
            rows[(i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length].focus();
          } else if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            rows[0]?.click();
          }
        }}>
          <div>
            <Search />
            <input autoFocus
              aria-label="Search Gridline"
              placeholder="Find a race, circuit, driver or team"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
            <button onClick={() => box.current?.close()} aria-label="Close">
              <X />
            </button>
          </div>
          {results
            .map(([s, url]) => (
              <Link href={url} key={url} prefetch={false} onClick={close}>
                <span>{s}</span><small>{url.split("/")[2] ? url.split("/")[1] : "Page"}</small>
                <ChevronRight />
              </Link>
            ))}
          <p>No matching results</p>
        </dialog>
      </div>
    </header>
  );
}
