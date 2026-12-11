# 0023. The Duolingo streak on About, credited to the bot that keeps it

- Status: accepted (2026-12-10, decided with the owner)
- Partly supersedes: [0004](0004-drop-supabase-and-personal-integrations.md),
  for Duolingo only

## Context

The owner wants their Duolingo streak on the site. It is long (652 days on
2026-12-10), but the owner does not keep it alone: duo-streak-daemon, a private
project of theirs, runs a daily practice session with Playwright and a local
model. Showing the number as daily study would state something that is not true
about the owner, which the site never does.

Duolingo has no official public API. Its web app reads a public profile at
`www.duolingo.com/2017-06-30/users?username=<name>`, which needs no credentials
and returns the current streak and its start date.

## Decision

- **Credit the bot.** The streak always appears together with a note that a bot
  the owner built keeps it alive, linking to the duo-streak-daemon project page.
  The number is never shown alone.
- **On About, beside English.** It belongs to language learning, not to the
  hero.
- **Server only, read only.** `lib/duolingo.ts` (`server-only`) asks for the
  owner's public profile (the username is in `content/profile/profile.yaml`) and
  keeps only the streak length, its start date and the course. No secret is
  involved. The answer is cached for 6 hours, so visitors never call Duolingo.
- **Silent on failure.** The endpoint is unofficial and may change. Anything
  unexpected hides the line; the page renders as before.
- **The homelab stays home.** The daemon already knows the streak, but its stack
  is LAN-only by design, so the site reads Duolingo directly instead.

## Consequences

- Saying in public that a bot keeps the streak may go against Duolingo's terms
  and put the account at risk. The owner accepted this.
- If Duolingo changes or closes the endpoint, the line disappears until
  `parseStreak` is adapted; `test/duolingo.test.ts` pins the shape.
- If the bot stops and the streak is kept by hand, the credit must change too.
