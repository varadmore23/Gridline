import data from "./data/results.json";
export const { drivers, teams, races, updated } = data;
export type Race = (typeof races)[number];
export const driver = (code: string) => drivers.find((d) => d.code === code);
export const teamName = (name: string) =>
  name.replace(/ F1 Team$/, "").replace(/^RB$/, "Racing Bulls");
export const teamUrl = (team: string) =>
  "/teams/" +
  encodeURIComponent(teamName(team).toLowerCase().replaceAll(" ", "-"));
export const color = (team: string) =>
  (
    ({
      Mercedes: "#35ddc7",
      Ferrari: "#ff4153",
      McLaren: "#ff972c",
      "Red Bull": "#5481ff",
      "Racing Bulls": "#9dacf8",
      Audi: "#ed675d",
      Alpine: "#f198c9",
      "Aston Martin": "#2bb695",
      Williams: "#399dff",
      Haas: "#b5bcc7",
      Cadillac: "#d6c5aa",
    }) as Record<string, string>
  )[teamName(team)] ?? "#ddd";
export const stamp = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const pad = (n: number) => String(n).padStart(2, "0");
export const fast = (race: Race) =>
  race.results.find((d) => d.fastestRank === 1);
export const countries =
  "au cn jp us ca mc es at gb be hu nl it es az my sg us mx br us qa ae".split(
    " ",
  );
export const national: Record<string, string> = {
  Italian: "it",
  Dutch: "nl",
  British: "gb",
  Monegasque: "mc",
  Australian: "au",
  French: "fr",
  "New Zealander": "nz",
  Argentine: "ar",
  Brazilian: "br",
  German: "de",
  Spanish: "es",
  Thai: "th",
  Japanese: "jp",
  Canadian: "ca",
  Finnish: "fi",
  Mexican: "mx",
};
