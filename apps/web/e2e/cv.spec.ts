import { expect, test } from "@playwright/test";

test.describe("CV page", () => {
  test("opens and downloads the PDF, and points to the same story on the site", async ({ page, request }) => {
    await page.goto("/en-us/cv");
    await expect(page.getByRole("heading", { level: 1, name: "CV" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open PDF" })).toHaveAttribute("href", "/cv/victor-ferreira.pdf");
    await expect(page.getByRole("link", { name: "Download" })).toHaveAttribute("download", "");
    const onTheSite = page.getByRole("region", { name: "Also on the site" });
    await expect(onTheSite.getByRole("link")).toHaveCount(3);

    const pdf = await request.get("/cv/victor-ferreira.pdf");
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
  });

  test("is in Portuguese on the pt-br route", async ({ page }) => {
    await page.goto("/pt-br/cv");
    await expect(page.getByRole("heading", { level: 1, name: "Currículo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Baixar" })).toBeVisible();
  });
});
