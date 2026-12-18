import { badge } from "./people";
export function mark(team: string) {
  return badge(team).replace("/people/", "/marks/");
}
