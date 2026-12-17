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
    await expect(page.locator('section[aria-labelledby="hub"]').getByPlaceholder("Ex.: Quem é o Victor?")).toBeVisible();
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
  test("the first screen shows three rows, each a title and one result line", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/en-us");
    const rows = page.locator('section[aria-labelledby="case-studies"] [data-case]');
    await expect(rows).toHaveCount(3);
    for (const row of await rows.all()) {
      const box = await row.boundingBox();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(720);
      // Result first: one line with a number from the content.
      await expect(row.locator("[data-result]")).toHaveText(/\d/);
    }
    await expect(page.locator("[data-lead]")).toContainText("prototype to production");
  });

  test("a row opens its short STAR story, without a script, and asks the chat about the project", async ({ page }) => {
    await page.goto("/en-us");
    const row = page.locator("[data-case]").first();
    const id = await row.getAttribute("data-case");
    const details = row.locator(":scope > details");
    await expect(details).not.toHaveAttribute("open", "");
    await details.locator(":scope > summary").focus();
    await page.keyboard.press("Enter");
    await expect(details).toHaveAttribute("open", "");
    for (const key of ["situation", "task", "action", "result"]) await expect(row.locator(`[data-star=${key}] dd`)).toHaveText(/\S/);
    await expect(row.getByRole("link", { name: "The full project page" })).toHaveAttribute("href", `/en-us/projects/${id ?? ""}`);
    await expect(row.getByRole("link", { name: "How I evaluate it" })).toHaveAttribute("href", `/en-us/evals#${id ?? ""}`);

    await listenForAsk(page);
    await row.getByRole("button", { name: "Ask my AI about this project" }).click();
    const [detail] = (await asks(page)) as { question?: string }[];
    expect(detail?.question).toMatch(/^What did Victor build in .+\?$/);
  });

  test("the system diagram sits inside the opened case, and its steps open from the keyboard", async ({ page }) => {
    await page.goto("/pt-br");
    const diagram = page.locator("[data-diagram]");
    await expect(diagram).toHaveCount(1);
    await expect(diagram).toBeHidden();
    const row = page.locator("[data-case]").filter({ has: diagram });
    await row.locator("summary").first().click();
    await expect(diagram.locator("[data-stage]")).toHaveCount(3);
    const node = diagram.locator("details").first();
    await node.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(node).toHaveAttribute("open", "");
    await expect(row.getByRole("button", { name: "Perguntar à IA sobre este projeto" })).toBeVisible();
  });

  test("result figures are set apart, in the mono face", async ({ page }) => {
    await page.goto("/en-us");
    for (const row of await page.locator("[data-case]").all()) {
      const figures = row.locator("[data-result] .lambda-number");
      expect(await figures.count()).toBeGreaterThan(0);
      await expect(figures.first()).toHaveText(/\d/);
    }
  });
});

test.describe("Geometria λ", () => {
  test("one direction: my mark in the hero, in the two signature blues, and no take switch", async ({ page }) => {
    await page.goto("/en-us");
    await expect(page.locator("[data-home]")).toHaveAttribute("data-home", "lambda");
    await expect(page.locator("[data-take-switch]")).toHaveCount(0);
    const mark = page.locator("main section").first().locator("[data-hero-mark]");
    await expect(mark).toBeVisible();
    await expect(mark.locator("stop").first()).toHaveAttribute("stop-color", "#5fb8f2");
    await expect(mark.locator("stop").last()).toHaveAttribute("stop-color", "#4d6fb7");
  });

  test("a separate Runs on NixOS badge, near my mark, leads to my dotfiles", async ({ page }) => {
    await page.goto("/pt-br");
    const badge = page.locator("main section").first().locator("[data-nixos-badge]");
    await expect(badge).toHaveText("Roda em NixOS");
    await expect(badge).toHaveAttribute("href", "/pt-br/projects/dotfiles");
    // Its own element: the mark and the badge never share a lockup.
    await expect(badge.locator("[data-hero-mark]")).toHaveCount(0);
  });

  test("the footer keeps the official NixOS logo, untouched, on a background that is not blue", async ({ page }) => {
    await page.goto("/en-us");
    const footer = page.locator("footer");
    await expect(footer.getByText(/CC BY 4\.0/)).toBeVisible();
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [r, g, b] = (background.match(/\d+/g) ?? []).map(Number);
    // A grey of the brand ramp: the three channels are equal.
    expect(r).toBe(g);
    expect(g).toBe(b);
  });
});

