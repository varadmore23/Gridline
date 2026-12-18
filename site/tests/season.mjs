import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const base = process.env.BASE_URL || "http://localhost:3000";
try {
  for (const width of [1440, 390, 320, 1024]) {
    const p = await b.newPage({
      viewport: { width, height: 930 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 250));
    });
    async function visit(url) {
      const res = await p.goto(base + url, { waitUntil: "networkidle" });
      assert.equal(res.status(), 200);
      if (process.env.CAPTURE)
        await p.screenshot({
          path: "work/d" + width + url.replaceAll("/", "_") + ".png",
          fullPage: true,
          caret: "initial",
        });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        url + " overflow",
      );
      assert.deepEqual(errors, []);
    }
    await visit("/");
    await p.getByRole("button", { name: "Qualifying", exact: true }).click();
    await p
      .locator(".pod a")
      .first()
      .getByText(/Hadjar/)
      .waitFor();
    assert.equal(await p.locator(".boards").count(), 0);
    await p.getByRole("button", { name: "Search", exact: true }).click();
    await p.getByLabel("Search Gridline").fill("verstappen");
    await p.locator("dialog a").click();
    await p.waitForURL("**/drivers/VER");
    if (width >= 390 && width !== 1024) {
      await visit("/races/2");
      await p.getByText("Sprint", { exact: true }).click();
      await p.waitForURL("**/races/2?session=Sprint");
      await visit("/circuits/23");
      await p.getByRole("button", { name: "2D", exact: true }).click();
      await p
        .getByRole("button", { name: /^Turn 3(?: |$)/ })
        .first()
        .press("Enter");
      await visit("/circuits");
      assert.equal(
        await p.locator('aside[aria-label="Circuit directory"] a').count(),
        23,
      );
      await visit("/standings");
      await p.getByRole("link", { name: "Constructors", exact: true }).click();
      await p.waitForURL("**/standings?view=teams");
      await p.locator(".gridOrder li:nth-child(11)").waitFor();
      await visit("/races/1?session=Practice%201");
      assert.match(
        await p.locator("tbody").first().innerText(),
        /1:\d\d\.\d{3}/,
      );
      for (const view of ["strategy", "passes", "pace", "position"])
        await visit("/races/1?session=Race&view=" + view);
      await visit("/races/21?session=Practice%201");
      await p.getByText(/No eligible lap times/).waitFor();
      for (const url of [
        "/drivers",
        "/teams",
        "/drivers/HAM",
        "/teams/mclaren",
        "/races",
        "/methodology",
        "/telemetry",
      ])
        await visit(url);
    }
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
