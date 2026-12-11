import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * The Duolingo streak on About (ADR 0023). The suite never calls Duolingo:
 * builds made with GITHUB_FIXTURES=1 read FIXTURE_STREAK in src/lib/duolingo.ts
 * (652 days since 2024-12-10). The number must never show without the credit
 * to the bot that keeps it alive.
 */
test.skip(process.env.GITHUB_FIXTURES !== "1", "needs a build made with GITHUB_FIXTURES=1");

test.describe("Duolingo streak", () => {
  test("shows under the languages with the bot's credit, linked to its project", async ({ page }) => {
    await page.goto("/en-us/about");
    const streak = page.locator("#duolingo-streak");
    await expect(streak).toContainText("652 days Duolingo streak");
    await expect(streak).toContainText("kept alive by a bot I built");
    await expect(streak.locator("time")).toHaveAttribute("datetime", "2024-12-10");

    await streak.getByRole("link", { name: "a bot I built" }).click();
    await expect(page).toHaveURL(/\/en-us\/projects\/duo-streak-daemon$/);
    await expect(page.getByRole("heading", { level: 1, name: "duo-streak-daemon" })).toBeVisible();
  });

  test("reads in Portuguese and passes axe", async ({ page }) => {
    await page.goto("/pt-br/about#duolingo-streak");
    const streak = page.locator("#duolingo-streak");
    await expect(streak).toContainText("652 dias de ofensiva no Duolingo");
    await expect(streak).toContainText("mantida por um bot que eu construí");
    const results = await new AxeBuilder({ page }).include("#duolingo-streak").analyze();
    expect(results.violations).toEqual([]);
  });
});
