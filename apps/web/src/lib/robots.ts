/**
 * robots.txt, owned by the site (docs/guides/seo.md). Until 2026-11-28 the
 * Cloudflare proxy prepended its managed rules; these are the same rules, so
 * the site keeps them with the proxy off (docs/architecture/performance.md).
 *
 * - Every crawler may index the site, except /api/.
 * - Content signals (contentsignals.org): search yes, AI training no, and AI
 *   answers may use it as a reference. `ai-input` is left unset on purpose.
 * - Crawlers that only collect training data are refused outright.
 * - Google-Extended is allowed on purpose (ADR 0022): it also decides whether
 *   Gemini may ground answers in the site, which outweighs refusing Google's training.
 */

/**
 * User agents that crawl to train models, as Cloudflare's managed list had them
 * on 2026-11-28, minus Google-Extended (allowed since ADR 0022).
 */
export const AI_TRAINING_CRAWLERS = [
  "Amazonbot",
  "Applebot-Extended",
  "Bytespider",
  "CCBot",
  "ClaudeBot",
  "Diffbot",
  "GPTBot",
  "omgili",
  "anthropic-ai",
  "Claude-Web",
  "cohere-ai",
  "MistralAI-Training",
  "meta-externalagent",
  "GoogleOther",
  "Baiduspider",
  "PetalBot",
  "AwarioSmartBot",
  "AwarioRssBot",
  "Google-CloudVertexBot",
  "QualifiedBot",
  "Cotoyogi",
  "ICC-Crawler",
  "atlassian-bot",
  "FishBot",
  "BorderxBot",
  "NavuBot",
  "SemrushBot-SWA",
  "WARDBot",
  "magpie-crawler",
  "KimiBot",
  "CitibotSiteCrawler",
] as const;

export const CONTENT_SIGNAL = "search=yes, ai-train=no, use=reference";

export function robotsTxt({ production, sitemap }: { production: boolean; sitemap: string }): string {
  // Preview deployments are not the canonical site; keep them out of every index.
  if (!production) return "User-agent: *\nDisallow: /\n";
  const lines = [
    "# Content signals (https://contentsignals.org): search=yes allows search indexes;",
    "# ai-train=no reserves the right to train AI models on this content (EU Directive",
    "# 2019/790, art. 4); use=reference lets AI answers cite and link it.",
    "",
    "User-agent: *",
    `Content-Signal: ${CONTENT_SIGNAL}`,
    "Allow: /",
    "Disallow: /api/",
    "",
    "# Crawlers that collect training data",
    ...AI_TRAINING_CRAWLERS.flatMap((agent) => [`User-agent: ${agent}`, "Disallow: /", ""]),
    `Sitemap: ${sitemap}`,
  ];
  return `${lines.join("\n")}\n`;
}
