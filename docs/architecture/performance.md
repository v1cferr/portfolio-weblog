# Performance

Every page is prerendered: SSG, or ISR at 86400 s where GitHub or Blizzard data
is involved. The server side is already fast (a cache hit answers in about
140–180 ms from Brazil). The weight sits on the client: the JavaScript the
shared layout ships to every page, and the RSC payload inlined in each HTML.

## How to measure

```sh
scripts/perf-snapshot.sh                                  # production, en-us
scripts/perf-snapshot.sh https://<preview>.vercel.app      # a preview
```

Per page, it prints the time to first byte, the HTML (raw and brotli), the RSC
payload inside the HTML, the JS and CSS the page references (brotli, summed per
page) and the number of `<link rel="preload">`. Run it twice: the first run can
hit a cold ISR cache.

To see which modules make up the JS:

```sh
cd apps/web
pnpm exec next analyze            # interactive UI on :4000
pnpm exec next analyze -o         # writes .next/diagnostics/analyze
pnpm exec next analyze export --route '/[locale]/weblog' > .next/an.jsonl
```

The export is JSON Lines. `part` records carry a module's `compressed_size` per
output file, and `group` records with `kind: "async"` list the outputs that load
on demand.

## Baseline (2026-11-28, production, second run)

| Route                                  | TTFB   | HTML raw | HTML br | RSC raw | JS br | CSS br | Preloads |
| -------------------------------------- | ------ | -------- | ------- | ------- | ----- | ------ | -------- |
| `/en-us`                               | 171 ms | 415K     | 52K     | 220K    | 364K  | 29K    | 17       |
| `/en-us/about`                         | 149 ms | 370K     | 46K     | 193K    | 364K  | 29K    | 19       |
| `/en-us/setup`                         | 178 ms | 848K     | 76K     | 351K    | 367K  | 29K    | 4        |
| `/en-us/weblog`                        | 178 ms | 147K     | 21K     | 81K     | 361K  | 29K    | 4        |
| `/en-us/weblog/how-this-site-is-built` | 146 ms | 197K     | 32K     | 101K    | 364K  | 29K    | 4        |
| `/en-us/projects/portfolio-weblog`     | 180 ms | 208K     | 33K     | 114K    | 363K  | 29K    | 4        |

The JS is almost the same on every page (361–367K), so the layout is what ships
it, not the pages.

## Findings

From the analyzer (initial JS on `/[locale]/weblog`, compressed) and the HTML:

