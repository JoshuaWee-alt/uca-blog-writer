---
name: uca-blog-writer
description: The one-stop skill for writing United Consulting (unitedconsulting.asia) blog posts end to end - research, SEO/GEO phrasing and meta, writing in the house voice, checks, in-article visuals, cover images, social captions and pushing the post into Strapi (cms.unitedconsulting.asia) as a draft. Give it just a title or topic and it runs the whole workflow. Covers evergreen guides, Service Pillar posts, legal explainers, standalone posts, revisions of existing posts, and the Monday "Vietnam Business News: Week in Review". Use whenever someone asks to research, write, draft, revise, retitle, check, add an FAQ or images to, make a cover or caption for, push to Strapi or preview a United Consulting blog, even if they don't name the skill. Commands: "news" (the weekly edition: news sweep, SME-first priorities, cover, draft), "export" (cover images and social captions for any posts, Word doc for bulk).
---

# United Consulting blog writer: the one-stop workflow

Anyone at United Consulting can call this skill with a title ("write a blog on Vietnam work permits") and get a post
at the house standard: real search phrasing, a newcomer-friendly read, the house voice, at least one designed visual,
its own cover, a caption, and a Strapi draft ready for the editor to publish.

**Names used below.** `<skill>` = this folder (where this SKILL.md is). `<drafts>` = `UCA_DRAFTS_DIR` from
`<skill>/.env` (default `~/UCA Blogs/Drafts`). **`SP`** = `npx --prefix "<skill>" tsx "<skill>/scripts/strapi.mts"`
(the Strapi tool; runs from any folder). **On Windows** pass every path to node and the scripts as `C:/Users/...`,
never `/c/Users/...` (Git Bash style): node turns that into `C:\c\Users\...` and files land in the wrong place.
"The editor" = whoever reviews and publishes posts for the company: the
person who asked, unless they say someone else approves.

## Commands (what to do when the skill is called)

| The user says | Do |
|---|---|
| a title or topic, "write a blog on ...", or nothing else | **Write**: the Quick start below |
| `news`, "Monday News", "week in review", "this week's news" | **News**: the section "News command" below, then `references/news.md` |
| `export`, "export the cover", "captions for ...", "I want to post ..." | **Export**: the section "Export command" below |
| `revise <id or slug>`, "update / retitle / add FAQ to ..." | **Revise**: Stage 6 "Existing post", then stages 3-8 as needed |

Every command starts with **First run** (once per person) and nothing else in between.

## First run (once per person, before anything else)

1. `node <skill>/scripts/profile.mjs show`. If it prints a profile, use it (its `authorId` is the default byline,
   its `exportDir` the default export folder) and skip the rest of this section.
2. **FIRST RUN:** `node <skill>/scripts/doctor.mjs`. If it reports a problem, stop and help fix it (`ONBOARDING.md`).
   Never print, paste or log values from `.env`.
3. Who is the user? Use what the system already tells you (the user's name or email in the session context, git
   `user.name`) to guess, then run `SP authors` and ask ONE question: "Are you one of these authors: <list>? Or
   should I create a new author for you (full name as it should appear on posts)?" Never guess silently.
   - Existing author: note the id.
   - New author: confirm the exact spelling, then `SP author-add "<Full Name>"` and note the new id. If it fails
     (the API key may not allow it), ask the CMS admin to add the author, and use the editor's author id meanwhile.
4. Ask where exported cover images should go for posting (suggest their Downloads folder:
   `~/Downloads`). Then save both: `node <skill>/scripts/profile.mjs set name="<Full Name>" authorId=<id> exportDir="<folder>"`.

## News command (Monday News)

The weekly "Vietnam Business News: Week in Review", as done every week since Oct 2026. Follow `references/news.md`
end to end; in short:
1. **Edition and window**: the edition Monday (the next one unless the user names a date) and its news window (Monday
   to Sunday before it). `SP list week-in-review` → pull the previous edition into `_prev/` and carry its open
   threads.
2. **Capture the latest news wherever it breaks**: the three scout lanes in `references/scout-lanes.md` (policy and
   regulation; international, markets, trade and tech; Vietnam economy, investment, energy and infrastructure), run in
   parallel when the agent can spawn background agents, else one after another. Each returns a fact table with exact
   URLs and dates. Then verify every figure yourself in its source before it goes in.
3. **Prioritise SME-first** (`news.md` section 3): laws and dated rules first, then trade and customs, costs, operations,
   markets, global company stories last; frame each H2 around the business effect. **The plan, the one stop:** the
   H2 order with one line on why, dropped items, any visual recommendation, open flags. On "go", steps 4-5 run
   through without stopping again.
4. **Write** in the neutral news voice with the news bolding rules, build the markup, run `qa.mjs` (three news-format
   FAILs are expected), flag whether a visual is worth making.
5. **Cover** (`render-news-cover.mjs`, date line only), **push** the draft, **audit**, **preview link**, then the
   **Export command** for the cover and the Monday News caption (`references/caption-news.md`).

## Export command (covers and captions for posting)

For posts written in this session or any post already in Strapi (by id or slug):
1. **Which posts**: the batch just finished, or the ids/slugs the user names (`SP list <regex>` to find them).
2. **Where**: the profile's `exportDir`. If none is saved, ask once ("Where should I save the cover images? If you
   have no preferred folder, I'll use your Downloads folder."), use their answer or `~/Downloads`, and save it with
   `profile.mjs set exportDir=...`.
3. **Covers**: `node <skill>/scripts/export.mjs covers <batchDir | id | slug>... --to "<folder>"` (`--dry` first when
   the folder already holds exports). It writes 1200x675 PNGs with the house names and flags posts that are still
   drafts (their link will not work until published).
4. **Captions**: one per post, written per `references/captions.md` (Monday News: `references/caption-news.md`) from
   the post itself (`SP pull` it into `<drafts>/<date>-export/_src/` and read it with `to-text.mjs` when it was not
   written in this session). Write them to `captions.md` in the batch (or `<drafts>/<date>-export/`), run
   `ai-isms.mjs` on that file and fix the flags.
