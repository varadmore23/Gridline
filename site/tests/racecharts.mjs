import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const base = process.env.BASE_URL || "http://localhost:3000";
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 850 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const [view, control] of [
    ["position", "Race progression lap"],
    ["pace", "Tyre analysis lap"],
  ]) {
    await p.goto(base + "/races/1?session=Race&view=" + view, {
      waitUntil: "networkidle",
    });
    const slider = p.getByLabel(control, { exact: true });
    await slider.press("Home");
    await slider.press("ArrowRight");
    assert.equal(await slider.inputValue(), "2");
  }
  await p.goto(base + "/races/1?session=Race&view=passes", {
    waitUntil: "networkidle",
  });
  const driver = p.getByLabel("Filter passes by driver");
  const initial = await driver.inputValue();
  await driver.selectOption({ index: 1 });
  assert.notEqual(await driver.inputValue(), initial);
  await p.getByLabel("Reset pass filters").click();
  assert.equal(await driver.inputValue(), initial);
  await p.goto(base + "/races/1?session=Race&view=strategy");
  await p.locator("details summary").first().click();
  assert.equal(await p.locator("details[open]").count(), 1);
  await p.goto(base + "/standings?view=teams");
  const logos = p.locator(".gridHead.logo img");
  assert.equal(await logos.count(), 11);
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded();
    await logo.evaluate((img) => img.decode());
  }
  assert.deepEqual(errors, []);
  console.log("Race controls and team marks passed");
} finally {
  await browser.close();
}
