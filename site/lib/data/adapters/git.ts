import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { memo } from "../../cache/memo";
import { code, lapNumber, revision } from "../schemas";

const execute = promisify(execFile);

export function gitSource(directory: string, hash: string) {
  const rev = revision.parse(hash);
  async function git(...args: string[]) {
    const {stdout} = await execute("git", ["-C", directory, ...args], {
      maxBuffer: 16 * 1024 * 1024, timeout: 60_000, encoding: "utf8",
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
    return stdout;
  }
  const load = memo<unknown>(async path => {
    try {
      return JSON.parse(await git("show", rev + ":" + path));
    } catch (cause) {
      throw new Error(`Cannot read ${path} at ${rev}. Check the pinned clone and network.`, { cause });
    }
  });
  const sessions = memo(async () => {
    const files = await git("ls-tree", "-rz", "--name-only", rev);
    return files.split("\0").flatMap(path => {
      const match = /^([^/]+ Grand Prix)\/([^/]+)\/session_info\.json$/.exec(path);
      return match ? [{event: match[1], session: match[2]}] : [];
    });
  });
  return {
    revision: rev,
    discover: () => sessions(rev),
    async session(event: string, session: string) {
      if (!(await sessions(rev)).some(s => s.event === event && s.session === session))
        throw new Error("Unknown session");
      const base = event + "/" + session;
      return {
        corners: () => load(base + "/corners.json"),
        drivers: () => load(base + "/drivers.json"),
        timings: () => load(base + "/session_laptimes.json"),
        telemetry: (driver: string, lap: number) =>
          load(base + "/" + code.parse(driver) + "/" + lapNumber.parse(lap) + "_tel.json"),
      };
    },
  };
}