| Finding                                                                      | Size                                                    |
| ---------------------------------------------------------------------------- | ------------------------------------------------------- |
| `next` runtime + React DOM                                                   | ~215K                                                   |
| `generated/icons.ts`, pulled into the client by `now-playing.tsx` for 1 icon | ~53K                                                    |
| motion (`motion-dom` + `framer-motion`) in the initial chunks                | ~23K, kept ([why](#why-motion-stays-in-the-first-load)) |
| lucide-react                                                                 | ~11K                                                    |
| vaul (`Drawer` of the chat dock, statically imported)                        | ~8K                                                     |
| next-intl's ICU parser (`@formatjs/*`, `intl-messageformat`)                 | ~9K                                                     |
| Company logos preloaded on home and about, light **and** dark variants       | 13–15 extra                                             |
| `/` answers 307 to `/en-us`, one more round trip on a first visit            | —                                                       |

The plan that comes out of this: cut the logo preloads (LCP), defer the widgets
that are not needed for the first paint (same look), measure the Cloudflare
proxy, and guard the result with Lighthouse CI and a budget.

## Budget

CI's `lighthouse` job ([ci.md](ci.md)) runs Lighthouse CI on the production
build: mobile preset with simulated throttling, 3 runs per page, the median
checked against `apps/web/lighthouserc.json` (the best run for LCP, below).
Locally, with a Chromium (`nix develop` provides one):

```sh
pnpm build
CHROME_PATH=<chromium> pnpm --filter web perf:lighthouse
```

| Check                                    | Limit       | Level | On 2026-11-28 (local) |
| ---------------------------------------- | ----------- | ----- | --------------------- |
| JavaScript transferred, project pages    | 435K (gzip) | error | 393K                  |
| JavaScript transferred, every other page | 360K (gzip) | error | 317–326K              |
| Largest Contentful Paint                 | 2.5 s       | error | 1.2–1.4 s             |
| Cumulative Layout Shift                  | 0.1         | error | 0                     |
| Total Blocking Time                      | 200 ms      | warn  | 115–303 ms (`/setup`) |
| Performance score                        | 90          | warn  | 93–99                 |

The weights are gzip, not brotli (`next start` does not serve brotli), and count
everything the page fetches during the run, including what loads at idle (the
phone sheet's vaul, the now-playing request). The limits are the measured values
plus about 10%: a regression fails the pull request, and real growth is a
conscious edit of the file, in the same pull request, with the reason.

TBT and the score follow the runner's CPU more than the code, so they warn
instead of failing.

LCP is checked on the best of the 3 runs (`optimistic`), not the median. On
2026-12-03 the median failed at random on GitHub's runners: 3.4 to 4.2 s on one
page per run, a different page each time, while the same build measured 1.2 to
1.4 s on every page in CI before and after, and locally even with the CPU
saturated. The LCP element is a text paragraph painted with the first paint; the
outliers came on a day the runners were slow (one shard spent 12 minutes
installing Chromium's libraries). A real regression, such as a heavier page or a
late image becoming the LCP, slows every run, so the best run still catches it.

### Hydration on long pages

TBT grows with the number of client component instances a page hydrates, not
with its size. Counted from the RSC payload of `/setup` (2026-11-28): 152
`CopyLink`, 157 lucide icons, 52 lightbox triggers and photos, 29 `RevealItem`.

- `CopyLink` mounted a Radix tooltip each. It now mounts the tooltip on the
  first interaction: TBT on `/setup` went from 347 to 227 ms and on `/about`
  from 332 to 262 ms (local, median of 5).
- lucide-react 1.x marks its `Icon` as a client component (for its context
  provider), so every icon a server component renders is a client reference that
  hydrates, with its SVG nodes in the payload. Fixed with a pnpm patch; see
  [Server icons as plain SVG](#server-icons-as-plain-svg).

## Server icons as plain SVG

`patches/lucide-react.patch` removes `"use client"` and the `LucideProvider`
context read from lucide's `Icon` (the site never sets a provider). Icons that a
server component renders become plain SVG in the payload, and icons inside
client components work as before. The patch key has no version, so it follows
upgrades; when an upgrade changes `Icon.mjs` so much that the patch no longer
applies, `pnpm install` fails on the Dependabot PR and the patch is redone with
`pnpm patch lucide-react`.

Local production build, 5 Lighthouse runs per page (mobile, simulated):

| Page           | Client elements | Bootup (median) | HTML (brotli) |
| -------------- | --------------- | --------------- | ------------- |
| `/en-us/setup` | 492 → 349       | 1303 → 997 ms   | +0.2K         |
| `/en-us/about` | 214 → 155       | 1120 → 1142 ms  | +0.03K        |

"Client elements" counts the client component elements in the RSC payload, which
is what hydration walks; it does not vary between runs. Total blocking time on
this machine swung between 230 and 490 ms from run to run on the same build, so
it is not used as evidence here.

Don't add a `LucideProvider`: with the patch it has no effect.

## Precompiled messages

next-intl's `experimental.messages.precompile` (in `apps/web/next.config.ts`)
compiles the ICU messages when the catalogues are imported, so the browser gets
a small formatter instead of the ICU parser (`intl-messageformat`). The chunk
that held the parser is gone from every page. Local production build, brotli
(q11), chunks referenced by the HTML:

| Page           | Before | After  |
| -------------- | ------ | ------ |
| `/en-us`       | 253.5K | 245.7K |
| `/en-us/setup` | 256.6K | 248.8K |
| `/pt-br`       | 253.5K | 245.7K |
| `/zh-cn`       | 253.5K | 245.7K |

The HTML did not change size. The rule that comes with it: a message must be a
string (see [i18n](i18n.md#interface-strings)).

## Why Motion stays in the first load

Motion costs about 16K brotli on every page (`/en-us/weblog`: 243.1K of initial
JavaScript with it, 226.9K without it). `LazyMotion` already defers the
animation features (`components/motion/features.ts`), so the 16K that is left is
`motion-dom`'s core. It cannot be deferred any further:

- Any import from motion pulls it in, including `m.*` and `LazyMotion`
  themselves: `m` → `motion/index` → `features/definitions` → `VisualElement`.
  So every component that animates (the header's nav pill and state buttons, the
  reveal lists, the rail timeline, the project catalogue) would have to leave
  the initial bundle.
- Doing that with lazily loaded islands (a `Suspense` boundary around a
  component loaded with `import()`) was tried on 2026-12-08 and dropped. The
  JavaScript went down, but React 19.2's server renderer moves every `Suspense`
  boundary bigger than about 500 bytes out of place: the static HTML holds an
  empty slot, the content sits further down in `<div hidden id="S:…">`, and an
  inline script (`$RC`) swaps it in, with reveals batched every 300 ms. The
  header's links and buttons showed up after the rest of the page, and not at
  all without JavaScript. That happens even when the boundary never suspends on
  the server, and Next has no setting for it.
- Without `Suspense`, each component would need a static copy with the same
  markup, swapped for the animated one (a remount) once Motion loads: eight
  copies to keep in sync, for 16K.

So Motion stays where it is. Revisit if React gains a way to keep a completed
boundary inline, or if the animations move to CSS (View Transitions for the nav
pill, transitions for the state icons).

## After the first pass (2026-11-28)

JavaScript per page, local production build, brotli (q11), chunks referenced by
the HTML:

| Page                                   | Before | After |
| -------------------------------------- | ------ | ----- |
| `/en-us`                               | 309K   | 253K  |
| `/en-us/setup`                         | 312K   | 256K  |
| `/en-us/weblog`                        | 306K   | 250K  |
| `/en-us/weblog/how-this-site-is-built` | 309K   | 254K  |

The home went from 17 preloads to 5, and the hero photo is fetched with
`fetchpriority="high"`.

## The RSC payload

Each HTML carries the server tree again as the RSC payload (up to 351K raw on
`/setup`). Most of it is the tree itself: Tailwind class strings repeated per
row, and the props of the few client components (the photo list of `/setup`, the
client message namespaces, the page Markdown behind "copy as Markdown"). Brotli
takes `/setup` from 848K to 76K, so trimming it would save little on the wire.
It stays as it is until a page shows a real cost (parse time in Lighthouse).

## The edge: Cloudflare in front of Vercel

DNS is on Cloudflare with the proxy on (orange cloud): requests reach a
Cloudflare edge, which forwards them, uncached (`cf-cache-status: DYNAMIC`), to
Vercel's edge in São Paulo (`gru1`), where the prerendered page is a cache hit.
Vercel
[advises against a proxy in front of it](https://vercel.com/kb/guide/cloudflare-with-vercel):
extra latency, two caches, and its firewall and bot detection lose the real
client.

Measured on 2026-11-28 from the owner's connection in Brazil, 12 interleaved
rounds. "Direct" pins the hostname to Vercel's anycast IP
(`curl --resolve v1cferr.dev:443:76.76.21.21`, which Vercel answers with a valid
certificate):

| Request                        | Proxied (median / p90) | Direct (median / p90) |
| ------------------------------ | ---------------------- | --------------------- |
| `/` (the 307 to `/en-us`)      | 163 / 170 ms           | 73 / 83 ms            |
| `/en-us`                       | 171 / 180 ms           | 78 / 86 ms            |
| `/en-us/weblog`                | 150 / 180 ms           | 80 / 91 ms            |
| A CSS chunk (`/_next/static/`) | 120 / 122 ms           | 50 / 71 ms            |

The proxy adds about 70–90 ms to every request, the HTML and each asset the page
needs before it can paint. A first visit to `/` pays that twice, for the
redirect and for the page. These numbers are from a single location; the gap
abroad depends on how far the Cloudflare and Vercel edges are from each other.

What the proxy gave: [the managed robots.txt](../guides/seo.md#robotstxt), with
the AI training crawlers blocked and a `Content-Signal` line.

### Proxy off (2026-11-28)

The owner chose DNS-only. The site writes those robots.txt rules itself (PR
#160), the apex `A 76.76.21.21` record is grey-clouded, and Cloudflare's managed
robots.txt is off (`is_robots_txt_managed: false`; its "AI training: disallow"
setting stays, but without the proxy only robots.txt speaks to crawlers). `www`
was already DNS-only, a CNAME to Vercel that redirects (308) to the apex.

Measured right after, same place, 9 rounds (median TTFB):

| Request         | Proxied | Direct now |
| --------------- | ------- | ---------- |
| `/` (the 307)   | 163 ms  | 69 ms      |
| `/en-us`        | 171 ms  | 80 ms      |
| `/en-us/weblog` | 150 ms  | 80 ms      |

To go back: set the record to Proxied in Cloudflare (DNS → Records); it takes
effect within the TTL (5 minutes). The robots.txt rules can stay in the app
either way.

### The redirect at `/`

`/` answers 307 to the visitor's locale (next-intl reads `Accept-Language`). It
is one extra round trip, but only on the bare domain: shared links and search
results point to `/en-us/...` or `/pt-br/...`. Serving a locale at `/` without
the redirect would change the canonical URLs (`localePrefix: "always"`), so it
stays.
