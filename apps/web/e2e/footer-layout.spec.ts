import { expect, test } from "@playwright/test";

/*
 * The footer groups its links under two named navigation landmarks, keeps the
 * profile icons on one row and ends with a way back to the top.
 */
test.describe("footer layout", () => {
  test("links sit in two named groups", async ({ page }) => {
    await page.goto("/en-us/about");
    const footer = page.getByRole("contentinfo");
    const follow = footer.getByRole("navigation", { name: "Follow along" });
    const behind = footer.getByRole("navigation", { name: "Behind the scenes" });
    await expect(follow.getByRole("link")).toHaveText(["Now", "Next", "RSS"]);
    await expect(behind.getByRole("link", { name: "How this site is built" })).toBeVisible();
    await expect(behind.getByRole("link", { name: "Decisions" })).toBeVisible();
    await expect(behind.getByRole("link", { name: "Setup" })).toBeVisible();
  });

  test("text links are at least 24px tall", async ({ page }) => {
    await page.goto("/en-us/about");
    const links = page.getByRole("contentinfo").getByRole("navigation").getByRole("link");
    for (const box of await links.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) {
      expect(box).toBeGreaterThanOrEqual(24);
    }
  });

  test("the profile icons stay on one row", async ({ page }) => {
    await page.goto("/en-us/about");
    const tops = await page
      .getByRole("contentinfo")
      .getByRole("list", { name: "Elsewhere" })
      .getByRole("listitem")
      .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
  });

  test("back to top returns to the start of the page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en-us/about");
    const top = page.getByRole("contentinfo").getByRole("link", { name: "Back to top" });
    await top.scrollIntoViewIfNeeded();
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  });
});
