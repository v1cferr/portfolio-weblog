import { expect, test } from "@playwright/test";

/*
 * "Alive but elegant" motion (ADR 0007, 2026-12-11): animated nav icons,
 * numbers that count once, a sliding index marker and About's reading
 * progress. Reduced motion keeps every final state, still.
 */
test.describe("motion polish", () => {
  test("nav icons and the hero's buttons carry their gestures", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en-us");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Weblog" }).locator("svg.icon-write")).toHaveCount(1);
    await expect(nav.getByRole("link", { name: "Career" }).locator("svg.icon-wiggle")).toHaveCount(1);
    await expect(page.getByTestId("ask-launcher").locator("svg.icon-spin")).toHaveCount(1);
  });

  test("a hovered nav icon plays its animation, and not with reduced motion", async ({ page, hasTouch }) => {
    test.skip(hasTouch, "touch screens have no hover; the gesture plays on keyboard focus instead");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en-us");
    const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Weblog" });
    await link.hover();
    expect(await link.locator("svg").evaluate((svg) => getComputedStyle(svg).animationName)).toBe("icon-write");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.mouse.move(0, 0);
    await link.hover();
    expect(await link.locator("svg").evaluate((svg) => getComputedStyle(svg).animationName)).toBe("none");
  });

  test("the About numbers count up to their values when they scroll in", async ({ page }) => {
    await page.goto("/en-us/about");
    const numbers = page.getByTestId("about-numbers").locator("[data-count-up]");
    await page.getByTestId("about-numbers").scrollIntoViewIfNeeded();
    for (const number of await numbers.all()) {
      const target = await number.getAttribute("data-count-up");
      await expect(number).toHaveText(target ?? "");
    }
  });

  test("with reduced motion the numbers show their values at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en-us/about");
    for (const number of await page.getByTestId("about-numbers").locator("[data-count-up]").all())
      await expect(number).toHaveText((await number.getAttribute("data-count-up")) ?? "");
  });

  test("the index marker follows the chapter being read", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en-us/about#personal");
    const toc = page.getByTestId("about-toc");
    await expect(toc.getByRole("link", { name: "Outside work" })).toHaveAttribute("aria-current", "location");
    await expect(toc.locator("[data-toc-marker]")).toHaveCount(1);
    const marker = await toc.locator("[data-toc-marker]").boundingBox();
    const link = await toc.getByRole("link", { name: "Outside work" }).boundingBox();
    expect(marker && link && Math.abs(marker.y - link.y)).toBeLessThan(12);
  });

  test("the Setup photo tabs have one pill that moves to the chosen tab", async ({ page }) => {
    await page.goto("/en-us/setup");
    const tabs = page.getByRole("tablist").last();
    const triggers = tabs.getByRole("tab");
    test.skip((await triggers.count()) < 2, "only one photo tab");
    await expect(tabs.locator("[data-tab-pill]")).toHaveCount(1);
    await triggers.nth(1).click();
    await expect(triggers.nth(1).locator("[data-tab-pill]")).toHaveCount(1);
    await expect(tabs.locator("[data-tab-pill]")).toHaveCount(1);
  });

  test("About shows a reading progress bar that fills with the page", async ({ page }) => {
    await page.goto("/en-us/about");
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await expect(page.getByTestId("reading-progress")).toHaveAttribute("data-progress", /^(0\.9\d|1\.00)$/);
  });
});
