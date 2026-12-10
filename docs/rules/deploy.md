# Commit and deployment rules

Read this file before any commit, push or deployment, and follow it.

- Commit or push only when the user asks. Before committing, show the list of files to be committed and wait for the user's OK.
- Never commit third-party source copies: every folder under `sources/` except `sources/observed/` is git-ignored (`.gitignore`), including `sources/local/` and `sources/research/`. `SOURCES.md`, `INDEX.md`, `FETCH_LOG.md` and `MANUAL_TODO.md` stay tracked. Check the staged list against this before committing.
- Never commit secrets: no `.env` file, tokens, keys or credentials.
- The site is published as a preliminary version: keep the "Preliminary version" banner (`prelim.*` strings) on the deployed site.
- Before deploying, the build passes, the data checker passes, and the responsive / 200% text check passes on the home, button and methodology pages (see `docs/rules/ui-accessibility.md`), plus the pre-commit checklist in that file.
- Deployment: GitHub Pages through `.github/workflows/deploy.yml`, triggered by a push to `main` (or a manual `workflow_dispatch`).
- If deployment needs the user to log in to a service, stop and tell them what to do.
