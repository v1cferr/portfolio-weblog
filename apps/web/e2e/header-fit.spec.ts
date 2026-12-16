import { expect, type Page, test } from "@playwright/test";

/*
 * Every control of the header stays inside its glass pill. The pill is capped
 * at max-w-6xl and its controls do not shrink, so on wide screens with the
 * Portuguese labels (the longest) the theme toggle used to sit past the
 * rounded edge. Measured with the chat closed and open, since the open dock
 * changes the page (not the header) and was part of the report.
 */

const WIDTHS = [360, 412, 768, 1024, 1180, 1280, 1440, 1536, 1836];

async function controlsOutside(page: Page) {
  return page.evaluate(() => {
    const pill = document.querySelector("header .glass-float")?.getBoundingClientRect();
    if (pill === undefined) return ["no pill"];
    return [...document.querySelectorAll<HTMLElement>("header .glass-float a, header .glass-float button")]
      .filter((element) => element.offsetParent !== null)
      .map((element) => ({
        name: element.getAttribute("aria-label") ?? element.textContent?.trim() ?? "",
        box: element.getBoundingClientRect(),
      }))
      .filter(({ box }) => box.width > 1 && (box.left < pill.left - 0.5 || box.right > pill.right + 0.5))
      .map(
        ({ name, box }) =>
          `${name} (${String(Math.round(box.left))}–${String(Math.round(box.right))}, pill ${String(Math.round(pill.left))}–${String(Math.round(pill.right))})`
      );
  });
}

for (const locale of ["pt-br", "en-us"] as const) {
  test.describe(`header fits its pill (${locale})`, () => {
    test.skip(({ isMobile }) => isMobile, "the widths are set explicitly; one project is enough");

    for (const width of WIDTHS) {
      test(`at ${String(width)}px, chat closed and open`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${locale}`);
        await expect(page.getByTestId("ask-launcher")).toHaveAttribute("data-ready", "");
        expect(await controlsOutside(page)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

        await page.getByTestId("ask-launcher").click();
        await expect(page.locator("#ask-dock")).toBeVisible();
        expect(await controlsOutside(page)).toEqual([]);
      });
    }
  });
}
