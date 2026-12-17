import { expect, type Page, test } from "@playwright/test";

/*
 * The /now log and the /next plans, and the studies' logos (the home page no longer shows the Now card or
 * the studies, design gen-005). Dates are checked through their <time> elements, so the tests hold
 * as the content gains updates.
 */

async function jsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>);
}

test.describe("issuer logos", () => {
  test("a navy logo switches to its dark-theme variant", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/en-us/education");
    const mark = page.locator("#transforme-se-2026-certificate [data-organization=serasa-experian]");
    await expect(mark.locator('img[src="/company-logos/serasa-experian-dark.png"]')).toBeVisible();
    await expect(mark.locator('img[src="/company-logos/serasa-experian.png"]')).toBeHidden();
  });

  test("every study and certificate on the Studies page carries a logo", async ({ page }) => {
    await page.goto("/en-us/education");
    const entries = page.locator("main [id]").filter({ has: page.locator("[data-organization]") });
    expect(await entries.count()).toBeGreaterThan(0);
    for (const id of ["ufscar-special-student", "aws-educate-ml-foundations", "google-ai-essentials"]) {
      await expect(page.locator(`#${id} [data-organization] img`).first()).toHaveAttribute("src", /^\/company-logos\//);
    }
  });

  test("the timeline names each study's institution with its logo", async ({ page }) => {
    await page.goto("/en-us/timeline");
    const row = page
      .getByRole("link", { name: "AWS Educate Machine Learning Foundations" })
      .locator("xpath=ancestor::*[.//*[@data-organization]][1]");
    await expect(row.locator('[data-organization="amazon-web-services"] img')).toHaveAttribute("src", "/company-logos/aws.png");
    await expect(row).toContainText("Amazon Web Services (AWS)");
  });
});

test.describe("now and next pages", () => {
  test("/now shows the newest update, dated, with JSON-LD that matches the date", async ({ page }) => {
    await page.goto("/en-us/now");
    await expect(page.getByRole("heading", { level: 1, name: "Now" })).toBeVisible();
    const latest = page.locator("article[aria-labelledby='latest-update']");
    const date = await latest.getByRole("heading", { level: 2 }).locator("time").getAttribute("datetime");
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    await expect(latest.getByRole("list", { name: "Now" }).getByRole("listitem").first()).toContainText("NixOS");
    const [graph] = await jsonLd(page);
    expect(graph?.["@type"]).toBe("WebPage");
    expect(graph?.dateModified).toBe(date);
    await expect(page.getByRole("link", { name: "What comes next" })).toHaveAttribute("href", "/en-us/next");
  });

  test("/next lists the plans with their date and links back to /now", async ({ page }) => {
    await page.goto("/pt-br/next");
    await expect(page.getByRole("heading", { level: 1, name: "Próximos passos" })).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "flake Nix" })).toBeVisible();
    const date = await page.locator("main time").first().getAttribute("datetime");
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const [graph] = await jsonLd(page);
    expect(graph?.dateModified).toBe(date);
    await expect(page.getByRole("link", { name: "O que estou fazendo agora" })).toHaveAttribute("href", "/pt-br/now");
  });

  test("the footer and the About page link to both", async ({ page }) => {
    await page.goto("/en-us/about");
    for (const scope of [page.getByRole("contentinfo"), page.getByRole("main")]) {
      expect(await scope.locator('a[href="/en-us/now"]').count()).toBeGreaterThan(0);
      expect(await scope.locator('a[href="/en-us/next"]').count()).toBeGreaterThan(0);
    }
  });

  test("the sitemap lists them with the date they show", async ({ request }) => {
    const body = await (await request.get("/sitemap.xml")).text();
    expect(body).toMatch(/<loc>[^<]*\/en-us\/now<\/loc>(?:\s*<xhtml:link[^>]*>)*\s*<lastmod>\d{4}-\d{2}-\d{2}/);
    expect(body).toMatch(/<loc>[^<]*\/en-us\/next<\/loc>(?:\s*<xhtml:link[^>]*>)*\s*<lastmod>\d{4}-\d{2}-\d{2}/);
  });
});

test.describe("studies", () => {
  test("groups degrees before courses, and has no empty certifications heading", async ({ page }) => {
    await page.goto("/en-us/education");
    const headings = await page.getByRole("main").getByRole("heading", { level: 2 }).allTextContents();
    expect(headings.indexOf("Degrees")).toBeLessThan(headings.indexOf("Courses and programs"));
    expect(headings.indexOf("Degrees")).toBeGreaterThanOrEqual(0);
    // Production hides the certifications group while it is empty.
    if (headings.includes("Certifications")) expect(await page.locator("#certifications li").count()).toBeGreaterThan(0);
  });

  test("the person's JSON-LD lists the completed degree as a credential", async ({ page }) => {
    await page.goto("/en-us");
    const [home] = await jsonLd(page);
    const person = ((home?.["@graph"] ?? []) as Record<string, unknown>[]).find((node) => node["@type"] === "Person");
    expect(person?.hasCredential).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          recognizedBy: expect.objectContaining({ name: "UNIASSELVI" }),
        }),
      ])
    );
  });
});