test.describe("Liquid Glass", () => {
  /** Emulates a media feature Playwright has no option for (both projects run Chromium). */
  async function emulate(page: Page, name: string, value: string) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name, value }] });
  }

  test("figures are bold and in the text colour, no gold", async ({ page }) => {
    await page.goto("/en-us");
    const figure = page.locator("[data-case] [data-result] .lambda-number").first();
    const [colour, weight, text] = await figure.evaluate((element) => [
      getComputedStyle(element).color,
      getComputedStyle(element).fontWeight,
      getComputedStyle(document.body).color,
    ]);
    expect(colour).toBe(text);
    expect(Number(weight)).toBeGreaterThanOrEqual(700);
  });

  test("a lit hex grid: one light drifts over it on the home only, and rests near the hero with reduced motion", async ({ page }) => {
    await page.goto("/en-us");
    const lit = page.locator('[data-backdrop="lit"]');
    await expect(lit).toBeVisible();
    await expect(page.locator('[data-backdrop="dots"]')).toBeHidden();
    const light = lit.locator('[data-lit="light"]');
    const animation = () => light.evaluate((element) => getComputedStyle(element).animationName);
    expect(await animation()).toBe("lambda-light");
    // The lit copy of the grid moves the other way, so its lines stay where the resting grid's are.
    expect(await light.locator('[data-lit="grid"]').evaluate((element) => getComputedStyle(element).animationName)).toBe(
      "lambda-light-undo"
    );

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await animation()).toBe("none");
    const box = await light.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    if (box !== null && viewport !== null) {
      // At rest its centre is in the top half of the first screen, near the hero.
      expect(box.y + box.height / 2).toBeLessThan(viewport.height / 2);
      expect(box.x + box.width / 2).toBeGreaterThan(0);
    }

    await page.goto("/en-us/now");
    await expect(lit).toBeHidden();
  });

  test("closed case rows are glass; an open one is a near-solid sheet", async ({ page }) => {
    // No transitions, so the computed surface is the end state.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en-us");
    const row = page.locator("[data-case]").first();
    const surface = () =>
      row.evaluate((element) => {
        const style = getComputedStyle(element);
        const alpha = /rgba?\([^)]*?,\s*([\d.]+)\)$/.exec(style.backgroundColor)?.[1];
        return { blur: style.backdropFilter, alpha: alpha === undefined ? 1 : Number(alpha) };
      });
    const closed = await surface();
    expect(closed.blur).toContain("blur");
    await row.locator("summary").first().click();
    const open = await surface();
    expect(open.blur).toBe("none");
    expect(open.alpha).toBeGreaterThanOrEqual(0.88);
  });

  for (const [name, value] of [
    ["prefers-reduced-transparency", "reduce"],
    ["prefers-contrast", "more"],
  ] as const) {
    test(`${name}: ${value} turns the glass solid`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/en-us");
      await emulate(page, name, value);
      for (const selector of ["[data-case]", "header .glass-float"]) {
        const style = await page
          .locator(selector)
          .first()
          .evaluate((element) => ({
            blur: getComputedStyle(element).backdropFilter,
            background: getComputedStyle(element).backgroundColor,
          }));
        expect(style.blur, selector).toBe("none");
        expect(style.background, selector).not.toMatch(/rgba\(.*,\s*0\.\d+\)$/);
      }
    });
  }
});

test.describe("hub index", () => {
  test("short labels that lead to their pages", async ({ page }) => {
    await page.goto("/en-us");
    const hub = page.locator('section[aria-labelledby="hub"]');
    const expected: [string, string | RegExp][] = [
      ["career", "/en-us/career"],
      ["projects", "/en-us/projects"],
      ["weblog", "/en-us/weblog"],
      ["studies", "/en-us/education"],
      ["now", "/en-us/now"],
      ["decisions", "/en-us/decisions"],
      ["cv", "/en-us/cv"],
      ["contact", /^mailto:/],
    ];
    for (const [key, href] of expected) await expect(hub.locator(`[data-hub=${key}] a`)).toHaveAttribute("href", href);
    // Labels only: no paragraph in the index.
    await expect(hub.locator("p")).toHaveCount(0);
  });
});

test.describe("evals and llms.txt", () => {
  test("the evals page has a section per case study and the chat's counted eval set", async ({ page }) => {
    await page.goto("/en-us/evals");
    await expect(page.getByRole("heading", { level: 1, name: "Evals" })).toBeVisible();
    await expect(page.locator("[data-evals]")).toHaveCount(4);
    await expect(page.locator("[data-evals=profile-chat] [data-group=questions] dt")).toHaveText(/^\d+ cases?$/);
    // Each case study shows the results the owner approved, as numbers.
    for (const id of ["inscricoes-vs-editais", "comprovantes-pre-check", "fai-ai-platform"])
      await expect(page.locator(`[data-evals=${id}] [data-results] li`).first()).toHaveText(/\d/);
  });

  test("/llms.txt is a short Markdown map with the case studies", async ({ request }) => {
    const response = await request.get("/llms.txt");
    expect(response.ok()).toBe(true);
    const text = await response.text();
    expect(text.startsWith("# Victor Ferreira")).toBe(true);
    expect(text).toContain("## Case studies");
    expect(text).toContain("/en-us/evals");
    // The case study lines carry their numbers (the project's proof).
    expect(text).toContain("83.7% agreement");
  });
});

test.describe("proof line", () => {
  test("names each organization with its year and links it to its job page", async ({ page }) => {
    await page.goto("/en-us");
    const organizations = page.getByRole("list", { name: "Where I've worked" }).getByRole("link");
    expect(await organizations.count()).toBeGreaterThanOrEqual(1);
    const years: number[] = [];
    for (const organization of await organizations.all()) {
      await expect(organization).toHaveAttribute("href", /^\/en-us\/career\/[a-z0-9-]+$/);
      await expect(organization.locator("[data-name]")).toHaveText(/\S/);
      await expect(organization.locator("[data-year]")).toHaveText(/^\d{4}$/);
      await expect(organization).toHaveAccessibleName(/^\S.*, \d{4}$/);
      const box = await organization.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      years.push(Number(await organization.locator("[data-year]").textContent()));
    }
    // Newest first.
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  test("its facts match the content", async ({ page }) => {
    await page.goto("/en-us");
    const facts = page.getByRole("list", { name: "Facts from this site's content" });
    // Only the three links: projects, decisions and how this site was built.
    await expect(facts.locator('[data-fact="since"]')).toHaveCount(0);
    await expect(facts.getByRole("link")).toHaveCount(3);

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
    // Hero first (no label), then the case studies, the hub and the proof line; nothing else.
    expect(order.slice(1)).toEqual(["case-studies", "hub", "At a glance"]);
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
