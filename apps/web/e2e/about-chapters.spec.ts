import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * The About page in five chapters (2026-12-10): an index beside them on wide
 * screens, a dated "Now" card, and every profile link grouped by why someone
 * would follow it.
 */
test.describe("about chapters", () => {
  test("opens with the summary and lists the five chapters in order", async ({ page }) => {
    await page.goto("/en-us/about");
    await expect(page.getByTestId("about-summary")).toContainText("I take AI from prototype to production");
    const chapters = await page.getByRole("main").getByRole("heading", { level: 2 }).allTextContents();
    expect(chapters.map((text) => text.trim())).toEqual(["Who I am", "Now", "Path and education", "Recommendations", "Outside work"]);
  });

  test("the index links every chapter and marks the one being read", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en-us/about");
    const toc = page.getByTestId("about-toc");
    await expect(toc.getByRole("link")).toHaveText(["Who I am", "Now", "Path and education", "Recommendations", "Outside work"]);
    await toc.getByRole("link", { name: "Outside work" }).click();
    await expect(page).toHaveURL(/#personal$/);
    await expect(toc.getByRole("link", { name: "Outside work" })).toHaveAttribute("aria-current", "location");
  });

  test("on a phone the index is a disclosure at the top", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en-us/about");
    await expect(page.getByTestId("about-toc")).toBeHidden();
    const mobile = page.getByTestId("about-toc-mobile");
    await mobile.getByRole("button", { name: "On this page" }).click();
    await expect(mobile.getByRole("link", { name: "Now" })).toBeVisible();
  });

  test("the Now card says when it was last updated", async ({ page }) => {
    await page.goto("/pt-br/about");
    await expect(page.getByTestId("about-now-updated")).toHaveText(/^Atualizado em .+\d{4}$/);
    await expect(page.getByTestId("about-now-updated").locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
  });

  test("every profile link appears once, grouped, and profiles carry rel=me", async ({ page }) => {
    await page.goto("/en-us/about");
    const groups = page.getByTestId("link-groups");
    await expect(groups.locator("dt")).toHaveText(["Code", "Writing and video", "Social", "Credentials and study", "Other", "Contact"]);
    const hrefs = await groups.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain("https://github.com/v1cferr");
    expect(hrefs).toContain("https://orcid.org/0009-0000-4178-1964");
    for (const link of await groups.locator('a[href^="https"]').all()) await expect(link).toHaveAttribute("rel", /\bme\b/);
  });

  test("old deep links still land on their sections", async ({ page }) => {
    for (const id of [
      "now",
      "stack",
      "languages",
      "trajectory",
      "credentials",
      "volunteering",
      "numbers",
      "quotes",
      "curiosities",
      "elsewhere",
    ]) {
      // A fresh load each time, as a shared link arrives (a same-page hash change is a different path).
      await page.goto("about:blank");
      await page.goto(`/en-us/about#${id}`);
      await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
    }
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`has no accessibility violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("/en-us/about");
      const results = await new AxeBuilder({ page }).include("main").analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test("fits a 360px phone without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/pt-br/about");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the trajectory shows every organization's name whole, never cut off", async ({ page }) => {
    await page.goto("/pt-br/about");
    const cut = await page
      .locator("#trajectory [data-organization-name]")
      .evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.textContent));
    expect(cut).toEqual([]);
  });
});
