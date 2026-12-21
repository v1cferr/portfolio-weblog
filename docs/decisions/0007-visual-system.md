# 0007. Visual system: Tokyo Night, clear glass, lane backdrop

- Status: accepted (2026-10-23); type pairing superseded by
  [0016](0016-geist-type.md)

## Context

The owner wanted the site to feel original: a gradient, cards in glass like the
LG face of their lockscreen (`v1cferr/dotfiles`,
`quickshell/widgets/LiquidGlass.qml`), and a background that stays clean. Glass
only reads with something behind it, and both depend on the palette, so the
three were decided together.

Four static prototypes were rendered side by side (light and dark, desktop and
390 px): bokashi washes, commit-graph lanes, monogram geometry and a Tokyo Night
aurora, each with two palettes (Tokyo Night and the earlier tokens) and two
glass strengths (clear and frosted).

## Decision

- **Background: lanes.** The commit graph's four lane colours (career, project,
  study, writing) as faint vertical lines that fade down the page, plus a soft
  project-lane glow behind the hero. It is the site's own signature, not a
  generic gradient blob. `apps/web/src/components/backdrop.tsx` draws it with
  CSS only, fixed and `aria-hidden`.
- **Palette: Tokyo Night**, the owner's desktop palette: Night for dark, Day for
  light. The Day text, subtext and lane colours are darkened until they reach
  4.5:1 on the page and on glass. The vermilion hanko `#c4342c` is the only
  accent and is exposed as `--brand`.
- **Glass: clear.** `.glass` in `packages/ui/src/styles/globals.css` gives a
  translucent tint, a 24 px backdrop blur, a light hairline, a top sheen and a
  soft shadow. It falls back to the opaque card colour without `backdrop-filter`
  or under `prefers-reduced-transparency`. `Card` takes `variant="glass"`. The
  header, cards, trajectory and related links use it.

## Consequences

- No image is downloaded for the background, and no client code runs for it.
- Code blocks stay on a white panel in light mode, because the Shiki
  `github-light` colours need it to pass contrast.
- The axe checks in the e2e suite still run in both themes and still pass. Any
  new colour has to keep 4.5:1 over glass.

## Revision (2026-10-23, second round)

The owner found the result still "raw". A second bake-off compared three
palettes (Tokyo Night refined, Kanagawa, a Nippon-iro palette) and four type
pairings (Manrope, Geist, IBM Plex, Martian Mono with Hanken Grotesk).

- **Palette:** Tokyo Night stays. Light-mode text moves from Day's blue to ink
  (`#2a2e45`, subtext `#4c5373`), so links and lanes are the only colour in
  running text.
- **Type:** Martian Mono for the name, page titles, section headings and article
  h2s, narrowed with its `wdth` axis. Hanken Grotesk for everything else, and
  JetBrains Mono for data.
- **Flags:** round flags from circle-flags, with the language code next to the
  flag.
- **Components:** official shadcn components first (Kbd, Empty, Item,
  Collapsible, HoverCard), and site looks as `cva` variants (Badge `now` and
  `glass`, Item `glass`), so feature code does not repeat long class lists.
  Third-party registries only after review.
- **Signature:** the home page is a git log. A main line runs from a vermilion
  HEAD node at the name, and each section branches off in its lane's colour. The
  lines draw on scroll with CSS scroll-driven animations.

## Revision (2026-11-22, borderless glass)

The owner asked for stronger, cleaner glass without borders, across the whole
site. `.glass` now has a denser tint for legibility, `blur(32px) saturate(1.6)`,
a soft diffuse shadow and a fine top highlight as its only edge. Its border
stays in the box model but is transparent, so nothing shifts. Interactive
surfaces use `.glass-hover`, which deepens the tint and the shadow, instead of
drawing a border on hover. The header loses its bottom border. Without
`backdrop-filter`, or with reduced transparency, surfaces fall back to an opaque
card that gets its border back.

## Revision (2026-11-22, direction B with Nix)