5. **Deliver**: up to 3 posts, show each caption in chat as a copy-friendly block (never to the clipboard). **4 or
   more posts (a bulk export): propose a Word doc** ("Shall I also put these in a Word doc with each cover?"). On
   yes, save it as `"<folder>/Captions <YYYY-MM-DD>.docx"` in this format: per post a heading "<n>. <title>", the
   cover picture (6 in wide), the caption exactly as posted, then a page break. Make it with what is already there,
   in this order: (a) your agent's own Word/docx tool or skill if it has one; (b) else
   `python <skill>/scripts/captions-docx.py <captions.md> <out.docx>` if `python -c "import docx"` works; (c) only if
   neither, offer to install python-docx (`pip install python-docx`) or deliver the captions in chat only. Say where
   the covers and the doc were saved.

## Quick start: "write a blog on <title>"

Do not ask for a brief. **Plan, stop once, then write in one go** (1 Dec 2026; replaces the two-approval flow,
which stalled agents whose approval stops went unseen):
1. **Stage 0 + Stage 1 without stopping**: `SP next-id`, batch folder, `brief.md` (**the ask** copied word for word
   from the requester; **the reader's intent**, curious / deciding / stuck / must comply, style JSON
   `core.reader.intents`; post type from the topic: a law or decree → `legal_explainer`; anything else →
   `evergreen_guide` with its shape, problem / options / thesis, style JSON `post_types.evergreen_guide.shapes`;
   series from `SP list <regex>`), pull 2-3 siblings into `_model/` (Stage 0), research.
2. **The plan: the ONE stop.** One message, also written to `brief.md` → Plan:
   - **your ask → my angle** in two lines: the reader and what they should walk away knowing, as the requester put
     it, then the angle and shape you chose. If the angle moves away from the ask (a ranking gap, a legal hook),
     say so and why. The requester's goal beats a ranking gap (2 Dec 2026, post 6636);
   - final title, slug, main search phrase + the evidence (queries and what the top 5+ pages share, one line);
   - the H2/H3 outline as the reader's questions, with the shape targets from the siblings (`shape.mjs` table);
   - the opening in one line (hook type from the reader's intent, and the reason a reader keeps going after two
     sentences) and the worked example in one line;
   - the visual plan: each visual's **Job** line (`references/visual-craft.md` section 0);
   - cover headline, pivot word and tagline;
   - links planned (service pages, siblings), open questions, and one optional line: "If you have a Search Console
     export for this topic, attach it and I'll use it; otherwise I'll go on the ranking evidence."
   If the requester said "no stops" / "just run it", skip the stop and record the plan in `brief.md` only. **Never
   skip it** when the requester asked to clarify or align, or when your angle moves away from the ask: "draft and
   show me" is not "no stops".
3. **On "go": Stages 2-6 without stopping**: write, check (qa, shape, judgement pass), visuals, final cover (no
   separate wording round: it was in the plan), push the **draft**, audit. A Strapi draft is invisible to readers,
   so the review happens on the Preview link, not before the push.
4. **Hand back** (Stages 7-8): preview link, the review table, visuals and cover sheets, the 3-reader quotes for
   each visual, cover export, caption. The editor's edits come back as one round: apply, re-run qa + shape, push
   again. Never publish unless the editor says so.

## 0a. Quality that does not depend on the model (1 Dec 2026)

This skill must give the same quality on a strong model and a cheap one. Learned on post 6635 (Vietnam AI law): a
cheaper model passed qa, the AI-isms detector (score 1) and its own visual score (14/14), and the post still needed a
full rebuild; the first rebuild fixed the sentences but kept the wrong shape and was also turned down. Rule checks
catch broken rules, not a post that reads worse than its siblings. So every run clears these gates, and each leaves
evidence a reviewer can check without trusting the agent:

| Gate | Evidence (written to `checks/<slug>.md` unless noted) |
|---|---|
| **Sibling shape**: the draft has the shape of 2-3 live posts it sits beside | `node <skill>/scripts/shape.mjs <draft> "<batch>/_model"`: no FAIL; each `look` line answered in one line |
| **Fits the ask**: the post serves the reader and goal in `brief.md` → the ask, in the order that reader cares about (a curious owner gets options and trade-offs first, not the law) | one line: the ask, and the H2 that answers it first |
| **Opening**: hook type chosen from the reader's intent (style JSON `core.reader.intents`, `hook_then_answer`), "you/your" in it, 30-60 words, no law or decree number before the second paragraph (legal stake-first hooks excepted), the main phrase in the first paragraph worded naturally; a scene, when used, comes back later | the opening quoted + hook type + why the reader reads sentence three |
| **Curiosity test**: title + opening + H2s alone, read as the brief's reader: they keep reading after two sentences and learn something new before the first H2 | the new thing they learn, quoted |
| **Headings as reader questions**: H2s carry the main phrase where natural, H3s are the next questions a reader asks (service H3s under "How United Consulting Can Help" may be labels) | `shape.mjs` H3 density + label check |
| **Naming**: no direct competitor named or linked; tools and platforms named neutrally, a few side by side rather than one pitched; Big 4 only as a source (`references/preferences.md`) | qa FAIL on `lib/competitors.json`; `shape.mjs` look on a lone AI tool |
| **Every visual has a job** and passes the 3-reader, swap and rejected-sheet tests | `visual-craft.md` sections 0 and 4: the Job line + the 3 quotes |
| **Before vs after a sibling**: the first 150 words and one middle section read side by side with a sibling's | one line: "reads like a sibling / weaker because..." and the fix |

Gates check form; a post can pass all of them and still answer the wrong question (6636 did). The first two rows
are the ones that catch that, so write them before the others. When a gate fails, fix the shape first (split
sections into question H3s, rebuild the opening, turn a
taxonomy visual into a *find yourself* view). Do not polish sentences inside the wrong structure. **Taking over
another agent's draft**: run `shape.mjs` on it first; with 2 or more FAILs, rebuild from the outline instead of
editing it.

A Monday News edition follows `references/news.md` instead of stages 1, 4 and 5.

## 0. What success looks like (the bar for "done")

A post is done only when the editor could publish it without a second round. Scripts pass first; then every line
below is true when you read the post the way a newcomer would. Each line came back as a correction at least once.

