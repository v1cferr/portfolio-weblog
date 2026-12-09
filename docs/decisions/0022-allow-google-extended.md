# 0022. Allow Google-Extended, so Gemini can cite the site

- Status: accepted (2026-12-09)
- Builds on: [docs/guides/seo.md](../guides/seo.md)

## Context

The owner wants a search for their name to show the site with sitelinks, a
knowledge panel and an AI answer that describes them correctly. Since 2026-11-28
the site's robots.txt refused every AI training crawler on Cloudflare's managed
list, Google-Extended included.

Google-Extended is not a crawler but a robots.txt token. Googlebot fetches the
pages either way; the token only decides what else Google may do with them:

- **Search and AI Overviews / AI Mode**: not affected. They use Googlebot, and
  Google states the token is neither an inclusion nor a ranking signal.
- **Gemini Apps and Vertex AI**: the token decides whether they may ground their
  answers in the site, and whether Google may train Gemini on it.

Refusing it therefore cost the site its place in Gemini's answers about the
owner, without protecting anything in Search.

## Decision

- Remove Google-Extended from `AI_TRAINING_CRAWLERS`, so robots.txt no longer
  names it and it falls under `User-agent: *` (allowed, except `/api/`).
- Keep `Content-Signal: search=yes, ai-train=no, use=reference` and every other
  training crawler refused. The signal is a general reservation; the explicit
  token is the owner's narrower choice for Google.

## Consequences

- Gemini can cite and link the site when asked about the owner.
- Google may train Gemini on the site's public pages. The owner accepted this.
- `test/robots.test.ts` checks that Google-Extended stays allowed.
- **Revisit** when Google supports a separate signal for grounding versus
  training (announced for 2027), and refuse training alone if it does.