The owner still found the frosted surfaces too solid. Four directions were
compared in an interactive artifact: living aurora, grid + spotlight, paper
minimal and grain gradient. The owner picked B (grid + spotlight) and asked for
more Nix and NixOS:

- **Background:** a faint dot grid on a 60° (hexagonal) lattice, the snowflake's
  geometry, fading from the top.
- **Surfaces:** content surfaces are nearly transparent and share one pointer
  spotlight in the project blue. Floating layers (header, cards over content,
  sticky pills) keep the frosted `.glass-float`.
- **NixOS logo:** the official logomark behind the hero, unmodified, revealed
  around the pointer. It is credited (CC BY 4.0) in the footer of every page and
  in the README.
- **Eyebrows:** page eyebrows are Nix store paths over a real SHA-256 of the
  page's content files, in Nix's base32.
- **Footer provenance:** the commit and the nixpkgs revision from `flake.lock`
  the build came from.

## Revision (2026-11-22, page transitions)

The owner chose "morph + slide" for navigation, built on React's
`<ViewTransition>` and the browser's View Transitions API (no animation library
involved, and browsers without the API just swap the page):

- **Morph:** a list entry's title (project card or timeline row, experience
  card, trajectory station or timeline row, post card) becomes the detail page's
  title. A name is unique per page, so an entity shown twice morphs from one
  place only.
- **Direction:** list to entry slides left (`nav-forward`), the "back to" links
  slide right (`nav-back`). Each `page.tsx` wraps its content, since layouts
  never enter or exit.
- **Sections:** the main navigation, the logo and "see all" links only crossfade
  (`nav-section`), with no morphs; sections are siblings.
- **Header:** named `site-header` and never animated, the fixed reference while
  the content moves. In it, the active section's pill slides between items
  (Motion shared layout, `layoutId`).
- **Reduced motion:** every view-transition duration is zero, and Motion swaps
  the pill without sliding.

## Revision (2026-11-22, Tokyo Night Day)

The owner found the light theme did not read as Tokyo Night. Four palettes were
compared in an artifact (today, Night + Day, Storm + Day, Tokyo Night accents);
the owner picked **Night + Day**:

- **Light is Day proper:** page `#e1e2e7`, Day's blue text, and Day's subtext,
  lane and red colours, each darkened from the original only as far as 4.5:1
  needs on the page, the glass, cards and the muted fill (text `#3155a9`,
  subtext `#4a5786`, career `#0d6756`, project `#2159a7`, study `#6e5531`,
  writing `#703eb2`). This replaces the ink text of the second revision.
- **Dark stays Night.** The vermilion hanko stays the only accent.
- The browser `theme-color` now matches both pages.

## Revision (2026-11-22, layered glass)

The owner wanted still more glass. Four strengths were compared in the same
artifact (today, clearer, layered, liquid); the owner picked **layered**:

- **Floating glass** (`.glass-float`): tint at 55% (light) and 42% (dark),
  `blur(40px) saturate(1.8)`, a brighter top sheen, an inner edge highlight and
  a gradient hairline rim on `::after`. Reduced transparency and browsers
  without `backdrop-filter` drop the rim and keep the opaque card.
- **Backdrop glows:** soft radial glows in the career, writing and project lane
  colours under the dot grid, so the glass has colour to pick up.
- **Header fix:** the `site-header` view-transition name moved from `<header>`
  to the pill. On the header it made a backdrop root, so the pill blurred
  nothing and the page showed through sharp. A test guards against any ancestor
  of the pill becoming a backdrop root.
- The liquid option (SVG refraction) was left out: Chromium only.

## Revision (2026-11-23, file explorer)

The owner picked "t1": the site as a file tree, as a second way to navigate.

- **What:** `~/` with `about`, `career/<id>`, `projects/<id>`,
  `weblog/<YYYY>/<MM>/<slug>` and the other sections, built from the content
  registry. Mono file names, localized titles next to them, lucide folder and
  file icons in the project lane colour. Dated folders are newest first.
