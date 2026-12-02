# Reference gallery: approved covers and in-article visuals

Look at the two sheets ONCE per batch (`covers-sheet.jpg`, `visuals-sheet.jpg`) and put your own contact sheet beside
them: a new cover or visual must read as a sibling. Copy the system and the language; never copy a layout whose shape
does not fit your content, and never reuse a backdrop photo outside its series. Reviewed 26 Nov 2026 (visibility =
how well the backdrop photo reads, /10; house target ~7). Add approved work with `scripts/gallery-add.mjs`.

## Covers (`covers/*.jpg`, 800x450 copies of the 1200x675 finals)

**Copy these first:** `oneoff-licensing-decree` (vivid on-topic photo at 7/10, the full element set including the
rule, a pivot that carries the idea), `oneoff-hiring-without-team` (the photo tells the story, the pivot is the
tension word), `news-week-in-review` (a bright scrim still keeps white text legible; news only).

| File | Kind | Backdrop | Pivot | Vis. | Note |
|---|---|---|---|---|---|
| oneoff-licensing-decree | one-off | fruit market stalls (traders) | RULEBOOK | 7 | **exemplar** |
| oneoff-hiring-without-team | one-off | open office, people at work | WITHOUT | 7 | exemplar; predates the rule bar |
| oneoff-work-permit-decree | one-off | airport arrivals hall | PERMIT | 6 | good fit; credit bottom-left |
| oneoff-asean-energy | one-off | wet street with figures | ENERGY | 5 | weak topic link: pick a subject that shows the topic |
| oneoff-company-setup-cost | one-off | dusk skyline | COST | 3 | **too dark**: do not copy the photo choice |
| oneoff-marketing-strategies | one-off | night walking street | 2027 | 2-3 | **too dark, and a year is a weak pivot** |
| oneoff-pt-pma-indonesia | one-off | Jakarta roundabout at dusk | INDONESIA | 3-4 | dark; a place name is a weak pivot |
| series-ai-pillar | AI series | abstract navy + code fragments (sanctioned variant) | VIETNAM | n/a | pivot box stops before the colon: keep punctuation cleanly in or out |
| series-ai-8-roi | AI series | same abstract treatment | AI ROI | n/a | series shares the backdrop |
| series-legal-1 | Legal series | night skyline | WHAT CHANGED | 3 | dark (older series scrim) |
| series-legal-9 | Legal series | night bridge, city lights | WHICH CODE | 4 | lights carry it |
| series-sgvn-1 | SGVN series | night city + side arc rings | IN VIETNAM? | 3 | **arc rings are removed from the house system: never reproduce** |
| news-week-in-review | news | HCMC daylight skyline, blue chip | REVIEW | 8 | news canon (see `references/news.md`) |

**What never varies:** logo plate + chip centred as one row at top 112 (chip vertically centred on the plate), Oswald
caps headline at 292 (max 2 lines, under 750px), 82x6 green rule at 466 (on every new cover; the older covers lack it),
Barlow tagline at 504, all content inside x 215-985 / y 70-610, no frames, no icons, no partner logos.
**What varies per post:** backdrop photo, chip text, headline, ONE green pivot box, tagline. Chip colour changes only
for news.
**Photo choice:** daylight, topical, showing the place or activity the post is about (traders, offices, arrivals, a
factory floor). Generic dusk or night skylines bury under the scrim; screen candidates by mean luminance first
(`covers.md`). **Pivot word:** the word that carries the idea (COST, WITHOUT, RULEBOOK), never a year, a place name or
filler.

## Visuals (`visuals/*.webp` + their `*.html` sources)

Some of these predate the no-"Source:"-line rule (20 Nov 2026) and still show a small source line at the bottom:
**do not copy it**; use one short explainer or caveat line instead.

