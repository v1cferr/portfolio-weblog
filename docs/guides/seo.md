# Search and discoverability

Goal: a search for the owner's name ("Victor Ferreira") or nickname ("v1cferr",
"V1C") finds this site and its profiles, in classic results and in AI answers.

## What the site does

| Signal             | Where                                                                                                              | Notes                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Site name          | `WebSite` JSON-LD on the home page (`lib/structured-data.ts`)                                                      | `name` is the real name; `alternateName` lists the handle, the aliases and the domain, in that order                                 |
| Person             | `Person` JSON-LD, `@id` `https://v1cferr.dev/#person`                                                              | `alternateName` = handle + `aliases` from `profile.yaml`; `sameAs` = every profile in `links` and `identities`                       |
| Profile page       | `ProfilePage` JSON-LD on `/[locale]/about`                                                                         | Its `mainEntity` is the same Person                                                                                                  |
| Posts              | `BlogPosting` JSON-LD                                                                                              | `author` and `publisher` point at the Person's `@id`; `image` is the share card; plus a `BreadcrumbList`                             |
| Sections           | `CollectionPage` (or `WebPage`) JSON-LD via `components/json-ld.tsx`                                               | `isPartOf` the WebSite and `about` the Person, so every section joins the home page's graph                                          |
| Breadcrumbs        | `BreadcrumbList` JSON-LD on career, projects, decisions and story detail pages                                     | Same labels as the visible breadcrumb, starting at the home page                                                                     |
| Home title         | `app/[locale]/page.tsx`                                                                                            | "Victor Ferreira (v1cferr, V1C)"; other pages use "Page · Victor Ferreira"                                                           |
| Languages          | `hreflang` alternates in the head and in `sitemap.xml`                                                             | en-us, pt-br, zh-cn                                                                                                                  |
| Sitemap and robots | `app/sitemap.ts`, `app/robots.txt/route.ts`                                                                        | Previews are `Disallow: /`; production allows everything but `/api/`                                                                 |
| Share cards        | `opengraph-image.tsx` in the home, each section and each detail segment (`lib/og-image.tsx`, `lib/og-section.tsx`) | 1200×630 PNG at `<page>/opengraph-image/card`, with a localized `og:image:alt`; the X card reuses both. Tag pages show the site card |

Google's guidance for AI Overviews and AI Mode (May 2026) asks for nothing
beyond this: crawlable pages, good mobile experience and original content. No
`llms.txt` or special markup is needed, and Google says it does not use
`llms.txt` for ranking. The site still serves `/llms.txt` (built from the
content in `src/lib/llms-txt.ts`) as a short map for agents and readers, not as
a ranking signal.

Validate structured data with the
[Schema Markup Validator](https://validator.schema.org/) (Google's Rich Results
Test does not cover site names).

## robots.txt

The site writes its own `robots.txt` (`apps/web/src/lib/robots.ts`, served by
`app/robots.txt/route.ts`; a route handler because Next.js's robots metadata
cannot write the `Content-Signal` line). Until 2026-11-28 the Cloudflare proxy
prepended these rules as its managed robots.txt; the proxy is off since then
(docs/architecture/performance.md), so they live here, word for word:

- Every crawler may index the site, except `/api/`.
- `Content-Signal: search=yes, ai-train=no, use=reference`. `ai-input` (content
  used to ground AI answers) is not set, so it is neither granted nor refused.
- The AI training crawlers (GPTBot, ClaudeBot, CCBot and the rest of
  `AI_TRAINING_CRAWLERS`) are refused. Googlebot, Bingbot and the AI search
  crawlers (OAI-SearchBot, PerplexityBot) stay allowed.
- Google-Extended is allowed
  ([ADR 0022](../decisions/0022-allow-google-extended.md)). It does not change
  Search or AI Overviews, which use Googlebot either way, but it is the switch
  for Gemini Apps and Vertex AI grounding their answers in the site. The price
  is that Google may also train Gemini on it; the global `ai-train=no` signal
  still stands for everyone else.
- Preview deployments answer `Disallow: /` for everyone.

A crawler to add or remove goes in `AI_TRAINING_CRAWLERS`; the unit test
(`test/robots.test.ts`) checks each one is refused and that search crawlers are
not.

## IndexNow

[IndexNow](https://www.indexnow.org/) lets a site tell search engines that URLs
were added or changed, instead of waiting for the next crawl. One submission to
`api.indexnow.org` reaches every participating engine (Bing, Yandex, Seznam,
Naver and others); Google does not take part. Cloudflare's Crawler Hints would
do it automatically, but only for traffic that goes through its proxy, which
this site no longer uses.

- **Key**: `apps/web/public/22bb3110dc9edd8cca87c4bc0a0e92da.txt`, served at
  `https://v1cferr.dev/22bb3110dc9edd8cca87c4bc0a0e92da.txt`. The engines fetch
  it to check that the submitter owns the host, so it is public by design. The
  proxy skips paths with a dot, so the file is neither redirected nor localized;
  `e2e/indexnow.spec.ts` checks it.
- **Submission**: `.github/workflows/indexnow.yml` runs when Vercel reports a
  successful deployment to Production (`deployment_status`). It reads every
  `<loc>` in `sitemap.xml` and posts them in one batch. HTTP 200 or 202 means
  accepted; 202 means the key is still being validated.
- **Manual run**: Actions → IndexNow → Run workflow, or
  `gh workflow run indexnow.yml`.
- **Rotating the key**: rename the file to a new key (`openssl rand -hex 16`),
  change `KEY` in the workflow and deploy before the next submission.

## Owner checklist (needs the owner's accounts)

| Step                                          | Why                                                                          |
| --------------------------------------------- | ---------------------------------------------------------------------------- |
| Verify `v1cferr.dev` in Google Search Console | Domain property via a DNS TXT record (Cloudflare); then submit `sitemap.xml` |
| Request indexing of the home and About pages  | Speeds up the first crawl after the structured data change                   |
| Import the property into Bing Webmaster Tools | Bing (and the assistants built on it) from the same verification             |
| Link back to the site from every profile      | Every profile in `sameAs`; see [entity-presence.md](entity-presence.md)      |
| Decide `ai-input` in Cloudflare               | `yes` explicitly allows AI answers to cite the site; training can stay `no`  |

Search results change only after a recrawl, which takes days to weeks.

## Monitoring

The structured data only helps once Google recrawls the pages. After a deploy
that changes it, and then once a month:

1. **URL Inspection** (Search Console) on `/pt-br`, `/pt-br/about` and a section
   page: "Test live URL", check that the Person, ProfilePage, CollectionPage and
   BreadcrumbList items are detected, then "Request indexing".
2. **Sitemaps**: resubmit `sitemap.xml` after a change to its shape (since
   2026-12-09 every locale is its own `<loc>`) and check the discovered count.
3. **Performance → Search results**, filtered by queries containing `v1cferr`
   and `victor ferreira`: impressions, average position and which pages answer.
   Position 1 for "v1cferr" is the precondition for sitelinks.
4. **Enhancements**: Breadcrumbs should list the detail pages with no errors.
5. **The results page itself**, in a private window with Google in Portuguese,
   for "v1cferr", "Victor Ferreira v1cferr" and "v1cferr.dev": sitelinks under
   the site, a panel on the right (claim it if it shows "Claim this knowledge
   panel"), and what the AI Overview says. Note anything wrong it states and
   which source it cites; fixing that source is the lever.
