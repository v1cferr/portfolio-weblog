import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

/*
 * The home page (design gen-005): the hero's calls to action, the three case
 * studies, the hub index with the question field, and the proof line. The Ask panel itself is not asserted here: the buttons
 * only dispatch the shared `v1c:ask-open` event, so the tests listen for it.
 */

/** Records every v1c:ask-open event's detail on window.__asks. */
async function listenForAsk(page: Page) {
  await page.evaluate(() => {
    const target = window as unknown as { __asks: unknown[] };
    target.__asks = [];
    window.addEventListener("v1c:ask-open", (event) => {
      target.__asks.push((event as CustomEvent<unknown>).detail);
    });
  });
}

const asks = (page: Page) => page.evaluate(() => (window as unknown as { __asks: unknown[] }).__asks);

test.describe("home hero", () => {
  test("shows the owner's pronouns next to the handle, in the page's language", async ({ page }) => {
    await page.goto("/en-us");
    await expect(page.getByTestId("pronouns")).toHaveText("he/him");
    await page.goto("/pt-br");
    await expect(page.getByTestId("pronouns")).toHaveText("ele/dele");
  });

  test("has Ask, Contact and CV links, and no availability badge while the profile sets none", async ({ page }) => {
    await page.goto("/en-us");
    const hero = page.locator("main section").first();
    await expect(hero.getByRole("button", { name: "Ask my AI" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("href", /^mailto:/);
    await expect(hero.getByRole("link", { name: /^CV/ })).toHaveAttribute("href", "/en-us/cv");
    await expect(hero.locator("[data-availability]")).toHaveCount(0);
    // The social links stay, as a secondary row.
    await expect(hero.getByRole("list", { name: "Links" }).getByRole("listitem").first()).toBeVisible();
  });

  test("is localized", async ({ page }) => {
    await page.goto("/pt-br");
    const hero = page.locator("main section").first();
    await expect(hero.getByRole("button", { name: "Perguntar à minha IA" })).toBeVisible();
    await expect(hero.getByRole("link", { name: "Contato", exact: true })).toHaveAttribute("href", /^mailto:/);
    await expect(page.locator('section[aria-labelledby="hub"]').getByPlaceholder("Pergunte algo sobre mim…")).toBeVisible();
    await expect(page.locator('section[aria-labelledby="case-studies"]').getByRole("heading", { level: 2 })).toHaveText(
      "O que eu levei para produção"
    );
  });

  test("the Ask button opens the panel without a question", async ({ page }) => {
    await page.goto("/en-us");
    await listenForAsk(page);
    await page.locator("main section").first().getByRole("button", { name: "Ask my AI" }).click();
    expect(await asks(page)).toEqual([{}]);
  });

  test("the question field sends its question to the panel", async ({ page }) => {
    await page.goto("/en-us");
    await listenForAsk(page);
    // includeHidden: on phones the Ask sheet opens modal, hiding the page (and this field) from the accessibility tree.
    const field = page.getByRole("textbox", { name: "Ask a question about me", includeHidden: true });
    await field.fill("What am I working on?");
    await field.press("Enter");
    expect(await asks(page)).toEqual([{ question: "What am I working on?" }]);
    await expect(field).toHaveValue("");
  });
});

test.describe("case studies", () => {
  test("the first screen shows three case cards that lead to their full case study", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/en-us");
    const cards = page.locator('section[aria-labelledby="case-studies"] [data-case]');
    await expect(cards).toHaveCount(3);
    // The hero sentence and the three cards are inside the first screen, chips are gone.
    for (const card of await cards.all()) {
      const box = await card.boundingBox();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(720);
    }
    await expect(page.locator("[data-lead]")).toContainText("prototype to production");
    const first = cards.first();
    const id = await first.getAttribute("data-case");
    await expect(first.getByRole("link")).toHaveAttribute("href", `#case-${id ?? ""}`);
    await expect(page.locator(`#case-${id ?? ""}`)).toHaveCount(1);
  });

  test("each case study has the fields the content backs, and links to its project and the evals", async ({ page }) => {
    await page.goto("/en-us");
    const studies = page.locator("[data-case-study]");
    await expect(studies).toHaveCount(3);
    for (const study of await studies.all()) {
      const id = await study.getAttribute("data-case-study");
      for (const field of ["problem", "approach", "decisions"]) await expect(study.locator(`[data-field=${field}]`)).toHaveCount(1);
      await expect(study.getByRole("link", { name: "The full project page" })).toHaveAttribute("href", `/en-us/projects/${id ?? ""}`);
      await expect(study.getByRole("link", { name: "How I evaluate it" })).toHaveAttribute("href", `/en-us/evals#${id ?? ""}`);
    }
  });

  test("the system diagram is native disclosure: keyboard opens a step, no script needed", async ({ page }) => {
    await page.goto("/en-us");
    const diagram = page.locator("[data-diagram]");
    await expect(diagram).toHaveCount(1);
    await expect(diagram.locator("[data-stage]")).toHaveCount(3);
    const node = diagram.locator("details").first();
    await node.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(node).toHaveAttribute("open", "");
  });

  test("the take switch swaps only the token set", async ({ page }) => {
    await page.goto("/en-us");
    const root = page.locator("[data-home-take]");
    await expect(root).toHaveAttribute("data-home-take", "notebook");
    await page.locator("[data-take-switch]").getByRole("button", { name: "C · Riso" }).click();
    await expect(root).toHaveAttribute("data-home-take", "riso");
    await page.goto("/en-us?take=blueprint");
    await expect(root).toHaveAttribute("data-home-take", "blueprint");
  });
});

test.describe("hub index", () => {
  test("each row leads to its pages", async ({ page }) => {
    await page.goto("/en-us");
    const hub = page.locator('section[aria-labelledby="hub"]');
    await expect(hub.locator("[data-hub=career]").getByRole("link", { name: "Career" })).toHaveAttribute("href", "/en-us/career");
    await expect(hub.locator("[data-hub=projects]").getByRole("link")).toHaveAttribute("href", "/en-us/projects");
    await expect(hub.locator("[data-hub=studies]").getByRole("link")).toHaveAttribute("href", "/en-us/education");
    await expect(hub.locator("[data-hub=weblog]").getByRole("link", { name: "See all" })).toHaveAttribute("href", "/en-us/weblog");
    await expect(hub.locator("[data-hub=decisions]").getByRole("link", { name: "Decision log" })).toHaveAttribute(
      "href",
      "/en-us/decisions"
    );
    const contact = hub.locator("[data-hub=contact]");
    await expect(contact.getByRole("link", { name: "Email me" })).toHaveAttribute("href", /^mailto:/);
    await expect(contact.getByRole("link", { name: "CV" })).toHaveAttribute("href", "/en-us/cv");
    await listenForAsk(page);
    await contact.getByRole("button", { name: "Open the chat" }).click();
    await expect(page.getByRole("dialog", { name: "Ask about my work" })).toBeVisible();
    await page.keyboard.press("Escape");
    expect(await asks(page)).toEqual([{}]);
  });
});

test.describe("evals and llms.txt", () => {
  test("the evals page has a section per case study and the chat's counted eval set", async ({ page }) => {
    await page.goto("/en-us/evals");
    await expect(page.getByRole("heading", { level: 1, name: "Evals" })).toBeVisible();
    await expect(page.locator("[data-evals]")).toHaveCount(4);
    await expect(page.locator("[data-evals=profile-chat] [data-group=questions] dt")).toHaveText(/^\d+ cases?$/);
  });

  test("/llms.txt is a short Markdown map with the case studies", async ({ request }) => {
    const response = await request.get("/llms.txt");
    expect(response.ok()).toBe(true);
    const text = await response.text();
    expect(text.startsWith("# Victor Ferreira")).toBe(true);
    expect(text).toContain("## Case studies");
    expect(text).toContain("/en-us/evals");
  });
});

test.describe("proof line", () => {
  test("links each logo to its job page", async ({ page }) => {
    await page.goto("/en-us");
    const logos = page.getByRole("list", { name: "Where I've worked" }).getByRole("link");
    expect(await logos.count()).toBeGreaterThanOrEqual(1);
    for (const logo of await logos.all()) {
      await expect(logo).toHaveAttribute("href", /^\/en-us\/career\/[a-z0-9-]+$/);
      await expect(logo).toHaveAccessibleName(/\S/);
    }
  });

  test("its facts match the content", async ({ page }) => {
    await page.goto("/en-us");
    const facts = page.getByRole("list", { name: "Facts from this site's content" });
    await expect(facts.locator('[data-fact="since"]')).toHaveText(/^working since \d{4}$/);

    // The decision count matches the decisions page's list.
    const projects = Number((await facts.locator('[data-fact="projects"]').textContent())?.match(/\d+/)?.[0]);
    const decisions = Number((await facts.locator('[data-fact="decisions"]').textContent())?.match(/\d+/)?.[0]);
    await page.goto("/en-us/decisions");
    const records = await page
      .locator('main a[href^="/en-us/decisions/"]')
      .evaluateAll((links) => new Set(links.map((link) => link.getAttribute("href")).filter((href) => /\/\d{4}$/.test(href ?? ""))).size);
    expect(records).toBe(decisions);
    expect(projects).toBeGreaterThan(0);

    await page.goto("/en-us");
    await expect(facts.getByRole("link", { name: "How this site was made" })).toHaveAttribute(
      "href",
      "/en-us/weblog/how-this-site-is-built"
    );
  });
});

test.describe("home layout", () => {
  test("keeps the section order", async ({ page }) => {
    await page.goto("/en-us");
    const order = await page
      .locator("main section")
      .evaluateAll((sections) => sections.map((s) => s.getAttribute("aria-labelledby") ?? s.getAttribute("aria-label")));
    // Hero first (no label), then the case studies, the hub, the proof line, now and studies.
    const expected = ["case-studies", "case-studies-full", "hub", "At a glance", "now", "studying", "credentials"];
    expect(order.slice(1).filter((id) => expected.includes(id ?? ""))).toEqual(expected);
    expect(order).not.toContain("trajectory");
    expect(order).not.toContain("focus");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`has no serious accessibility violations (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/en-us", { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }

  test("fits a 360 px screen without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/en-us", { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("still paints the avatar early: a priority image, not lazy", async ({ page }) => {
    await page.goto("/en-us");
    const photo = page.locator("[data-avatar]").getByRole("img", { name: "Victor Ferreira" });
    // next/image's priority: a preload in the head, and an eager image.
    await expect(page.locator('head link[rel="preload"][as="image"][imagesrcset*="hero.jpg"]')).toHaveCount(1);
    await expect(photo).not.toHaveAttribute("loading", "lazy");
  });
});

test.describe("hero social links", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`show brand colours, not the muted grey (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/en-us");
      const row = page.locator("main section").first().getByRole("list", { name: "Links" });
      const colour = (name: string) =>
        row
          .getByRole("link", { name: new RegExp(`^${name}`) })
          .locator("svg")
          .evaluate((svg) => getComputedStyle(svg).color);
      const muted = await page.evaluate(() => {
        const probe = document.createElement("span");
        probe.style.color = "var(--muted-foreground)";
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      });
      const linkedIn = await colour("LinkedIn");
      expect(linkedIn).not.toBe(muted);
      // Links without a brand colour (email) take the accent.
      expect(await colour("Email")).not.toBe(muted);
      // The footer's row stays quiet.
      const footer = page
        .getByRole("contentinfo")
        .getByRole("link", { name: /^LinkedIn/ })
        .locator("svg");
      expect(await footer.evaluate((svg) => getComputedStyle(svg).color)).toBe(muted);
    });
  }
});