- **Where:** on desktop, a `.glass-float` side panel opened from a `~/` button
  in the header; the main navigation stays as it is. Below `lg` the header has
  no room for one more button next to the now-playing chip at 360 px, so the
  tree is a closed `~/` section of the menu sheet, under the primary sections.
- **Accessibility:** nested `<nav aria-label>`, `<ul>`, `<details>`/`<summary>`
  and plain links, not the ARIA tree widget; `aria-current="page"` on the
  current page, whose folders open by themselves; 44 px rows on phones; no slide
  with reduced motion. Open folders persist in `localStorage` when it is
  available.

## Revision (2026-11-23, graphite + sage)

The owner found Tokyo Night too "pinkish": the purple end of the name gradient,
the purple backdrop glow, the magenta and red accents. They wanted the site
darker and cleaner, closer to their photo (black jacket, warm skin, grey-green
wall), and picked **C1, graphite + sage**, with the theme still following the
system by default. The direction follows what Vercel, Linear and Raycast do and
what Material's dark theme guidance asks for: neutral greys, one accent, colour
only where it means something, no pure black, elevation by a lighter surface,
and desaturated colours on dark.

- **Neutrals:** warm graphite with a faint green cast. Page, card and muted fill
  step lighter for elevation; borders stay solid tokens.
- **One accent:** sage teal, as `--primary`, `--ring` and `--brand` (the HEAD
  node, the "now" markers, the V1C watermark, the pointer spotlight). shadcn's
  `--accent` stays a neutral hover fill, since nav pills and menu rows put plain
  text on it. The vermilion hanko is retired.
- **Name:** plain foreground; the blue-to-purple gradient is gone.
- **Backdrop:** the dot grid stays; the three lane glows become one sage glow
  (8% in dark, 12% in light). The glass keeps its layers, retuned to graphite,
  and the pill's backdrop-root rule is untouched.
- **Lanes:** four distinguishable, desaturated hues, none pink, purple or
  magenta. Career is the accent; project is steel blue, study is sand, writing
  is olive. Light colours were fitted the PR #30 way, in ×0.97 steps towards
  black (towards white in dark), to at least 4.6:1 on every surface they sit on:
  the page, cards, popovers, the muted fill, the glass tint over the page and
  over the glow's centre, and the hover fills.
- **Share cards** and `theme-color` use the same values (the cards in dark). The
  ASCII avatar needed nothing: its ink is `currentColor`.

The lowest ratio is the worst of those surfaces; "page" is on the page alone.

| Token          | Light     | Lowest | Page  | Dark      | Lowest | Page  |
| -------------- | --------- | ------ | ----- | --------- | ------ | ----- |
| page           | `#f6f7f6` |        |       | `#0f1112` |        |       |
| card, popover  | `#ffffff` |        |       | `#16191a` |        |       |
| muted fill     | `#eceeed` |        |       | `#1e2223` |        |       |
| border         | `#d9dedc` |        |       | `#2a2f30` |        |       |
| text           | `#141717` | 14.28  | 16.79 | `#e6e8e6` | 13.03  | 15.37 |
| subtext        | `#5b6562` | 4.77   | 5.61  | `#9aa3a0` | 6.21   | 7.32  |
| accent, career | `#2f6f62` | 4.66   | 5.48  | `#7fb8a8` | 7.13   | 8.41  |
| project        | `#396795` | 4.69   | 5.51  | `#86a6c8` | 6.35   | 7.48  |
| study          | `#7c5d2b` | 4.81   | 5.66  | `#d4b07a` | 7.87   | 9.28  |
| writing        | `#5b6832` | 4.79   | 5.63  | `#a9b67e` | 7.40   | 8.73  |
| destructive    | `#b23a2e` | 4.70   | 5.53  | `#e0786c` | 5.41   | 6.38  |

Text on the accent passes too: white on `#2f6f62` is 5.88:1, and `#0f1112` on
`#7fb8a8` is 8.41:1. An e2e test checks, in both themes, that the name's colour
is the body's and that no accent or lane token has a hue between 250° and 345°.

## Revision (2026-11-23, motion language for icons)

