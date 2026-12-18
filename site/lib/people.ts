import { teamName } from "./season";

export function badge(team: string) {
  const id = teamName(team).replaceAll(" ", "").toLowerCase();
  return (
    "/people/" +
    (id === "redbull" ? "redbullracing" : id === "haas" ? "haasf1team" : id) +
    ".webp"
  );
}

export function portrait(code: string) {
  return (
    "/people/" +
    code +
    (code === "HIR"
      ? ".jpg"
      : code === "LIN" || code === "CAM"
        ? ".webp"
        : ".png")
  );
}
export function car(team: string) {
  return badge(team).replace(".webp", "-car.webp");
}