1. **A newcomer understands it on first read.** Someone who knows nothing about the country or the topic follows
   every section without re-reading. Plain spoken English, not textbook prose (FK grade 6-9, legal names aside). Each
   section opens with its plain answer ("Sometimes.", "Yes."). The hardest concept gets the most explaining: split it
   into H3 steps (Rule 1, Rule 2, how they work together, worked example), add one plain analogy and a side-by-side
   table. If a section needs two reads, it is not done.
2. **The intro tells the reader why this post is for them.** Off-market topics (another country, a partner's piece)
   open with the bridge to our readers before any detail.
3. **Acronyms: Full Form (ABBR) at first body use, the short form after.** Never the short form first, never
   "ABBR (Full Form)". qa/audit FAIL on it.
4. **Bold what a newcomer needs, generously.** Key terms where they are defined, and the rules or numbers that would
   surprise someone new (deadlines, caps, who may not do what), plus each section's one-line takeaway: roughly 1-2
   bold phrases per H2 section on top of the anchors. First occurrence only, never inside a link, never whole
   paragraphs. Internal anchors bold, external never.
5. **Numbers in digits, consistently.** Durations, timings, amounts and counts in steps, lists, tables and
   comparisons use digits ("About 5 business days") so they line up with the 10+ figures beside them. Words only for
   non-measure uses ("one director", "the first step"). Visual figures use caps units ("IDR 10BN").
6. **Links send readers to us, or to articles only.** Link EVERY service page the post touches, not just one:
   `/our-services/company-setup-advisory/`, `/our-services/business-operations/` (accounting, payroll, HR admin),
   `/compliance-licensing-permits/` (visas, work permits, licences, tax), `/marketing-strategy-campaigns/`,
   `/our-services/sales-audit-consulting/`, `/our-services/ai-services/`, `/supply-chain-sourcing-advisory/`,
   `/business-health-check/` (all on `https://www.unitedconsulting.asia`; check each returns 200 before linking, the
   list can change). Plus at least 4 live sibling posts (`SP list`). Bold, varied signposts. Each link sits on words
   that already say something useful where the topic comes up; never a sentence written only to carry links
   (2 Dec 2026). "Touches" means the post discusses that service's work; a page the topic does not touch is not
   linked. A touched page with no natural place in the body goes in "How United Consulting Can Help" (its own H3
   or one plain line). Trial tell: "Where a licence decides what your systems record, the **compliance,
   licensing and permits** rules set the standard" says nothing and mislabels a service page as rules.
   **Opening section:** the part before the first H2 (hook, intro, TL;DR) carries 2-3 links: at least 2 internal
   (service page or sibling post, bold) and at least 1 external source on its claim words. qa/audit FAIL without them
   (Monday News exempt). Partner or third-party links go to articles, never service or CTA pages, and never to a page
   competing with this post's topic. Official sources sit on the claim words (no Sources list). No dead links.
7. **Every post has at least 1 relevant visual, sharp and full.** It shows the post's core message, not decoration,
   and passes the critique in `references/visual-craft.md`. No figure may state a rule more broadly than the law does.
8. **The cover is the post's own.** House system, its own topical photo (shared only within a named series), no
   partner logos, matches `references/gallery/covers-sheet.jpg`, `check_cover.py` ALL CHECKS PASS.
9. **Strapi holds exactly the post.** `SP push` then `SP audit` ok; preview link handed over.
10. **Everything learned is written down** in the batch: `brief.md` Progress and `checks/<slug>.md`.

## 1. Sources of truth (all inside this skill; read each ONCE per session)

| What | File | When |
|---|---|---|
| Writing rules: voice, structure, titles, SEO/GEO wording, links, CTAs, FAQ, markup, diagrams, pre-ship checklist | `references/style.json` | Before writing. Wins on writing and markup |
| Research method, sourcing, credibility, checks (the reader gate), SEO/GEO, lessons | `references/playbook.md` | Before research |
| A whole house-standard post to imitate (moves to copy, known flaws) | `references/model-post.md` | Once, before writing an evergreen guide; legal: pull a Legal sibling |
| AI-writing tells and how to fix each flag | `references/ai-isms.md` | After the detector runs |
| Vietnam legal sources map | `references/vietnam-legal-sources.md` | Legal or regulatory topics |
| Visual thinking: shape, craft floor, slop tells, critique score | `references/visual-craft.md` | Visual stage, before the first visual |
| Approved covers and visuals to match (annotated), and rejected work not to copy | `references/gallery/README.md` + `covers-sheet.jpg`, `visuals-sheet.jpg`, `rejected-sheet.png` | Cover and visual stages: one look each |
| 2-3 live sibling posts (same series or post type): the shape to match | `SP pull "<batch>/_model" <id>...`, read with `to-text.mjs` | Stage 0, before the plan |
| Cover house system | `references/covers.md` | Cover stage |
| Captions | `references/captions.md` (news: `caption-news.md`) | Stage 8 |
| What the editors like, learned from feedback (naming companies and tools, Watching list) | `references/preferences.md` | Start of every run; feedback is sorted into it (its top table) |
| Monday News edition | `references/news.md` (+ `scout-lanes.md`) | News only |

The style JSON wins on writing and markup; this file wins on how a post gets onto the site. The editor's direct
instruction in the session beats everything. Ask instead of guessing. Strapi is the truth for what exists and what is
live: check with `SP list` before asserting any state.

## 2. Ground rules

- **Drafts only.** `SP push` writes Strapi drafts. Publish only when the editor says so in this session, and only
  the posts they name (`SP publish <id>`, or Publish in the admin). Publishing makes it live within ~30 s.
- **Never change a slug** on an existing post; `push` refuses to. Keep the legacyId (the post id).
- **Ask before deleting** any entry, media file or relation in Strapi. **Standing exception: replaced images.**
  When a refreshed cover or visual replaces an old one, `SP push` removes the old upload (backup to
  `<draftDir>/_replaced-media/` first, never a file any post still uses). If the post is published and the live
  version still shows the old file, it is kept as the rollback in `_replaced-media/pending.json`; after the new
  version is published, run `SP prune-media "<draftDir>"`. `--keep-media` on push skips the cleanup.
- **Never touch the Strapi server** (no ssh, no docker) and never change Strapi content types: that is the CMS
  admin's job.
- **Never print, paste or log** values from `.env`. **Preview links are the exception:** `SP preview <id>` prints the
  Preview-button link (it carries the preview secret). Share it inside the company wherever a draft needs reviewing;
  never send it outside the company.
- Name people they/them unless their pronouns are known. "United Consulting" in prose, never "UCA".
- No em dashes, British English, no exclamation marks.

## 3. The batch workflow (one session, all state in files)

A batch is 1 to ~10 posts done in one session. Everything an agent learns goes into files in the batch folder, so
the chat only carries short summaries. If the session gets long or after a long pause, update `brief.md` →
**Progress** and continue in a fresh session that reads `brief.md` first.

**Batch folder** `<drafts>/<YYYY-MM-DD>-<batch-name>/`:
```
brief.md                 topics, reader, angles, decisions, editor feedback, Progress (from templates/batch-brief.md)
research/<slug>.md       distilled research per post (the only research file the writer reads)
research/raw/            fetched pages and search results (never pasted into chat)
<slug>/                  draft dir: <id>.html + <id>.meta.json (id = Strapi legacyId)
checks/<slug>.md         the judgement pass (Stage 3) and the visual critique (Stage 4)
_<anything>/             backups and read-only copies (_model, _prev, _before-edits): qa and push skip them.
                         A second copy of an id anywhere else makes qa and push stop.
visuals/src/*.html       in-article visual sources (KEEP them)
visuals/out/             rendered visuals
covers.json, covers/     cover specs and renders
captions.md              Stage 8
```

### Stage 0. Brief
Copy `templates/batch-brief.md` to the batch folder and fill it from the request: topics, post type, series, reader,
any must-include points. A title the requester gives is a **working title**: the final title, H2s and main phrase
come from the research (Stage 1). Do not stop here: the angle goes into the plan (Quick start step 2), after
research; ask up front only when the topic itself is unclear. **Siblings (1 Dec 2026):** pull 2-3 live posts the new
one will sit beside into `_model/` (same series first, else the same post type: `SP list <regex>`,
`SP pull "<batch>/_model" <id>...`) and run `shape.mjs` on one against the others to see the targets. These, not only
`references/model-post.md`, set the shape. Ids: `SP next-id` gives the first free id; number the batch's posts from there in order. Byline: the
profile's `authorId` (First run), unless the user names another author (`SP authors`).

### Stage 1. Research (topic → pain point → real queries → sources → distil)
Method and source rules: playbook section 1. Per post:
1. **Pain point and intent.** What problem, worry or curiosity puts this topic in the search bar, and which intent
   is it (curious / deciding / stuck / must comply)? One sentence each. When the requester described the reader,
   their description wins.
2. **Real queries.** `node <skill>/scripts/research.mjs queries "<seed phrase>" -o research/raw/<slug>-queries.md`.
3. **What already ranks decides the phrase.** `node <skill>/scripts/research.mjs ranking "<best candidate>" ["<second candidate>"] -o research/raw/<slug>-ranking.md` prints the phrasing the top pages share in their titles and headings, plus their style (share of question H2s, year in titles). Pick the **main search phrase** where the queries and the top pages agree, in their word order ("vietnam work permit", not our wording), and borrow their heading vocabulary for the H2s. **Can we rank for it, and does it match the reader?** When the top pages are all global brands or roundups (Shopify, NerdWallet, Forbes) and none is about Vietnam, prefer the Vietnam or audience variant people also search ("business software for SMEs in Vietnam" over "tools to start a business"), and make sure the phrase fits the reader in the ask, not only the head term (2 Dec 2026). Then the **missing angle**: the question their headings leave unanswered, which must serve the ask; a gap that pulls the post away from the requester's reader goes in the plan as an option, not a decision. 3-5 **FAQ questions** from the real question queries. **Search Console:** never stop the run for it; the plan offers it in one optional line. If the requester attaches an export (Queries / Pages CSV), it wins: take the queries with impressions for this topic, and for a revision the queries the page already ranks 5-20 for. **Minimum evidence before the plan:** the ranking file holds at least 5 real pages (titles + H2s); an empty or blocked ranking file is not evidence, use the bot-check route below. Competitor pages are studied for phrasing only, never cited or linked. **On a bot check** (common: the script search is often blocked), do not retry and never try to get past it: run your built-in web search for the same query, take the top 5-6 organic URLs, and run `research.mjs ranking --urls <url1> ... -o research/raw/<slug>-ranking.md` for the same heading and phrasing analysis. Short seeds (2-4 words) work best for `queries`; it appends, so run several seeds into one file.
4. **Credible sources.** Government and legal texts, named news outlets, research authorities via their media coverage. `node <skill>/scripts/research.mjs fetch <url> research/raw/<slug>-<n>.txt` saves the page and prints a summary; read only the lines you need (a PDF is saved as `.pdf`: read it with your PDF tool; a "WARNING: block page" result is not a source). Every fact gets its link and date now. **Currency check:** for every law, decree or circular the post relies on, confirm it is still in force and not replaced (`references/vietnam-legal-sources.md`, "Currency check"): ranking pages and even this skill's references can lag a new rule by months, and an outdated rule sinks the post. Banned sources, the competitor ban and which institutions may be named (banks, portals): playbook section 1, `lib/competitors.json`.
5. **Distil** into `research/<slug>.md` (max ~600 words): pain point, main search phrase (and the evidence for it), FAQ questions, the missing angle, the 5-10 points worth making, verified facts as `claim | source link | date`, the **related questions** readers search next (from the queries and the ranking pages' H2s, e.g. "which bank should I choose", "how much does it cost"): each gets an H2, H3 or FAQ answer, with typical ranges where exact figures vary ("varies" alone is not an answer); and the **visual plan**: the 1-3 messages worth drawing (the cost breakdown, the process, the comparison) with the figures each needs, so the writer puts those figures in the prose.

### Stage 2. Write
Read `references/model-post.md` once (a whole house-standard post: the moves to copy and its known flaws) and the
siblings in `_model/` with `to-text.mjs` (their opening and one middle section are enough).
**Write from the approved outline, in this order** (1 Dec 2026; models that write top to bottom from research notes
drift into encyclopedia structure):
1. The opening (section 0a gate: the hook type the plan named), then the plain answer within ~100 words, then TL;DR.
2. Each H2 as a reader question; under it, the plain answer in the first sentence, then H3s for the next questions.
   Ordered actions and checklists go in `<ol>`; definitions and categories go in prose or a table, not card lists.
3. The worked example, built on the opening's scene (the callback).
4. "How United Consulting Can Help" with one H3 per concrete service, Conclusion, CTAs, FAQ.
Short sentences: one idea each, average under ~16 words (`shape.mjs` measures it). Per post,
straight to `<slug>/<id>.html` and `<slug>/<id>.meta.json` (format in section 5), following the style JSON exactly:
hook then the answer within ~100 words (the main search phrase in the first paragraph), TL;DR, H2/H3 body (no "In
this guide" list: the TOC is built on push), fully bold mid CTA, Conclusion, fully bold closing CTA, FAQ (section 7).
Around 1,500-2,000 words without the FAQ, floor 1,350, more when the detail is needed. The TL;DR stays in the body.
**Note box (27 Nov 2026):** any guide that states dates, deadlines, processing times or fees gets the green
`**Note -**` box directly below the TL;DR (law as written vs practice; markup and wording in the style JSON
`note_box`). Not on macro or opinion posts without timelines, not in news, and not for vendor or market prices
alone (software, tools): one caveat line under the price table does that job (2 Dec 2026). **Sourcing vs practice:** write what the
source says; anything beyond it is "usually..." with a one-clause reason, never a rule (style JSON `sourcing_vs_practice`).
Do not echo the post into chat. **Markup:** copy the house HTML exactly; never invent tags or inline styles. Paragraphs,
headings, lists, links, images, TL;DR and tables are in the style JSON `core.format_markup`; to see them in a real
post, `SP pull "<batch>/_model" 5792` and read `5792.html` (the model post). **SEO and GEO:** the main phrase in the title, the first paragraph, at least one H2
and the meta (style JSON `seo_geo_wording`); answer the query in the first ~100 words and in each FAQ answer's first
sentence so AI answers can quote it; weave the phrase naturally with varied framings. Links: section 0 item 6
(`servicePagePath` in meta too), sibling posts with bold anchors (never the same target twice in one H2 section,
never itself), external links on the claim words (a decree, law or notice is linked on its own name, style JSON `external_links_and_attribution`). Then the humanizer pass: `node <skill>/scripts/ai-isms.mjs <slug>`
and fix each flag per `references/ai-isms.md`, then `node <skill>/scripts/spacing.mjs <slug>`.

### Stage 3. Check
1. `node <skill>/scripts/qa.mjs <batchFolder>`: **FAIL** lines are house-rule breaks, fix them all. **look** lines point at likely trouble (set so the model posts barely trip them): read those spots. Everything qa checks is done; do not re-check it by eye.
2. The judgement pass (playbook section 4, "How to run it"): the five checks, the reader gate and the judgement half of the style JSON `pre_ship_checklist`, as ONE read per post, written to `checks/<slug>.md`: per section one line quoting what the verdict rests on, full reasoning only where something fails. "Fine" without a quote is not a check. Three checks a weaker pass skips, each with its own line in the file: **(a) the worked example**: redo its arithmetic line by line, and check that its "good" and "bad" scenarios actually follow the post's own advice (the pilot's example contradicted its main tip); the visual that shows it must match; every number the hook, TL;DR, example and conclusion share must agree
("three are enough" in the hook vs "buy the first two" in the TL;DR is a defect); **(b) the "not X, but Y" contrast** at most twice in the post (count them, quote them); **(c) bold**: every H2 section has 1-2 bold phrases beyond links (qa points at the empty ones); **(d) rhythm**:
count the H2 sections built mainly on a bullet list and quote the count. More than half is a defect (options
guides drift into list after list): turn some into a table, a short prose comparison, a decision test or the
worked example. After edits, re-check only the changed sections.
3. `node <skill>/scripts/shape.mjs <slug>/<id>.html "<batch>/_model"` and the rest of the section 0a gates. Fix FAILs by restructuring (section 0a), then re-run qa and shape once.
4. Do not stop here (one stop only, the plan): go on to Stage 4, Stage 5 and Stage 6 (push the draft). The review table (post, words, FK grade, main search phrase, shape verdict, open questions), `visuals/sheet.png`, `covers/contact-sheet.png` and the 3-reader quotes go in the hand-back with the Preview link. Edits come back in one reply: apply them in one pass, re-run `qa.mjs` and `shape.mjs`, re-render only what changed, push again.

### Stage 4. In-article visuals (at least 1 per post, 2-3 when the content supports them)
House language: `templates/viz-house.css` (Poppins headings, labels and figures, Roboto body, letter-spaced blue
eyebrow labels, 42px logo with a blue accent bar, numbered steps on a thin rule, tinted callouts, navy takeaway band),
from the design reference `references/design-reference-kickoff-plan.pdf`. Rules: style JSON `core.diagrams`,
playbook section 5 and `references/visual-craft.md`. No "Source:" line (one short explainer or caveat line where it
helps, "Every figure is an estimate, not a quote."). Size and shape are free: 613px is only the design width.
Figures in caps units (`IDR 10BN`, `US$2M`). Wording verbatim from the post. A post without a visual is not done.
0. **Job, then shape** (`visual-craft.md` sections 0-1, 1 Dec 2026): each candidate message must pass one job test
   (find yourself, order/time, compare, size, calculation) or it is not drawn; a taxonomy (roles, tiers, types) is
   crossed with real reader situations or left in prose. Then six lines per visual in `checks/<slug>.md` (job,
   message, reader question, shape, hero element, ending), from the approved plan. Look at
   `references/gallery/visuals-sheet.jpg` and `rejected-sheet.png` ONCE so the new set reads as a sibling of approved
   work and unlike the rejected; copy the language, never a layout whose shape does not fit. The optional
   `impeccable` pass is in `visual-craft.md` section 4; the house language still wins.
1. Write each visual as `visuals/src/viz-<slug>-<what>.html` (613px wide design) linking the Google Fonts (Poppins
   500-700, Roboto 400-700) and `{{SKILL}}/templates/viz-house.css`; the logo is
   `<img src="{{SKILL}}/assets/uca-logo-horizontal.png">`. The renderer resolves `{{SKILL}}`. Start from the gallery
   source closest in shape (`references/gallery/visuals/*.html`) and redesign the layout for your content.
2. Render all at once: `node <skill>/scripts/render-viz.mjs "<batch>/visuals/src" "<batch>/visuals/out"` (3x,
   lossless WebP; fails a file whose fonts or images did not load).
3. Look ONCE: `node <skill>/scripts/contact-sheet.mjs "<batch>/visuals/sheet.png" <batch>/visuals/out/*.webp --cols 3`,
   then the written tests (3-reader, swap, rejected-sheet) and the 7-check score (`visual-craft.md` section 4) into
   `checks/<slug>.md`. Ship at 12/14 with no 0 and all three tests passed; otherwise fix all in one batch,
   re-render, look once more, stop.
   A revised visual already pushed needs a NEW file name (`-v2`): uploads are matched by name.
4. Place them with the style JSON `format_markup.images` figure, **pointing at the local file by a path relative to
   the draft dir**: `<img src="../visuals/out/viz-<name>.webp" alt="...">`. `push` uploads every local file the body
   links to and rewrites the links to the CMS. Give each visual a unique, descriptive file name.

### Stage 5. Covers
Follow `references/covers.md` (its first section: one cover per post with its own backdrop unless the post is in a
named series; match `references/gallery/covers-sheet.jpg`; the subject must read at thumbnail size). Find the photo
with `node <skill>/scripts/find-photo.mjs search "<subject words>"` (free licences only, with the credit line), pick
the one whose subject a stranger names in one second, and `find-photo.mjs get "<File:...>" research/raw/cover/<name>.jpg`
(rejects broken downloads, prints brightness and the credit). Unsplash or Pexels are fine too. Daylight, no
watermark, no faces as the subject. Record source, licence and credit in `brief.md`; a CC BY credit goes on the
cover (`covers.md` "Credit"). Write `covers.json`, run `node <skill>/scripts/render-cover.mjs covers.json covers --draft`
with the headline, pivot and tagline from the approved plan (it runs the geometry checks too: fix any FAIL, e.g. a
tagline too wide), look at `covers/contact-sheet.png` once yourself (no separate wording round), then run it again
without `--draft`. **Series backdrop:** search `<drafts>/*/covers/backdrop*.png` before rebuilding one (`covers.md`). Name the WebP `Blog-Post-<slug>-cover-image.webp` and put it in meta `cover.source` with its `alt`.

### Stage 6. Into Strapi (drafts)
1. `SP push "<batch>" --dry`: per post, create or update, uploads, FAQ count, and for existing posts whether the body
   changed. Fix any `!` line (missing local files) and any error (unknown author/category/tag id, slug clash).
2. `SP push "<batch>"`: writes the drafts (TOC anchors built like the site, FAQ accordion → `faq[]` for FAQPage
   schema, cover and body images uploaded, `modifiedDate` set on updates). It prints each entry's admin link.
3. `SP audit <id> [id...]`: house rules on what Strapi now holds, plus no cover, FAQ without `faq[]`.
4. **Look at it**: `SP preview <id>` gives the Preview link; open it and check title, TL;DR, images, both CTAs, FAQ
   (first open, no jump). Use page-text tools for text checks and one small screenshot at most. If you cannot open
   it, hand the link over instead.

**Existing post (revise, retitle, add FAQ/images):** first check whether it is live (`SP list <slug-regex>`) and say
which path you take in one line. Draft-only posts follow the normal writing flow. **Live posts use the revision flow**
(27 Nov 2026), which never touches the live page until the editor publishes:
1. **Back up first:** `node <skill>/scripts/strapi-backup.mjs "<batch>/_backup-live-<date>" <id>...` (both versions,
   live HTML, cover, `index.json`). Takes seconds; it is the undo button.
2. **Who edited last:** compare the pulled post with the editor's notes before you plan. A post revised in the last
   few days gets light edits only, and the hand-back asks whether it should stay as is.
3. `SP pull "<batch>/<slug>" <id|slug>` writes `<id>.html` (TOC removed) and `<id>.meta.json` from the Strapi
   **draft**. If meta `_strapi.draftDiffersFromLive` is true, someone has unpublished edits: stop and ask.
4. Edit (patch, don't rewrite: section 6), `spacing.mjs`, `qa.mjs`, then Stage 6. `push` only writes the draft.
   Empty `excerpt`/`cardExcerpt` in meta keep what Strapi has: set them from the new description when the old ones
   are stale.
5. **Change notes** (the green notes in the preview's Changes tab): write `<batch>/<id>.notes.json`, one entry per
   change, `{ "quote": "<text exactly as it now reads in the draft>", "note": "<why, one short line>" }` (add
   `"prefix"` if the quote occurs twice). Quote a short phrase from inside ONE element (no tags across it; avoid
   curly apostrophes in quotes). Note the reason, not the old text: "Replaced outdated Decree 01/2021 with Decree
   168/2025". After the push: `node <skill>/scripts/strapi-notes.mjs notes <id> "<batch>/<id>.notes.json" --dry`, then
   without `--dry`. Notes carry no name. A wrong note: `strapi-notes.mjs delete <commentId>`. Reviewer comments: see
   **Review rounds** below.
6. **Prove live did not move:** compare each post's live `updatedAt` and title with the backup `index.json`.
7. Hand back the preview links (`SP preview <id>`): a live post with a pending revision opens the **revision
   preview** with Current / Changes / Future tabs, changes highlighted, notes and a comment column.
A pull-then-push with no edits reports "content unchanged".

**Review rounds (1 Dec 2026).** Every draft Preview link now has the comment column too (no tabs on a draft-only
post), so the loop is the same for new posts and revisions:
1. The writer emails the Preview link to the reviewer (no CMS account needed). The reviewer selects text and comments;
   the name is asked once in their browser.
2. "There are new comments" (with or without a post named): `node <skill>/scripts/strapi-notes.mjs inbox` lists posts
   with comments waiting on the writer; `strapi-notes.mjs list <id>` gives each `quote`, the words around it and the
   message. A reopened comment ends with a "Follow-up from <name>:" line: that line is what is still missing.
3. Pull, find each quote, apply the comment as written (a word-for-word fix or a looser "along the lines of": the
   reviewer's wording says which), `spacing.mjs`, `qa.mjs`, push, audit.
4. `strapi-notes.mjs reply <commentId> "<what changed, or why not>"` for **every** comment, one short line ("Cut to two
   sentences and led with the fine", "Kept: the decree number is the official one"). The card shows the reply and
   the highlight turns dashed green (addressed). **Never `resolve`**: the reviewer closes or reopens replied comments.
5. Hand back: how many comments were addressed, any you pushed back on, and the same Preview link for round 2.
   Publishing the post clears the board.
Change notes on a draft-only post only when the user asks for them (`notes ... --draft`).

### Stage 7. Hand back
One message: what changed, the draft dir(s), each post's **preview link** (`SP preview <id>`) plus its admin link,
`audit` result, open questions. Then **the editor reviews in Preview and publishes** (or names posts for
`SP publish <id>`). After it is live (`https://www.unitedconsulting.asia/blog/<slug>/`, ~30 s after publishing):
check each live URL and list them for whoever requests re-indexing in Google Search Console.

### Stage 8. Hand-off pack (part of the hand-back)
Run the **Export command** on the batch: covers to the user's export folder (after the last title change), one
caption per post (`references/captions.md`: shape, emoji level, never the flag emoji, 10-12 hashtags, ~150-250
words), captions in chat, a Word doc offered for 4+ posts.

## 4. Keeping it cheap

Cost is driven by the number of agent steps and by how much context is re-sent. So:
- Use the scripts here instead of writing new ones. If a reusable script is truly missing, add it to
  `<skill>/scripts/`, document it in section 8, and say so in the hand-back.
- Raw pages, search results and renders go to files; read only the lines you need. Look at images through one
  contact sheet, never one by one.
- Batch tool calls; write each post in as few passes as possible; ask for all feedback in one message.
- No review subagents per post. A subagent only for genuinely independent heavy research (the news scout lanes).
- **No parallel fan-outs for revision batches** (27 Nov 2026: 6 parallel agents on a 10-post revision used ~40% of a
  usage window). Work post by post in one session; split a big batch across sessions instead.

## 5. Draft files

`<id>.html` is the post body without the TOC (the TOC is built on push). `<id>.meta.json`:
```json
{ "id": 6630, "slug": "lowercase-hyphen-slug", "title": "Title With Year (2026 Guide)",
  "seoTitle": "...(max 60)", "description": "...(140-158)", "focusKeyword": "one lowercase phrase",
  "postType": "evergreen_guide", "series": "AI", "postDate": "2026-11-23T09:00:00+07:00",
  "authorId": 11, "categoryIds": [1], "tagIds": [],
  "excerpt": "", "cardExcerpt": "", "servicePagePath": "/our-services/<page>/",
  "cover": { "source": "../covers/Blog-Post-<slug>-cover-image.webp", "alt": "..." } }
```
- `postType`: `evergreen_guide`, `service_pillar`, `legal_explainer`, `standalone`, `monday_news`.
- `authorId`: a Strapi author legacyId from `SP authors`. Category 1 is the blog. Ids refer to Strapi `legacyId`;
  push stops if one is missing.
- New post: `slug, title, seoTitle, description, focusKeyword, postDate, authorId` are required. `excerpt` defaults to
  the description. On updates, a field left out keeps what Strapi has. `cover.existing` (written by pull) means "keep
  the current cover"; set `cover.source` only to replace it.
- `postDate` is the date shown on the site and its place in lists.
- `servicePagePath`: the post's main service page, any site path with a trailing slash. The site does not display it.
- `exportLabel` (optional, local only): the series label for the cover file name in Stage 8 (`"AI 3"`, `"Legal 4"`).
  Leave it out for one-off posts and Monday News.

## 6. Post types and revisions

Rules per type are in the style JSON `post_types` (evergreen guide, legal explainer, Monday News).

**Revising an old post to the new rules**: patch, don't rewrite. Add the year to the title, fix the SEO
title/description/focusKeyword (one main phrase, lowercase, not a comma list), add the service link and sibling
links, bold both CTAs, add the TL;DR (and the note box under it when the post has timelines or fees), add the FAQ,
fix links and spacing, justify body paragraphs, add a visual if it has none, and check every law, fee and figure is
still current. Weave stray "Related guides" lists into the conclusion as sentences with bold anchors. Rewrite prose
only where the editor asks or a rule demands it. The live-post steps (backup, change notes, live check) are in Stage 6.

**Monday News**: `references/news.md` (its rules win for news).

**Unsure about the main search phrase?** Run `research.mjs ranking` on the two or three candidates and take the one
the top pages and the queries share most; put the choice and its evidence in `research/<slug>.md`.

## 7. FAQ block (after the closing CTA)

```html
<h2 class="wp-block-heading" style="margin: 0 0 14px;">Frequently Asked Questions</h2>
<style>
.uca-faq{margin:6px 0 18px;display:flex;flex-direction:column;gap:12px}
.uca-faq-item{background:#fff;border:1px solid #dbe4f0;border-radius:14px;box-shadow:0 10px 24px -20px rgba(6,37,94,.35);transition:border-color .3s ease,box-shadow .3s ease}
.uca-faq-item[open]{border-color:#004bac;box-shadow:0 14px 28px -22px rgba(6,37,94,.35)}
.uca-faq-item summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 20px;cursor:pointer;font-weight:600;font-size:17px;line-height:1.4;color:#06255e}
.uca-faq-item summary::-webkit-details-marker{display:none}
.uca-faq-item summary:hover{color:#004bac}
.uca-faq-item .pm{position:relative;flex:none;width:16px;height:16px;color:#004bac}
.uca-faq-item .pm::before,.uca-faq-item .pm::after{content:"";position:absolute;left:0;top:7px;width:16px;height:2.2px;border-radius:2px;background:currentColor;transition:transform .35s ease}
.uca-faq-item .pm::after{transform:rotate(90deg)}
.uca-faq-item[open] .pm::after{transform:rotate(0)}
.uca-faq-item .uca-faq-a{padding:0 20px 18px}
.uca-faq-item .uca-faq-a p{margin:0;text-align:left}
</style>
<div class="uca-faq">
<details class="uca-faq-item"><summary>Question people search?<span class="pm" aria-hidden="true"></span></summary><div class="uca-faq-a"><p>Answer in 2–4 sentences, answer first, at most one link.</p></div></details>
</div>
```
`spacing.mjs` adds the spacer before the heading, `name="uca-faq"`, `open` on the first item, the no-glow focus
styles and the fixed-height script. `push` turns the items into Strapi `faq[]`, which the site uses for FAQPage schema.

## 8. Scripts

| Script | Does |
|---|---|
| `scripts/doctor.mjs` | Setup check: node modules, browser, Python + Pillow + python-docx, `.env` keys present, profile, Strapi reachable |
| `scripts/check-refs.mjs` | Skill integrity: every path the docs mention exists, no stale names. Run after editing the skill |
| `SP next-id` | First free post id (Strapi legacyIds) |
| `SP list [regex]` | Posts in Strapi (live or draft-only), newest first: id, date, slug, title. For sibling links and previous editions |
| `SP authors` | Author legacyIds and names for `meta.authorId` |
| `SP pull <dir> <id\|slug>...` | Strapi draft → `<id>.html` + `<id>.meta.json` |
| `SP push <dir\|batch> [--dry] [--keep-media]` | Draft files → Strapi drafts (uploads cover and body images, TOC, faq[]); never publishes |
| `SP audit <id\|slug>...` | House rules + Strapi checks on what Strapi holds |
| `SP preview <id\|slug>... [--live]` | The Preview-button link (draft by default), for hand-backs and internal review |
| `SP publish <id>...` | Publishes the named posts, only ids the editor named in the session; live in ~30 s |
| `SP prune-media <draftDir> [name...]` | Deletes replaced media nothing references (backup first); no names = the rollback list |
| `scripts/strapi-backup.mjs <outDir> <id>...` | Backup of live posts (published + draft JSON, live HTML, cover, `index.json`) before a revision |
| `scripts/strapi-notes.mjs notes\|inbox\|list\|reply\|resolve\|delete` | Change notes, reviewer comments and writer replies in the preview, drafts and revisions (needs `PREVIEW_SECRET`) |
| `scripts/research.mjs` | `queries` (real search phrasing, appends), `ranking` (top pages' titles/headings + shared phrasing: picks the keyword; `--urls` for pages from your own web search after a bot check), `search` (compact results), `fetch` (page text to a file; PDFs saved as .pdf; warns on block pages) |
| `scripts/find-photo.mjs` | Cover photos: `search` Wikimedia Commons (free licences, credit line), `get` a validated download with brightness |
| `scripts/shape.mjs <draft.html> [siblings...]` | Sibling shape gate: H3 density, sentence length, numbered lists, internal links, bold per section, product name-drops, opening checks, vs 2-3 live siblings in `_model/` (or the house baseline). FAIL = restructure |
| `scripts/qa.mjs` | Draft checks: house rules + readability/flow pointers, over a draft or a whole batch folder |
| `scripts/spacing.mjs` | Normalises spacing and upgrades the FAQ block in draft `.html` files |
| `scripts/to-text.mjs` | Post HTML → compact Markdown: read a sibling or model post, or review a draft |
| `scripts/ai-isms.mjs` | Humanizer check (vendored `avoid-ai-writing` detector) on each draft or a captions file |
| `scripts/render-viz.mjs` | In-article visuals HTML → 3x lossless WebP |
| `scripts/render-cover.mjs` | Covers from `templates/cover-template.html`, exports, checks, contact sheet |
| `scripts/check_cover.py` | Cover geometry and series-identity checks (called by render-cover) |
| `scripts/render-news-cover.mjs`, `scripts/build-news.py` | Monday News cover and markup builder (`references/news.md`) |
| `scripts/contact-sheet.mjs` | Many images into one labelled sheet |
| `scripts/gallery-add.mjs` | Adds an approved cover or visual to `references/gallery/`; `sheets` rebuilds the two gallery sheets |
| `scripts/export.mjs covers <batch\|id\|slug>... --to <dir>` | Cover PNGs for posting, from a batch or straight from Strapi, house file names, never overwrites |
| `scripts/captions-docx.py <captions.md> <out.docx>` | Bulk captions → Word doc (number, title, cover, caption; one post per page) |
| `scripts/profile.mjs show\|set` | The user's profile (`.user.json`: name, authorId, exportDir); `show` says FIRST RUN when missing |
| `SP author-add "<Full Name>"` | Creates a new author (after the user confirms they are not an existing one) |
| `lib/rules.mjs` | The shared rule checks behind qa and audit (banned phrases come from the style JSON) |
| `lib/competitors.json` | Competitor blocklist: qa/audit fail on it, research marks it. Add new competitors here |

## 9. Improving this skill

**Sort every piece of feedback with `references/preferences.md`** (1 Dec 2026): facts for a list (a new competitor, a
banned source) go in at once; one edit to one post stays in `brief.md`; a taste point goes on its Watching list and
becomes a preference only when it comes back, is said as "always/never", or is stated as policy by the editor-in-chief.
Everyone who uses the skill teaches it the same way: log who said what (the profile name). Then:

When a session teaches a lasting rule (the editor says "put this in the skill", or the same correction comes twice),
propose the exact change in one line at the end of the hand-back and edit only after a yes. Put it where an agent will
hit it (section 0, the matching stage, the style JSON or the playbook), dated, with the reason in a few words.
One-off preferences for a single post stay in that batch's `brief.md`. Approved visuals and covers go into the
gallery (`gallery-add.mjs`); work the editor turned down goes into `references/gallery/rejected/` with one README
line on why (rebuild `rejected-sheet.png` with `contact-sheet.mjs`). **Never edit this skill on your own during a
run**, including in a background "self-improvement" or "skill review" step some agents run after a task (one
patched `covers.md` and `visual-craft.md` unasked on 30 Nov 2026): propose, then edit on a yes. Run `node <skill>/scripts/check-refs.mjs` after any edit. If the skill is shared
through git, commit the change and tell the team.