Icons were static, so links and controls gave no feedback beyond a colour
change. The owner chose **"A everywhere + B for stateful controls"**:

- **A, CSS micro-interactions** for every link with an icon, server components
  included. One easing (`--ease-out-micro`, `cubic-bezier(.2,.8,.2,1)`) and one
  duration (`--dur-micro`, 170 ms). The link carries the named group
  `group/link` and the icon a class that says its direction: `.icon-fwd` and
  `.icon-back` nudge 3 px, `.icon-out` (external) goes 2 px up-right, `.icon-up`
  and `.icon-lift` (social and brand marks) lift 2 px, `.icon-muted` goes from
  the subtext colour to the text colour. Hover counts on pointer devices only,
  keyboard focus (`:focus-visible`) always does the same, and the movement needs
  `prefers-reduced-motion: no-preference`. Buttons press to 96%, except text
  links and the buttons below. Icons inside prose stay still.
- **B, Motion state icons** for the controls whose icon is a state: copy (copy
  to check, back after 1.5 s), the theme toggle (sun, moon or monitor for the
  chosen theme, turning and scaling in), the mobile menu (bars into a cross) and
  search (the lens tilts on hover or focus). Lucide's shapes (ISC) redrawn as
  `m.*` elements, since `LazyMotion strict` rejects `motion.*`; timings after
  lucide-animated (MIT); 250 ms at most; `whileTap` scales to 95%.
  `MotionConfig reducedMotion="user"` does not stop opacity, `pathLength` or a
  path's `d`, so each icon checks `useReducedMotion()` and swaps at once.
- **Brand marks:** a GitHub repository shows the GitHub mark, not a generic
  folder, kept monochrome and unaltered as GitHub's rules ask (only its position
  and grey-to-text colour change). A WhatsApp mark, if a link ever needs one,
  keeps its official green (`#25D366`).

An e2e test checks that a hovered or focused arrow moves without a
reduced-motion preference and stays still with one, and that the copy, theme and
menu icons reach their states.

## Revision (2026-11-23, image lightbox)

Images (entity galleries, post figures, the Setup photo timeline) open in one
shared lightbox, `components/lightbox`, instead of the bare file:

- **Progressive enhancement:** each thumbnail stays a link to the file. Only a
  plain left click is intercepted; without JavaScript, or with a modifier key or
  the middle button, the browser opens the image itself.
- **Grow, not pop:** the large view grows out of its thumbnail with a Motion
  `layoutId` and shrinks back into it on close; stepping to another image slides
  it in. With reduced motion, `MotionConfig reducedMotion="user"` turns the
  layout animation off, so only the opacity fades.
- **Surface:** a Radix dialog (focus trap, Esc, the page made inert, focus back
  to the thumbnail) over a frosted backdrop of the page colour, with
  `.glass-float` controls of 44px. The caption names the dialog; without one,
  the alt text does, unseen.
- **Navigation:** arrows, ←/→ and a horizontal swipe. The swipe is started by
  hand (`dragListener={false}`) so the frame keeps
  `touch-action: pan-y pinch-zoom` and the browser's pinch-zoom still works.
- **History:** opening pushes `?photo=<gallery>-<n>`, so Back closes it and the
  URL deep-links the image; stepping replaces the entry. It does not use View
  Transitions, so it leaves page navigation and the header pill's backdrop
  alone.
- **Cost:** pages ship only the triggers; the dialog is a separate chunk,
  fetched on hover, focus or touch of a thumbnail. Content states each image's
  width and height, so the frame has its aspect ratio before the file arrives.

## Revision (2026-11-24, hero portrait: 1-bit Atkinson)

The hero avatar's ASCII art (2026-11-22) gives way to a 1-bit Atkinson dither,
option "P1a" of a side-by-side comparison; Bayer, mosaic, halftone and LED
renders were the runners-up.

