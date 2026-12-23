---
name: weekly-news
description: Build a draft edition of The Roorkee Weekly, the newspaper-style page at /weekly, from the past week's news (Roorkee, IIT and research, nearby towns, nation, sports). Use when asked to create, refresh or preview the weekly news page, or when run on a schedule. Writes local draft files only; publishes only when the user asks.
---

# The Roorkee Weekly

Output is two files, `data/weekly/<YYYY-MM-DD>.json` and `<YYYY-MM-DD>.hi.json` (Hindi, served at `/weekly/hi`),
shaped as `WeeklyEdition` in `lib/weeklyEditions.ts`. The page code already
exists; do not edit it to add an edition. Copy the latest files in
`data/weekly/` as the model. Set `label` to `"Draft"` until the user approves,
then remove it so the page reads "Sunday edition".

## One edition per week

Get the date from `node .claude/skills/weekly-news/edition-date.js`. It is always
that week's Sunday. If files for that date already exist, **update them**: add new
stories, refresh the scoreboard, weather and gold, and keep the user's earlier
edits. Never create an edition under any other date, however often you run.

**Do not commit, push, deploy or write to Firestore.** The user reviews the draft
and decides what happens next.

## 1. Gather (the past 7 days only)

| Section | Where | Stories |
|---|---|---|
| Roorkee | amarujala.com/uttarakhand/roorkee first, then `node --env-file=.env .claude/skills/weekly-news/week-news.js` and web search | 3-6 |
| IIT & Research | same list | 2-3 |
| Nearby: Haridwar, Muzaffarnagar, Saharanpur, Dehradun, Mussoorie | amarujala.com, royalbulletin.in, web search | 3-4 |
| Nation | outlookindia.com/national, web search | 3 |
| Sports | newsonair.gov.in/category/sports, web search | 2-3 |

The database list is noisy. Drop stories that only mention Roorkee in passing,
and keep one report per event. Local Hindi outlets carry most town news. Leave
out a section rather than pad it.

### Sports scoreboard (`sports`)

Recent India results with scores and series standing, and fixtures for the next
3 weeks (newsonair.gov.in, then Wikipedia tour pages). Set `unconfirmed: true` on
any fixture not read directly from a fixture listing. Give times only when the
source states them as IST.

### Weather (`weather`)

`node --env-file=.env .claude/skills/weekly-news/forecast.js en` (and `hi`)
prints the block for the next 7 days, from today. Run it on the day the
edition is drafted and paste the output in unchanged.

### Gold and silver (`gold`)

Take the latest **dated** row from ibjarates.com (per 10 g gold, per kg silver,
before GST and making charges). `asOf` is that row's date, not today's. Do not
use the undated live figures, and never estimate a Roorkee price. If no dated
rate can be read, leave `gold` out.

## 2. Read and write

Open every article with the `web-fetch` agent, and check its publication date is
inside the week.

- Write one full paragraph per story (about 60-140 words) **in your own words**.
  Never copy sentences. No news photos.
- State only what the article says. Attribute allegations and claims; keep them
  apart from findings. Where a report contradicts itself, leave the figure out.
- Do not name accused private individuals, victims or minors. Avoid stories that
  turn on a crime against a person.
- If a page is blocked, paywalled or unreadable, **never summarise from the
  headline**: put the headline and link under `also`.
- If a site refuses the fetch, do not work around it.

### Hindi edition

Translate the finished English edition; add no facts. Keep the same stories in the
same order, keep attributions ("alleged", "according to") exactly as strong, set
each section's `key` to its English name, and use the Devanagari spellings from
Hindi sources for names.

## 3. Check

Start the dev server (`preview_start`, name `rke-nextjs-dev`), open `/weekly` and `/weekly/hi`,
and check both render with every section. Then report to the user: story count per
section, what could not be read, and any story they should look at closely
(anything naming a person or making an allegation).

In a scheduled or unattended run, skip the browser check if it needs approval,
and stop after reporting.

## 4. Publish (only when the user asks)

Remove `label`, then commit the two data files on a branch from `origin/develop`,
open a PR into `develop`, check the preview, and release `develop` to `master`
(see the `commit-push-pr` skill). Editions are built at deploy time.
