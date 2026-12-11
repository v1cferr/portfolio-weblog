import { expect, test } from "@playwright/test";

/*
 * Every section heading carries its icon in a chip (ADR 0007, 2026-12-11), on
 * the pages that list sections and on the detail pages.
 */
const PAGES = [
  "/en-us",
  "/en-us/about",
  "/en-us/career/xmart-solutions-2024",
  "/en-us/projects/portfolio-weblog",
  "/en-us/setup",
  "/en-us/now",
  "/en-us/education",
  "/en-us/wow",
];

test.describe("icon system", () => {
  for (const path of PAGES) {
    test(`${path}: every section heading has a chip icon`, async ({ page }) => {
      await page.goto(path);
      const headings = page.getByRole("main").locator("[data-section-heading]");
      expect(await headings.count()).toBeGreaterThan(0);
      for (const heading of await headings.all()) {
        const text = (await heading.textContent())?.trim();
        await expect(heading.locator("[data-icon-chip]"), `${path}: ${text}`).toHaveCount(1);
      }
    });
  }

  test("footer groups and links carry their icons", async ({ page }) => {
    await page.goto("/en-us/about");
    const footer = page.getByRole("contentinfo");
    for (const name of ["Follow along", "Behind the scenes"]) {
      const group = footer.getByRole("navigation", { name });
      await expect(group.locator("p svg")).toHaveCount(1);
      for (const link of await group.getByRole("link").all()) await expect(link.locator("svg")).toHaveCount(1);
    }
  });
});