**Copy these first:** `vietnam-marketing-platform-jobs` (one pattern, ranked rows with data bars, carries the whole
message; highlight rows show the recommendation), `pt-pma-registration-path` (cleanest structure: steps, risk
comparison, band, right density), `vietnam-setup-cost-first-year-budget` (a concept turned into a worked example in
numbers; copy the structure but end on the band), `vietnam-ai-law-duty-matrix` (a taxonomy turned into *find yourself*:
rows are real business situations, columns are duties, the reader reads across their own row; approved 1 Dec 2026).

| File | Message | Layout | Watch out |
|---|---|---|---|
| vietnam-marketing-platform-jobs | one job per platform | ranked rows: name + job, bar, figure; green "pair" rows | label estimates "~" consistently |
| pt-pma-registration-path | 5 fixed steps; risk level sets the time | 5-step rule, low/high risk pair, band | step text wraps long in narrow columns: keep each step to ~12 words |
| vietnam-setup-cost-first-year-budget | budget the year, not the registration | 3 bucket cards, worked-example rows with bars, total band | ends on a note after the band: end on the band |
| vietnam-company-type-setup-routes | three routes do different jobs | 3 columns of label/value rows + cost-to-compliance scale | small kv text (9-12.5px): stay at the floor or above |
| vietnam-employee-benefits-required-vs-competitive | legal floor vs what wins talent | paired rows, floor-to-edge arrow, band | "+" glyphs in figure cells read as empty numbers: put a real figure or a word |
| pt-pma-capital-vs-investment-plan | paid-up capital and the plan are different numbers | 2 figure cards, office x plan matrix, total band, lock-up steps, allowed/not pair | crowded, band mid-visual: split into two visuals or end on the band |
| vietnam-marketing-first-test-cycle | run a small test cycle first | 5 steps, 3 rule cards, band | 3 equal cards with no hierarchy: give one the lead |
| vietnam-ai-law-duty-matrix | using AI = 3 habits, building it = a filing | situation rows x duty columns, chip verdicts, green/white pair, band | replaced the rejected roles cards; keep row labels in the reader's words |
| vietnam-ai-law-deadlines | rules already live, deadlines next | in-force rail (grey) + 4 dated cards with dates as heroes, fine + no-grace pair, band | the 'FIRST' badge marks the nearest date; keep 4 dates or fewer |
| vietnam-new-laws-start-dates-2027 | when each law starts | stat row, dated vertical timeline with tags, who gets / who not, band | generic stat row; tallest visual |

**Shared system (from `templates/viz-house.css`):** 613px canvas on `#f3f6fb`, padding 28/28/26. Header: 42px logo
with a 44x4 blue bar at left, letter-spaced context line at right (Poppins 600 10.5px). Stack: eyebrow (11px, 1.8px
tracking, blue) > title (Poppins 700 25px navy, one green `em` on the payoff phrase) > lead (13.5px). Sections 20px
apart, each eyebrow on a 1px rule. Gaps 10-12px, card radius 10px, padding 12-16px. Figures Poppins 700 19-30px, body
12-13.5px, caps labels never under 9.5px. Green card = the recommended or required option. **The navy band is the last
element** (one bold claim plus the reason); at most one short caveat line after it.

## Rejected (`rejected/*.webp`, sheet `rejected-sheet.png`): look once, never copy

Work that passed the old self-score (14/14) and was still turned down by the editor. The written tests in
`visual-craft.md` section 4 exist because of these.

| File | Why it was rejected (post 6635, 30 Nov 2026) | What replaced it |
|---|---|---|
| vietnam-ai-law-roles-cards | 4 equal cards, each restating one legal role's definition: explains the law, not the reader's case; fails the swap test (any "four types of X" topic fits) | `vietnam-ai-law-duty-matrix`: situations x duties |
| vietnam-ai-law-tiers-ladder | a ladder of tier definitions; the reader still has to work out which rung they are on | the same matrix (tier shown as a chip on each situation) + `vietnam-ai-law-deadlines` |
