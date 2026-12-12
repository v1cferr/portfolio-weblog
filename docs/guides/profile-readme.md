# Profile README

The GitHub profile README
([v1cferr/v1cferr](https://github.com/v1cferr/v1cferr)) is built from this
repository's `content/` and the published feed. It rebuilds on its own once a
day; after each production deployment of the hub,
[`.github/workflows/profile-readme.yml`](../../.github/workflows/profile-readme.yml)
also sends it a `repository_dispatch` of type `hub-updated`, so a change here
shows up there within minutes.

Changes to the shape of `content/profile/profile.yaml` or `content/projects/*`
must stay additive: the README's scripts parse them.

## Setting up the token

The dispatch needs a token that can write to the README repository. Only the
owner creates it:

1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate new
   token.
2. Repository access: **Only select repositories** → `v1cferr/v1cferr`.
3. Permissions: **Contents: Read and write** (nothing else). Pick an expiry and
   note it.
4. Store it in this repository without echoing it:

   ```sh
   gh secret set PROFILE_README_TOKEN --repo v1cferr/portfolio-weblog
   ```

5. Test: Actions → Profile README → Run workflow. The job should print
   `HTTP 204`, and a "Refresh the generated bits" run should start in
   v1cferr/v1cferr.

Without the secret the job skips with a notice. When the token expires the job
fails with HTTP 401: create a new one and repeat step 4.
