# Source rules — acquisition and indexing

Read this file before fetching or updating sources, or building / updating `./sources/INDEX.md`.
`./sources/SOURCES.md` (approved sources, scopes, per-source procedures) and `./sources/INDEX.md` stay where they are.

### Source acquisition

The approved online sources are listed in `./sources/SOURCES.md`. Only the URLs and scopes listed there are approved. Do not fetch anything else without asking. When asked to acquire sources:

- Save each page as Markdown in `./sources/<source-id>/`, one file per page, keeping its title, its URL and the date it was retrieved at the top of the file.
- Apple Developer documentation pages are rendered with JavaScript. Fetch the Markdown version instead by adding `.md` to the page URL (for example `https://developer.apple.com/documentation/accessibility.md`). Links written as `doc://com.apple.documentation/<path>` map to `https://developer.apple.com/<path>.md`.
- Follow child links only within the scope and depth set in `SOURCES.md`. Log every skipped or failed URL in `./sources/FETCH_LOG.md`.
- Never edit the content of a saved source. Only the header (title, URL, retrieval date) may be added.
- A hub page that only lists links is not evidence. Cite the page that actually states the fact.

Before you write any component content, if `./sources/INDEX.md` does not exist, create it: list every source file, its title, its origin (WCAG 2.2, W3C MATF, Apple HIG, Apple developer docs, Android developer docs, MagentaA11y, etc.), its scope, and the components it covers. Do not rely on file names: check each file's actual content and language, and record mismatches in INDEX.md.

Reading strategy (the corpus is large):
- To build INDEX.md, an inventory is enough: each file's header, its list of pages or sections, and keyword counts. INDEX.md must state that it was built this way.

Per-source procedures live in `./sources/SOURCES.md` and are followed as written there, notably: repositories cloned with `git clone --depth 1` into a temporary folder outside the project, only the in-scope files copied, the commit hash recorded in the file headers, the clone deleted afterwards; pages that cannot be fetched automatically are saved by the user and listed in `./sources/MANUAL_TODO.md`.
