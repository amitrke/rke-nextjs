---
name: upgrade-majors
description: rke-nextjs rules for major-version upgrades (coupled package groups, packages pinned on purpose, validation incl. full build, Vercel/Firestore constraints, smoke-test checklist). Used by the shared major-version-upgrade skill; use directly when asked which majors are available or to upgrade one in rke-nextjs.
---

# Major upgrades: rke-nextjs rules

Follow the shared `major-version-upgrade` user skill for the procedure; this
file only adds what is specific to this repo. Where they differ, this file wins.

## Repo facts

- Package manager: **Yarn 1** (`yarn.lock`). Inventory with `yarn outdated`
  (red rows = majors). Node **24** (CI `node-version: 24`, `engines: 24.x`).
- Branches: integration `develop` (preview.roorkee.org), production `master`
  (www.roorkee.org). Upgrade PRs go to `develop` only.
- Commit/PR style: the `commit-push-pr` project skill (gitmoji, e.g.
  `⬆️ Upgrade TypeScript to 7`).
- CI: `typecheck.yml` (`yarn install --frozen-lockfile`, `npx tsc --noEmit`) on
  PRs to `develop`/`master`; `lint.yml` (Oxlint) and CodeQL on `master` only, so run
  Oxlint locally.

## Vercel / Firestore constraint

Vercel builds only `master` and `develop` (Ignored Build Step), and every build
reads Firestore for static generation. So:

- PR branches don't get a Vercel preview: the **local full build is the only
  build check before merge**. Always run it.
- One upgrade PR merged into `develop` at a time, and not on the same day as the
  weekend run's `deps/batch-*` merge. Don't open a second upgrade PR while one is
  unmerged, unless the user asks.
- After the user merges, check the `Vercel` commit status on the new `develop`
  head (see the weekend skill's post-merge check) before starting the next one.

## Coupled groups (upgrade together, one PR)

Dependabot groups the first two the same way.

| Group | Packages |
|---|---|
| react | `react`, `react-dom`, `@types/react`, `@types/react-dom` |
| nextjs | `next` (+ check `@sentry/nextjs` peer range on `next`) |
| typescript | `typescript` (Next.js type-checks through the `tsc` CLI, `experimental.useTypeScriptCli` default on; check Next supports a new TS major) |
| lint | `oxlint` (0.x/1.x minors can add rules: rerun and compare findings) |
| firebase | `firebase` (client), `firebase-admin` (server/API routes): separate majors, but upgrade one at a time and smoke-test auth + Firestore reads |
| fontawesome | `@fortawesome/fontawesome-svg-core`, `free-brands-svg-icons`, `free-solid-svg-icons`, `react-fontawesome` |
| tailwind | `tailwindcss`, `@tailwindcss/postcss`, `postcss` |
| editor | `draft-js`, `react-draft-wysiwyg`, `draftjs-to-html`, `@types/draft-js`, `@types/react-draft-wysiwyg` |

## Do not upgrade (pinned on purpose)

| Package | Pin | Why |
|---|---|---|
| `immutable` (under draft-js) | `resolutions` `**/draft-js/immutable` and `**/@types/draft-js/immutable` `^3.8.3` | draft-js doesn't support immutable 4/5; forcing 5 crashed the post editor ("getKey is not a function", commit 9931fc7). The top-level `immutable` 5.x is for sass and is fine. |
| `jose` | `resolutions` `^5.9.6` | Security pin for `firebase-admin → jwks-rsa → jose` (commit d4a2dba). Only lift it when `firebase-admin`'s `jwks-rsa` declares jose 6, never by changing the resolution alone. jose 6 is ESM-only and `jwks-rsa` still `require()`s it, which fails on Vercel with ERR_REQUIRE_ESM (broke production 2026-12-23), so also confirm server routes on a Vercel preview. |
| `lodash`, `uuid` | `resolutions` `>=` | Security floors, not upgrade targets. Leave as is. |
| `draft-js` | `^0.11.7` | Unmaintained; no newer major. Replacing the editor is a project, not an upgrade. |

## Validation (in the worktree, in this order)

1. `yarn install --frozen-lockfile` after the bump (Yarn 1.22, Node 24).
2. `npx tsc --noEmit`
3. `npx oxlint`
4. No test suite: say "no tests".
5. **Full build**: copy `.env.local` from the main checkout
   (`C:\Users\amitr\dev\source\roorkee\rke-nextjs\.env.local`) into the
   worktree (gitignored; never print or commit it), run `yarn build` once, then
   delete the copy with the worktree. Build reads Firestore: run it once, not in
   a loop. If `.env.local` is missing from the main checkout, don't open the PR:
   report that the build couldn't run and ask the user to restore it (variables
   are listed in `CLAUDE.md`; values come from Bitwarden per dev-registry).
6. `yarn audit --level moderate` before vs after.

## Smoke-test checklist (put in the PR body)

Run `yarn start` on the built worktree (or `yarn dev`) and check:

- [ ] Homepage renders with latest news/posts and images
- [ ] A post page (`/post/[category]/[slug]`) and an album page render
- [ ] Sign in works (Firebase Auth) and `/myaccount` loads
- [ ] Post editor (`/account/editpost`) opens, edits and saves (draft-js)
- [ ] A weather page (SSR) and `/sitemap.xml` respond
- [ ] No new errors in the browser console or server log (Sentry init still works)

## Known state (update when it changes)

- 2026-12-07: ESLint replaced by Oxlint so `typescript` could move 6 → 7
  (typescript-eslint 8.75 only supports `<6.1.0`; its TS 7 backend is
  experimental). Next 16.5 builds with TS 7 via the `tsc` CLI. Oxlint does not
  flag anonymous `Foo.Bar = () => …` components (`react/display-name`), which
  ESLint did.
