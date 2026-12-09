import { describe, expect, it } from "vitest";

import { AI_TRAINING_CRAWLERS, robotsTxt } from "../src/lib/robots";

const SITEMAP = "https://v1cferr.dev/sitemap.xml";

/** The groups of a robots.txt: user agents mapped to their rules (RFC 9309). */
function groups(text: string): Map<string, string[]> {
  const result = new Map<string, string[]>();
  let agents: string[] = [];
  let collecting = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const [key = "", ...rest] = line.split(":");
    const value = rest.join(":").trim();
    if (key.toLowerCase() === "user-agent") {
      if (collecting) agents = [];
      collecting = false;
      agents.push(value);
      result.set(value, []);
    } else if (key.toLowerCase() !== "sitemap") {
      collecting = true;
      for (const agent of agents) result.get(agent)?.push(`${key}: ${value}`);
    }
  }
  return result;
}

describe("robots.txt", () => {
  const production = robotsTxt({ production: true, sitemap: SITEMAP });

  it("lets every crawler index the site but /api/, with the content signals", () => {
    expect(groups(production).get("*")).toEqual(["Content-Signal: search=yes, ai-train=no, use=reference", "Allow: /", "Disallow: /api/"]);
  });

  it("refuses every AI training crawler", () => {
    const rules = groups(production);
    for (const agent of AI_TRAINING_CRAWLERS) expect(rules.get(agent), agent).toEqual(["Disallow: /"]);
  });

  it("keeps search and AI answer crawlers allowed", () => {
    const rules = groups(production);
    for (const agent of ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"])
      expect(rules.has(agent)).toBe(false);
  });

  it("lets Google-Extended in, so Gemini can ground answers in the site (ADR 0022)", () => {
    expect(groups(production).has("Google-Extended")).toBe(false);
  });

  it("points to the sitemap", () => {
    expect(production.trimEnd().endsWith(`Sitemap: ${SITEMAP}`)).toBe(true);
  });

  it("keeps preview deployments out of every index", () => {
    expect(robotsTxt({ production: false, sitemap: SITEMAP })).toBe("User-agent: *\nDisallow: /\n");
  });
});
