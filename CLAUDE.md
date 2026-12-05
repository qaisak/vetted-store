# Skillshelf: notes for Claude

Skillshelf is "the app store for open source": free apps, AI skills and connectors from GitHub, each checked by reading its code and explained in plain English. [README.md](README.md) has the full detail; [PRODUCT.md](PRODUCT.md) says who it's for; [DESIGN.md](DESIGN.md) has the look. [HANDOFF.md](HANDOFF.md) is from November 21, 2026 and partly out of date (the site is no longer an artifact): where it disagrees with README, README wins.

## The four parts

| Part | Where | Live at |
|---|---|---|
| The site, one HTML file | `pipeline/template.html` → `pipeline/build.mjs` → `vetted-store.html` | https://qaisak.github.io/getskillshelf/ |
| The connector (MCP server, visit counts, suggestions) | `connector/`, a Cloudflare Worker with the D1 database `skillshelf` | https://skillshelf.skillshelf.workers.dev (`/mcp`, `/stats`, `/suggestions`) |
| The Skillshelf bar, a Claude Code plugin | `plugins/skillshelf/` (hooks module `hooks/register.tsx`) | `/plugin install skillshelf --marketplace qaisak/vetted-store` |
| The skill marketplace | `.claude-plugin/marketplace.json`, written by the build | the same marketplace |

Edit `pipeline/template.html`, never `vetted-store.html` by hand.

## Commands

- **Build the site:** `node pipeline/build.mjs data/data.json pipeline/template.html vetted-store.html data/scan-reports data/purpose.json`
- **Test the site:** `node pipeline/flows.cjs` and `node pipeline/smoke.mjs vetted-store.html`. Both need Playwright (`npm i playwright@1.49.1` in a scratch folder, then point `NODE_PATH` at its `node_modules`). Set `PW_CHANNEL=chrome` to use the installed Chrome instead of downloading a browser. A smoke "problem" that is only `ERR_CONNECTION_CLOSED` is a network blip, not a bug.
- **Test the connector:** `node connector/test/worker.test.mjs`. Deploy it with `npx wrangler deploy` from `connector/` (run `npm install` there first).
- **Test the bar:** `claude plugin test plugins/skillshelf`, then `claude plugin validate plugins/skillshelf`. Bump `version` in `plugins/skillshelf/.claude-plugin/plugin.json` when the bar changes.

## Publishing

1. Build and test.
2. Commit, then push to `main` on https://github.com/qaisak/vetted-store.
3. Publish the site: `node pipeline/publish-site.mjs <clone of https://github.com/qaisak/getskillshelf>`, then commit everything in that clone (`git add -A` is right there: it holds only the site) and push `main`. GitHub Pages serves it about 30 seconds later. The site is more than one file now: the page, `og.png`, the pictures in `img/` (loaded as they scroll into view), one small page per listing in `l/` (for link previews), `sitemap.xml`, and `checks.js` (the full scan findings and Purpose Check details, which a listing page loads when it opens, so the page itself stays under 1 MB). The script copies all of them and removes ones the build no longer makes.

Show the owner a staging copy before anything goes live: the same script into an empty folder, published as a private Claude artifact.
4. If the connector changed, run `npx wrangler deploy` from `connector/`.

Everything is owned by the owner's personal GitHub account (`qaisak`) and personal Cloudflare account. Other people work on it as invited GitHub collaborators and Cloudflare members. `connector/wrangler.toml` names the Cloudflare account, so `wrangler` deploys there whichever member is logged in.

The old addresses, getskillshelf.pages.dev and skillshelf-dgcx.onrender.com, only redirect to the site. README says how to redeploy them. Run any `wrangler pages` command from a folder with no `wrangler.toml` in it, never from `connector/`. Share the github.io address, not a pages.dev one: LinkedIn warns on every pages.dev link.

## Rules the owner set

- Only real data, nothing invented. Never call a project unsafe without reading its code.
- Free scans only, and no reviewing scanner flags by hand: the visitor's own Claude checks the code on their computer before installing.
- Calm and clear over copying Apple. Curate hard, and keep tiny projects out of the spotlight.
- Plain English for the owner and on the site.
- A skill installed through Skillshelf must work without the person typing a slash command.
- Never write the phrases the owner banned with the bar's Flag slop, anywhere.
- Stage files by path, never `git add -A`. Don't commit a change that is only line endings (`data/sources.json` shows one). Leave `checkup/skills/skillshelf-checkup/skillshelf-data.json` alone.
- Keys and tokens stay in environment variables, never in a file. The build blanks key-shaped text in the embedded data, because GitHub's push protection rejects it.
- Don't turn on Impeccable's design hook. Don't scrape Instagram or LinkedIn.

## Plugin engine gotchas (the bar)

- A function that takes `$` must be declared at the top level of `register.tsx`, or the module doesn't load.
- When an atom's fields change, change its `shape` tag (`skills` is on `skills-3`).
- In tests, the engine hands `fs.*` hooks Windows-style paths; compare with backslashes turned into slashes.

## Windows and OneDrive

- If `git push` fails with a TLS or schannel error, retry with `git -c http.sslBackend=openssl push`.
- OneDrive can lock files under `.git`. "Permission denied" while Git deletes `.git/worktrees/...` is harmless.
