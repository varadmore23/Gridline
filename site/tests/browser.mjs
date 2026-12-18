import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  for (const width of [1440, 390, 768, 1024, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 980 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(process.env.BASE_URL || "http://localhost:3000/telemetry", {
      waitUntil: "networkidle",
    });
    if (process.env.CAPTURE)
      await page.screenshot({
        path: "work/" + width + ".png",
        fullPage: true,
        caret: "initial",
      });
    console.log(width, await page.evaluate(() => document.body.scrollWidth));
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click({ timeout: 3000 });
    await click("Throttle");
    await click("Play");
    await page.waitForFunction(
      () =>
        parseFloat(document.querySelector("input[type=range]").value) > 2500,
      null,
      { timeout: 3000 },
    );
    await click("Pause");
    await click("Turn 3");
    assert.equal(
      await page
        .locator("output")
        .textContent()
        .then((t) => t.startsWith("1,082")),
      true,
    );
    const download = page.waitForEvent("download");
    await click("Export CSV");
    assert.match((await download).suggestedFilename(), /LEC-RUS.csv/);
    await click("Methodology");
    await page.keyboard.press("Escape");
    await page.getByLabel("Driver 1").selectOption("NOR");
    await page.waitForURL(/a=NOR/);
    await click("Swap drivers");
    await page.waitForURL(/a=RUS&b=NOR/);
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
