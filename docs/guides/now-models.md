# Models in use on /now

The /now page has a "Models I'm using now" section (anchor `#models`): each
model links to its card, with the logos and names of what runs it and, when
written, why the owner uses it. The list lives in `content/now/models.yaml` and
is also a search document and a passage for the site chat.

## Two kinds of items

| `source`     | Who writes it                     | What the sync does with it   |
| ------------ | --------------------------------- | ---------------------------- |
| `manual`     | the owner, by hand (local models) | never touches it             |
| `openrouter` | the weekly sync                   | replaces it with the new top |

Each item has a `name`, an `https` `url`, `runs` (technology ids from
`content/taxonomies/technologies.yaml`; `pnpm content:check` rejects unknown
ones), an optional localized `why`, and its `source`. Bump `updatedAt` when you
change the list by hand.

## The weekly sync

`pnpm now:models` (`apps/web/scripts/sync-models.ts`):

1. Reads the owner's OpenRouter activity for the last 30 days
   (`GET /api/v1/activity`, which needs a management key).
2. Sums prompt and completion tokens per model and keeps the top five.
3. Names them from the public catalog (`GET /api/v1/models`) and links each to
   `https://openrouter.ai/<id>`.
4. Rewrites the `openrouter` items of `models.yaml`, keeping the manual ones and
   the comments, and skips a model already listed by hand or named in `exclude`.
   A model still in the top five keeps its item as written, `why` and comments
   included. `updatedAt` moves to today only when the list changed.

Only model names and links are written or printed: never tokens, spend or the
key. The ranking and the merge are pure functions in
`apps/web/src/lib/now-models-sync.ts`, tested without network.

`.github/workflows/now-models.yml` runs it every Monday at 12:00 UTC (and on
demand). When the file changes, it pushes the `bot/now-models` branch and opens
or updates the pull request "chore(now): models in use". Review it, add a `why`
before merging, and move what should not be public to `exclude` (its OpenRouter
id, e.g. `particle-ai/particle-1`) so the next run does not bring it back.

The ranking counts every request on the account: every API key (this site's chat
has its own) and the OpenRouter chatroom. On 2026-12-09 the site's key had no
usage, so it does not skew the list; filter by `api_key_hash` if it ever does.

A pull request opened with `GITHUB_TOKEN` does not start CI: close and reopen it
to run the checks, or later swap the token for a fine-grained PAT or a GitHub
App token.

## Setup (owner)

1. Create a management key at
   [openrouter.ai/settings/management-keys](https://openrouter.ai/settings/management-keys).
2. Add it as a repository secret (the value is read from the prompt, not from
   the shell history):

   ```sh
   gh secret set OPENROUTER_MANAGEMENT_KEY
   ```

3. In Settings → Actions → General, enable "Allow GitHub Actions to create and
   approve pull requests".

Without the secret the workflow skips with a notice. To run the sync locally,
put the key in your environment for that one command and never in a file of the
repository.