- **Build:** `pnpm avatar:build` reads `public/images/hero.jpg` with sharp:
  greyscale, normalise, a mild contrast boost (`linear(1.15, -12)`), 192 cells
  across with the photo's ratio, then Atkinson at a 0.5 threshold (1/8 of the
  error to six neighbours, so flat areas stay clean). The dither is pure code in
  `packages/content/src/dither.ts`, tested without an image library.
- **Two masks, one dither:** the output is alpha only, ink opaque and the rest
  transparent, so CSS paints it in the theme's foreground (at 85%, as the ASCII
  was). Polarity follows the page: on dark, the ink draws the photo's lit pixels
  (`hero-dither-dark.png`); on light, its shadow pixels
  (`hero-dither-light.png`), the exact complement. Both themes show a positive
  portrait. Each is a 1-bit palette PNG of about 5 KB with no metadata, and only
  the active theme's one is fetched.
- **Crisp pixels:** the masks are stored at 4x with nearest neighbour, because
  most engines ignore `image-rendering` on masks and would blur a 192-pixel mask
  stretched to the box. 192 cells give exactly 2 CSS pixels per cell in the
  desktop hero (24rem).
- **Photo and lens:** unchanged. The real photo keeps its alt text, the lens
  around the pointer and the full reveal on focus or tap, and keeps `priority`:
  with the Spotlight on, the lens leaves the photo at opacity 1 under a mask,
  and Chrome reports it as the LCP (masks are not LCP candidates), so demoting
  it would delay the metric.
- **Layout:** the box keeps the photo's 580 × 780 ratio before anything loads,
  so nothing shifts. The ASCII helpers, their tests and the generated grid are
  gone.

An e2e test checks, in both themes, that the dither layer is hidden from
assistive technology, uses that theme's mask, and that the mask stays under 10
KB; and that focus shows the whole photo.

## Revision (2026-12-11, icon system)

The owner found the site's icons uneven: some section headings had one, their
siblings did not, and labels, footer links and facts had none. After comparing
three treatments in a prototype, the owner chose the chip.

- **One family:** Lucide for every interface icon, stroke 1.75 where the icon is
  new. Brand marks stay official (Simple Icons, Devicon), never a Lucide
  stand-in.
- **Headings:** every section heading carries its icon in a soft accent tile
  (`IconChip` in `components/icon-chip.tsx`): `size-8` beside an h2, `size-7`
  beside an h3 or a compact title such as the career and project detail
  sections, the icon in `--primary`. `SectionHeading` and `AnchorHeading` take
  it through their `icon` prop.
- **Labels:** small uppercase labels (footer group titles, the Ask chat's
  suggestions, follow-ups and sources, an ADR's "why") pair a `size-3.5` icon in
  `--primary` with the text (`IconLabel`).
- **Links and facts:** footer links and the About number tiles carry a muted
  icon that lifts on hover (`icon-lift icon-muted`); project facts get a
  `size-3.5` accent icon. Back to top uses `icon-up`.
- **Decorative:** every icon is `aria-hidden`; the text beside it names the
  thing. No icon replaces a label.

## Revision (2026-12-11, alive but elegant motion)

The owner wanted the site to feel more alive and chose the "alive but elegant"
level: short, purposeful motion, never a loop. Animate UI's icons were the
reference, but they need Motion's full `motion` component, which the app's
strict `LazyMotion` forbids (and which would add script to every page), so its
gestures were adapted instead:

- **Animated icons** are CSS keyframes in `globals.css` (`.icon-spin`,
  `.icon-wiggle`, `.icon-pop`, `.icon-write`), triggered like the other icon
  classes by a hovered or focused `group/link`: the main navigation (each item
  has its gesture in `nav-items.ts`), the hero's Ask and Contact buttons and the
  Ask launcher. No JavaScript, so server components keep them.
- **Chips** settle in as their heading scrolls into view, where the browser has
  view timelines (`animation-timeline: view()`); elsewhere they just show.
- **Counting numbers** (`components/motion/count-up.tsx`): the About number
  tiles count up from zero the first time they scroll into view. The server
  renders the final value; only a number that starts below the fold resets, off
  screen.
- **The page index** (posts and About) slides one marker to the section being
  read, with a shared `layoutId`.
- **About** gets the posts' reading progress bar.

Every effect plays once, animates only transform, scale, rotation or opacity,
and stays still under `prefers-reduced-motion` (numbers keep their final value,
the marker jumps). The Lighthouse budget still gates every change.

## Revision (2026-12-17, Liquid Glass on every page)

PR #220 dressed the home as dark Liquid Glass over a lit hexagonal grid. The
owner wanted the same palette and the same living background everywhere, light
and dark, so the home's tokens moved into the global theme
(`packages/ui/src/styles/globals.css`), the one source now; `home-lambda.css`
keeps only what is the home's own (its typeface, the hexagon cells, the case
rows and their diagram). Graphite + sage is retired.

