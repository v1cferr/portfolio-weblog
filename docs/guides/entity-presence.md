# Entity presence: being one person to search engines

Goal: Google (and the AI answers built on it) treats "Victor Ferreira",
"v1cferr" and "V1C" as **one person**, the owner of `v1cferr.dev`, so a search
can show sitelinks, a knowledge panel and an AI Overview that describe them
correctly.

The site already states who the owner is (`Person` JSON-LD with `sameAs`, see
[seo.md](seo.md)). This guide covers the other half, the profiles **outside**
the site, which only the owner can edit. Google builds its Knowledge Graph by
reconciling sources that agree with each other; profiles that use the same name,
photo and bio and link back to the site are what make that reconciliation work.

## What to expect

| Result on the page | How it appears                                          | What the owner controls                                         |
| ------------------ | ------------------------------------------------------- | --------------------------------------------------------------- |
| Sitelinks          | Automatic, for navigational queries ("v1cferr")         | Clear page titles and structure (done); time                    |
| Knowledge panel    | Automatic, once Google has an entity for the person     | Consistent profiles, `sameAs`, independent references, Wikidata |
| AI Overview        | Built from Google's index for the query                 | The same facts, in the same words, everywhere                   |
| Search profile     | `profile.google.com/claim`, needs a large follower base | Not an option for now                                           |

There is no form to request a knowledge panel. "Victor Ferreira" is a very
common name, so the realistic target is the handle ("v1cferr") and the name with
a qualifier ("Victor Ferreira v1cferr", "Victor Ferreira IA São Carlos"). When a
panel appears, use **Claim this knowledge panel** at its bottom; verification
goes through the Search Console property the owner already has.

## The canonical bio

Use these exact words, derived from `content/profile/profile.yaml` (`name`,
`headline`, `summary`, `location`). If the profile changes, update this section.

- **Name**: Victor Ferreira
- **Handle**: v1cferr (the same everywhere)
- **Headline**: AI Systems Analyst / Analista de Sistemas de IA
- **Short bio (en)**: I take AI from prototype to production: local and hosted
  models, answers that cite their sources, schema-validated outputs, and models
  that classify and route before anything is generated.
- **Short bio (pt-BR)**: Levo IA do protótipo à produção: modelos locais e via
  API, respostas que citam as fontes, saídas validadas por schema e modelos que
  classificam e roteiam antes de gerar.
- **Location**: São Carlos, SP, Brazil
- **Website**: `https://v1cferr.dev`
- **Photo**: the same one as the site (`apps/web/public/images/profile.jpg`)

Most profiles show "Victor F." today. The full name ties an account to the
entity more strongly, so switching to "Victor Ferreira" helps; keeping the
initial is the owner's call (privacy), and the handle plus the link to the site
still connect them.

## Per-profile checklist

Each line: full name, the handle, the bio above, the photo, and the website
field pointing at `https://v1cferr.dev`. State found on 2026-12-09.

| Profile         | In `sameAs` | To do                                                                      |
| --------------- | ----------- | -------------------------------------------------------------------------- |
| GitHub          | yes         | Add Bluesky, DEV and YouTube under social accounts (today only LinkedIn)   |
| LinkedIn        | yes         | Website field `v1cferr.dev`; headline as above                             |
| X               | yes         | Website field and bio                                                      |
| YouTube         | yes         | Channel description with the bio; link to the site in the channel links    |
| ORCID           | yes         | Add `v1cferr.dev` under websites; employment (FAI·UFSCar) and education    |
| Lattes          | yes         | Add the site as the personal page; keep the summary in sync                |
| Credly          | yes         | Full name and the site link in the profile                                 |
| Bluesky         | yes         | Handle is the verified domain; replace the old bio                         |
| DEV             | yes         | Bio and location are out of date ("Ribeirão Pires", older headline)        |
| Docker Hub      | yes         | Already links to the site; display name "Victor Ferreira"                  |
| GitLab          | yes         | Add the website and the bio                                                |
| Hugging Face    | yes         | Add the website, the bio and the GitHub link                               |
| HackerRank      | yes         | Add the website                                                            |
| Microsoft Learn | yes         | Display name and the site                                                  |
| Instagram       | yes         | Website field `v1cferr.dev` and the bio                                    |
| Threads         | yes         | Follows Instagram's profile; add the site link                             |
| Mastodon        | yes         | Bio, and `https://v1cferr.dev` as a profile field (verified by `rel="me"`) |
| Medium          | no          | Empty account; leave out unless it gets used                               |

A profile goes into the site's `sameAs` by adding it to `identities` (or
`links`, for the icon rows) in `content/profile/profile.yaml`; only accounts
verified as the owner's go there.

## Wikidata

A Wikidata item is one of the strongest signals for a knowledge panel, but an
item about a person needs **independent, serious references**; one created by
the person, citing only their own site and profiles, is likely to be deleted.
The owner chose (2026-12-09) to wait until such references exist.

What counts: a staff or team page at FAI·UFSCar or UFSCar naming the owner, a
talk or event listing, a news article, an academic publication, or a credential
issuer page. When one exists, the item takes:

- `instance of` human; `given name` Victor; `family name` Ferreira
- `occupation` computer scientist / software engineer (whichever the reference
  supports)
- `employer` FAI·UFSCar (with the reference)
- `official website` `https://v1cferr.dev`
- Identifiers: ORCID iD, Lattes ID, GitHub username, X username, YouTube channel
- Then add the item's URL to `identities`, so `sameAs` points at it

## Monitoring

See [seo.md](seo.md#monitoring) for the Search Console routine and the monthly
check.