- **Palette:** a neutral graphite page (`#0b0b0d`) or near-white (`#f5f5f5`),
  never a blue. One accent from the NixOS brand guide, Argentinian Blue
  `#5fb8f2`, as `--primary`, `--ring` and `--brand` in dark; in light a darker
  ink of it, `#17527f`, carries text and focus, and `#5fb8f2` stays a fill
  (`--accent-fill`, with `#0b0b0b` on it). Afghani `#4d6fb7` appears only in
  gradients. No gold.
- **Background:** the lit grid in `components/backdrop.tsx`, the house honeycomb
  in faint blue lines and one soft light drifting over it, moved by transform
  only. The dot grid and the sage glow are gone. Reduced motion stops the light
  near the top left; more contrast removes the grid.
- **Surfaces, three levels:** glass (`.pane`: a thin tint, backdrop blur, a
  specular rim) on the floating layer only, the header, the chat, outline
  buttons and list or card headers; the floating tint (`--glass-tint`, 80%) for
  the header pill and popovers; and a near-solid sheet (`--sheet`, 90%, no blur)
  for content cards (`.glass` now draws one) and the chat panel. Long text, a
  post, a career story, an ADR, sits on the opaque reading surface. Reduced
  transparency, more contrast or no `backdrop-filter` turn every level into an
  opaque card with a border.
- **Lanes:** career is the accent; project is teal, study green, writing a lilac
  blue drawn from Afghani (`#34508f` light, `#9aaef0` dark; it was clay until
  2026-12-20, when the owner removed the last orange from the site). None is
  pink, purple, magenta or gold.
- **Contrast at the brightest point:** every text colour was fitted (×0.97
  steps, as before) to at least 4.6:1 at the centre of the light and on a lit
  grid line there, bare, under thin glass, the floating tint and a sheet, and on
  the card and muted fills. To let `#5fb8f2` itself pass as text in dark, the
  dark light is a little dimmer than the home's first cut: a 24% glow (was 28%)
  and lit lines at 12% (was 20%). Light keeps 34% and 40%.

The lowest ratio is the worst of those surfaces, always on the lit line.

| Token          | Light     | Lowest | Dark      | Lowest |
| -------------- | --------- | ------ | --------- | ------ |
| page           | `#f5f5f5` |        | `#0b0b0d` |        |
| card, popover  | `#ffffff` |        | `#141414` |        |
| muted fill     | `#ebebeb` |        | `#1c1c1c` |        |
| border         | `#d6d6d6` |        | `#2a2a2a` |        |
| text           | `#141414` | 11.16  | `#eeeeee` | 8.77   |
| subtext        | `#4a4a4a` | 5.37   | `#c6c6c6` | 5.96   |
| accent, career | `#17527f` | 4.99   | `#5fb8f2` | 4.66   |
| project        | `#0d5c54` | 4.75   | `#4fcbb8` | 5.12   |
| study          | `#365b21` | 4.75   | `#96cc6e` | 5.41   |
| writing        | `#34508f` | 4.73   | `#9aaef0` | 4.69   |
| destructive    | `#9e221b` | 4.71   | `#f3968b` | 4.63   |

White on `#17527f` is 8.2:1 and `#0b0b0b` on `#5fb8f2` is 9.0:1. Share cards and
`theme-color` use the same values (the cards in dark).
