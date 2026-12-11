---
name: uca-blog-strapi
description: >-
  The one-stop skill for United Consulting (unitedconsulting.asia) blogs in the Strapi era - research, writing, AI visuals, covers, checks and getting posts into Strapi (cms.unitedconsulting.asia) as drafts for the live site, one post or a whole batch in one session. Covers evergreen guides, Service Pillar posts, legal explainers, standalone posts, revisions, and the weekly Monday News "Vietnam Business News: Week in Review" (news sweep, SME-first story order, news cover, news caption; folded in from uca-news-blog-strapi on 1 Dec 2026). Use whenever the user asks to research, write, draft, revise, retitle, check, add an FAQ or images to, make covers for, push to Strapi or preview UCA blogs, or asks for Monday News / week in review / a weekly news post, or mentions Ian's SEO rules, the AI series or the pillar programme, even without naming the skill. Supersedes uca-blog and uca-news-blog-strapi.
---

# UCA blog (Strapi): the one-stop workflow

Shared by every agent: the real folder is `C:\Users\joshw\.agents\skills\uca-blog-strapi`, linked into
`C:\Users\joshw\.claude\skills\` (Claude Code) and `C:\Users\joshw\AppData\Local\hermes\skills\content\` (Hermes).
Change it in one place and everyone has it. Archived, load none of them: `uca-blog` (posts.json flow, 20 Nov 2026,
`C:\Users\joshw\.claude\skills-archive-2026-11-20\`), `UCABlog`, `uca-blog-revision`, `ucablog-cover` (WordPress era),
`uca-news-blog-strapi` (folded into `references/news.md` on 1 Dec 2026, archived in
`C:\Users\joshw\.claude\skills-archive-2026-12-01\`). The portable copy for other laptops is the git repo
`C:\Users\joshw\uca-blog-writer` (`uca-blog-writer`): a rule that is not about this laptop's paths goes in both.

**Monday News / week in review:** read `references/news.md` and follow it; it wins over this file for news.

**Picking up a series, or need context on blogs done before?** Start at the vault's
`C:\Obsidian\Joshua\20 UCA\Blogs\zz_agent\Context.md` (state, open threads, read order), then the series Context
and `C:\Obsidian\Joshua\20 UCA\Blogs\Post Catalogue.md` (every post by series). Strapi is the truth for what exists
and what is live: check with `SP list` before asserting any state.

**Where posts live now (Nov 2026):** Strapi 5 at `https://cms.unitedconsulting.asia`. The live site
(www and staging) reads **published** Strapi entries through a Cloudflare Worker; publishing or unpublishing shows
within about 30 seconds, with no build, git or deploy. `data/seed/posts.json` in the website repo is a frozen
fallback copy: never edit it for blog content. WordPress is retired.

`<skill>` = `C:\Users\joshw\.agents\skills\uca-blog-strapi`. `<web>` = `C:\Users\joshw\united-consulting-website`.
`<cms>` = `C:\Users\joshw\uca-strapi` (Strapi tooling and `.env`; its `CLAUDE.md` and `README.md` hold the server rules).
`SP` = `npx tsx C:/Users/joshw/uca-strapi/tools/strapi-post.mts`, always run **from `<web>`** (it borrows the site's
tsx and TOC code).

## Keeping this skill current (self-updating)

**Sort every piece of feedback with `references/preferences.md` (1 Dec 2026)**: facts for a list (a new competitor,
a banned source) go in at once; one edit to one post stays in `brief.md`; a taste point goes on its Watching list and
becomes a preference only when it comes back, is said as "always/never", or is stated as policy by Ian or Joshua.
Anyone using the skill (Ian included) teaches it the same way; log who said what. The rules below still apply.

This skill improves itself from Joshua's feedback (Joshua, 20 Nov 2026). Whenever a session teaches something:
- **Joshua says explicitly** to update the skill ("put this in the skill", "update your skill"): edit it straight away
  and say what changed in the hand-back.
- **A repeat** (the same correction twice, here or in the Log or brief history) or **a strong guess** that a correction
  is a standing rule: do NOT edit yet. Propose the exact change in one line at the end of the hand-back ("Add to skill:
  ...?") and edit only after he says yes.
- One-off preferences for a single post stay in that batch's `brief.md`, not here.
- **Never on your own during a run.** No agent edits this folder mid-task or in a background "self-improvement"
  review (Hermes patched `covers.md` and `visual-craft.md` unasked on 30 Nov 2026). Propose, then edit on a yes.
Put each new rule where an agent will hit it (section 0, the matching stage, or the scripts table), dated, with the
reason in a few words. Same for the vault Playbook and the style JSON when the rule is about writing or visuals.

## Quick start: "write a blog on <title>"

When the request is only a title or topic, do not ask for a brief. **Plan, stop once, then write in one go**
(Joshua, 1 Dec 2026: "too many stops... plan and then write in one go"; replaces the two-approval flow):
1. **Stage 0 + Stage 1 without stopping**: `SP next-id`, batch folder, `brief.md` (**the ask** copied word for word;
   **the reader's intent**, curious / deciding / stuck / must comply, style JSON `core.reader.intents`; post type
   from the topic: a law or decree → `legal_explainer`, anything else → `evergreen_guide` with its shape, problem /
   options / thesis, style JSON `post_types.evergreen_guide.shapes`; series from `SP list`), pull 2-3 siblings into
   `_model\` (Stage 2 step 0), research.
2. **The plan: the ONE stop.** One message, written to `brief.md` too:
   - **your ask → my angle** in two lines: the reader and what they should walk away knowing, as Joshua put it,
     then the angle and shape chosen. If the angle moves away from the ask (a ranking gap, a legal hook), say so and
     why. The ask beats a ranking gap (2 Dec 2026: post 6636, asked for curious owners weighing tools as they grow,
     came back as a compliance guide);
   - final title, slug, main search phrase + the evidence (queries and what the top pages share, one line);
   - the H2/H3 outline as the reader's questions, with the shape targets from the siblings (`shape.mjs` table);
   - the opening in one line (hook type from the reader's intent, and why a reader keeps going after two
     sentences) and the worked example in one line;
   - the visual plan: each visual's **Job** line (`references/visual-craft.md` section 0), or "no second visual:
     nothing else passes";
   - cover headline, pivot word and tagline;
   - links planned (service pages, siblings), open questions, and one optional line: "If you have a Search Console
     export for this topic, attach it and I'll use it; otherwise I'll go on the ranking evidence."
   If Joshua said "no stops" / "just run it", skip the stop and record the plan in `brief.md` only. **Never skip
   it** when he asked to clarify or align, or when the angle moves away from the ask: "draft and show me" is not
   "no stops".
3. **On "go": Stages 2-6 without stopping**: write, check (qa, shape, judgement pass), visuals, final cover (no
   separate wording round: the wording was in the plan), push the **draft**, audit. A Strapi draft is invisible
   to readers, so the review happens on the Preview link, not before the push.
4. **Hand back** (Stages 7-8): preview link, the review table, visuals and cover sheets, the 3-reader quotes for each
   visual, captions. Joshua's edits come back as one round: apply, re-run qa + shape, push again. Never publish unless
   told.

## 0a. Quality that does not depend on the model (1 Dec 2026)

Learned on post 6635: Hermes (mimo) passed qa, the AI-isms detector (score 1) and its own visual score (14/14), and
the post still needed a full rebuild; Claude's first rebuild fixed the sentences but kept the wrong shape and was
also turned down. Rule checks catch broken rules, not a post that reads worse than its siblings. So every run,
whatever the model, clears these gates, and each one leaves evidence a reviewer can check without trusting the agent:

| Gate | Evidence (written to `checks\<slug>.md` unless noted) |
|---|---|
| **Sibling shape**: the draft has the shape of 2-3 live posts it sits beside | `node <skill>\scripts\shape.mjs <draft> "<batch>\_model"`: no FAIL; each `look` line answered in one line |
| **Fits the ask**: the post serves the reader and goal in `brief.md` → the ask, in the order that reader cares about (a curious owner gets options and trade-offs first, not the law) | one line: the ask, and the H2 that answers it first |
| **Opening**: hook type chosen from the reader's intent (style JSON `core.reader.intents`, `hook_then_answer`; a scene is one option, not the default), "you/your" in it, 30-60 words for the whole first paragraph (shape.mjs measures that paragraph against the siblings, so trim the paragraph, not just the hook), no law or decree number before the second paragraph (legal stake-first hooks excepted), the main phrase in the first paragraph worded naturally; a scene, when used, comes back later | the opening quoted + hook type + why the reader reads sentence three |
| **Curiosity test**: title + opening + H2s alone, read as the brief's reader: they keep reading after two sentences and learn something new before the first H2 | the new thing they learn, quoted |
| **Headings as reader questions**: H2s carry the main phrase where natural, H3s are the next questions a reader asks (service H3s under "How United Consulting Can Help" may be labels) | `shape.mjs` H3 density + label check |
| **Naming**: no direct competitor named or linked; tools and platforms named neutrally, a few side by side rather than one pitched; Big 4 only as a source (`references/preferences.md`) | qa FAIL on `lib/competitors.json`; `shape.mjs` look on a lone AI tool |
| **Every visual has a job** and passes the 3-reader, swap and rejected-sheet tests | `visual-craft.md` sections 0 and 4: the Job line + the 3 quotes |
| **Before vs after the model post**: the first 150 words and one middle section read side by side with a sibling's | one line: "reads like a sibling / weaker because..." and the fix |

Gates check form; a post can pass all of them and still answer the wrong question (6636 did, 2 Dec 2026). The
first two rows catch that, so write them before the others. When a gate fails, fix the shape first (split
sections into question H3s, rebuild the opening, turn a
taxonomy visual into a *find yourself* view). Do not polish sentences inside the wrong structure: patching a
weak draft line by line is what made the 6635 rerun necessary. **Taking over another agent's draft**: run `shape.mjs`
on it first; with 2 or more FAILs, rebuild from the outline instead of editing it.

## 0. What success looks like (the bar for "done")

A post is done only when Joshua could publish it without a second round. Scripts pass first; then every line below is
true when you read the post the way a newcomer would. Learned the hard way on post 6632 (PT PMA, 20 Nov 2026), where
each of these came back as a correction. Don't hand over half-done work.

1. **A newcomer understands it on first read.** Someone who knows nothing about the country or the topic follows
   every section without re-reading. Plain spoken English, not textbook prose (FK grade 6-9, legal names aside). Each
   section opens with its plain answer ("Sometimes.", "Yes."). The hardest concept gets the most explaining: split it
   into H3 steps (Rule 1, Rule 2, how they work together, worked example), add one plain analogy and a side-by-side
   table. If a section needs two reads, it is not done.
2. **The intro tells the reader why this post is for them.** Off-market topics (another country, a partner's piece)
   open with the bridge to our readers before any detail.
3. **Acronyms: Full Form (ABBR) at first body use, the short form after.** Never the short form first, never
   "ABBR (Full Form)". qa/audit FAIL on it (`acronymIssues`). Undefined acronyms in link anchors count too.
4. **Bold what a newcomer needs, generously.** Key terms where they are defined, and the rules or numbers that would
   surprise someone new (deadlines, caps, who may not do what), plus each section's one-line takeaway (Joshua asked
   for "a bit more bolding" on 6630/6631, 20 Nov 2026: aim for roughly 1-2 bold phrases per H2 section on top of the
   anchors). First occurrence only, never inside a link, never whole paragraphs. Internal anchors bold, external never.
5. **Numbers in digits, consistently.** Durations, timings, amounts and counts in steps, lists, tables and comparisons
   use digits ("About 5 business days", "3 to 7 business days") so they line up with the 10+ figures beside them.
   Words only for non-measure uses ("one director", "the first step"). Visual figures use caps units ("IDR 10BN").
6. **Links send readers to us, or to articles only.** Link EVERY service page we offer that the post touches, not just
   one (Joshua, 20 Nov 2026: "we do provide these services"): `/our-services/company-setup-advisory/`,
   `/our-services/business-operations/` (accounting, payroll, HR admin), `/compliance-licensing-permits/` (visas, work
   permits, licences, tax), `/marketing-strategy-campaigns/`, `/our-services/sales-audit-consulting/`,
   `/our-services/ai-services/`, `/supply-chain-sourcing-advisory/`, `/business-health-check/` (list them fresh with the
   pages.json one-liner in section 8, and check each returns 200 before linking). Plus at least 4 live sibling posts (`SP list`). Bold, varied signposts.
   Each link sits on words that already say something useful where the topic comes up; never a sentence written
   only to carry links (2 Dec 2026). "Touches" means the post discusses that service's work; a page the topic does
   not touch is not linked, and a touched page with no natural place in the body goes in "How United Consulting
   Can Help". Trial tell: "Where a licence decides what your systems record, the **compliance, licensing and
   permits** rules set the standard" says nothing and mislabels a service page as rules.
   **Opening section links (Joshua, 20 Nov 2026):** the part before the first H2 (hook, intro, TL;DR) carries 2-3
   links: at least 2 internal (service page or sibling post, bold) and at least 1 external source on its claim words.
   Elaborate or move content up to make room; qa/audit FAIL without them (Monday News exempt).
   Partner or third-party links go to articles, never service or CTA pages, and never to a page competing with this
   post's own topic. Official sources sit on the claim words (no Sources list). No dead links: check every internal URL.
7. **Every post has at least 1 relevant visual, sharp and full.** No post ships without one (Joshua, 20 Nov 2026),
   new posts and revisions alike; it shows the post's core message, not decoration. No figure in a visual may state a
   rule more broadly than the law does (a big "5 Sec" read as a rule for the advertiser; it is a platform skip rule).
   House look (`templates/viz-house.css`), rendered with `scripts/render-viz.mjs` (3x,
   lossless), logo large, a layout designed for the content and filled with figures, a worked example and a callout or
   band. One contact-sheet look before shipping.
8. **The cover is the post's own.** House system, topic photo not reused from another post or partner cover, no
   partner logos on our site's covers, `check_cover.py` ALL CHECKS PASS.
9. **Strapi holds exactly the post.** `SP push` then `SP audit` ok; replaced media removed (rollback only for live
   posts); Preview checked or the admin link handed over.
10. **Everything learned is written down** in the same session: batch `brief.md` Progress, `checks/<slug>.md`, the
    series or project Context and Log, and this skill or the style JSON when a rule changed.

## 1. Sources of truth (read each ONCE per session)

| What | File | When |
|---|---|---|
| Blog state, series map, open threads, standing laws | `C:\Obsidian\Joshua\20 UCA\Blogs\zz_agent\Context.md` | Start of every session |
| Writing rules: voice, structure, titles, SEO wording, links, CTAs, FAQ, markup, diagrams, pre-ship checklist | `C:\Obsidian\Joshua\20 UCA\Blogs\UCA Blog Writing Style.json` | Before writing. Wins on writing and markup |
| Research method, sourcing, checks, visual rules, lessons | `C:\Obsidian\Joshua\20 UCA\Blogs\Blogs Playbook.md` | Before research |
| Series state and decisions | `C:\Obsidian\Joshua\20 UCA\Blogs\<series>\zz_agent\Context.md` | When the batch belongs to a series |
| A whole house-standard post to imitate | `<skill>\references\model-post.md` | Once, before writing (evergreen); legal: pull a Legal sibling, news: the previous edition |
| Every post by series (snapshot) | `C:\Obsidian\Joshua\20 UCA\Blogs\Post Catalogue.md` | Only for series history; for sibling links `SP list <regex>` is cheaper and current |
| Paths, assets | `C:\Obsidian\Joshua\20 UCA\Blogs\Where Things Live.md` | When you need a path |
| Cover house system | `<skill>\references\covers.md` | Cover stage only |
| Visual thinking: shape, craft floor, slop tells, critique score | `<skill>\references\visual-craft.md` | Visual stage, before the first visual |
| Approved covers and visuals to match (annotated), and rejected work not to copy | `<skill>\references\gallery\README.md` + `covers-sheet.jpg`, `visuals-sheet.jpg`, `rejected-sheet.png` | Cover and visual stages: one look each |
| 2-3 live sibling posts (same series or post type): the shape to match | `SP pull "<batch>\_model" <id>...`, read with `to-text.mjs` | Stage 0, before the plan |
| What the editors like, learned from feedback (naming companies and tools, Watching list) | `<skill>\references\preferences.md` | Start of every run; feedback is sorted into it (its top table) |
| Monday News edition (sweep, order, voice, cover, caption) | `<skill>\references\news.md` (+ `scout-lanes.md`, `caption-news.md`) | News only; wins for news |
| Vietnam legal sources map | `<skill>\references\vietnam-legal-sources.md` | Legal or regulatory topics |
| Strapi server and content rules | `<cms>\CLAUDE.md`, `<cms>\README.md` | Before changing anything in Strapi beyond blog drafts |

The style JSON wins on writing and markup; this skill wins on how a post gets onto the site (the vault was brought
in line on 20 Nov 2026; if an older note still mentions posts.json, localhost or a branch per batch, it is
stale). Joshua's direct instruction in the session beats everything. Ask instead of guessing.
Blog work needs nothing else from the vault: skip `AGENTS.md` (the Log line format is in Stage 7) and read a
series Context's history sections only when the task touches that history.

## 2. Ground rules

- **Drafts only.** `SP push` writes Strapi drafts. Publish only when Joshua says so in this session, and only the posts
  he names (in the admin: open the entry, Publish). Publishing makes it live within ~30 s.
- **Never change a slug** on an existing post; `push` refuses to. Keep the legacyId (the post id).
- **Ask before deleting** any entry, media file or relation in Strapi. **Standing exception (Joshua, 20 Nov 2026):
  replaced images.** When a refreshed cover or visual replaces an old one, the old upload is removed from the media
  library without asking: `SP push` does it on every update (backup to `<draftDir>\_replaced-media\` first, never a file
  any post or job still uses). If the post is published and the live version still shows the old file, it is kept as
  the rollback and listed in `_replaced-media\pending.json`; after Joshua publishes the new version, run
  `SP prune-media "<draftDir>"`. `--keep-media` on push skips the cleanup.
- **Never touch the server** for blog work (no ssh, no docker). Strapi content types and preview changes follow `<cms>\CLAUDE.md`.
- **Never print, paste or log** `STRAPI_URL`/`Strapi_API_Key` from `<cms>\.env`; the tool reads it itself.
  **Preview links are the exception (Joshua, 20 Nov 2026):** `SP preview <id>` prints the Preview-button link (it
  carries `PREVIEW_SECRET`). Give it to Joshua and internal recipients (Ian, the team) wherever a draft needs reviewing,
  instead of the admin edit link. Never send it outside the company.
- **No git for blog content.** Nothing in `<web>` changes, so no branch, commit, deploy or PR. Joshua still owns git
  for anything that does touch a repo.
- Name people they/them unless their pronouns are known. "United Consulting" in prose, never "UCA".
- No em dashes, British English, no exclamation marks. Never put credential values in any output.

## 3. The batch workflow (one session, all state in files)

A batch is 1 to ~10 posts done in one session. Everything an agent learns goes into files in the batch folder, so
the chat only carries short summaries. If the session gets long (context near ~150k) or after a long pause, update
`brief.md` → **Progress** and continue in a fresh session that reads `brief.md` first.

**Batch folder** `C:\Users\joshw\OneDrive\Desktop\United Consulting\Blogs\Drafts\<YYYY-MM-DD>-<batch-name>\`
(batches made with the portable `uca-blog-writer` land in `C:\Users\joshw\UCA Blogs\Drafts\`: search both when
looking for an older batch, a series backdrop or a visual source):
```
brief.md                 topics, reader, angles, decisions, Joshua's feedback, Progress (from templates/batch-brief.md)
research/<slug>.md       distilled research per post (the only research file the writer reads)
research/raw/            fetched pages and search results (never pasted into chat)
<slug>/                  draft dir: <id>.html + <id>.meta.json (id = Strapi legacyId)
checks/<slug>.md         the judgement pass (Stage 3)
_<anything>/             backups and read-only copies (_model, _prev, _before-edits): qa and push skip them.
                         A second copy of an id anywhere else makes qa and push stop.
visuals/src/*.html       in-article visual sources (KEEP them: the v12 sources were lost)
visuals/out/             rendered visuals (+ size variants)
covers.json, covers/     cover specs and renders
```

### Stage 0. Brief
Copy `<skill>\templates\batch-brief.md` to the batch folder and fill it from Joshua's message: topics, post type,
series, reader, any must-include points. A title Joshua gives is a **working title**: the final title, H2s and
main phrase come from the research (Stage 1). Do not stop here: the angle goes into the plan (Quick start step 2),
after research. Ask up front only when the topic itself is unclear. Ids: `SP next-id` gives the first free id
(checks posts.json, media.json and Strapi); number the batch's posts from there in order.
**Siblings (1 Dec 2026):** pull 2-3 live posts the new one will sit beside into `_model\` (same series first, else
the same post type; `SP list <regex>`, `SP pull "<batch>\_model" <id>...`) and run `shape.mjs` on one of them
against the others to see the targets. These, not only `references/model-post.md`, set the shape.

### Stage 1. Research (topic → pain point → real queries → sources → distil)
Method and source rules: Playbook section 1. Per post:
1. **Pain point and intent.** What problem, worry or curiosity puts this topic in the search bar, and which intent
   is it (curious / deciding / stuck / must comply)? One sentence each. When Joshua described the reader, his
   description wins.
2. **Real queries.** `node <skill>\scripts\research.mjs queries "<seed phrase>" -o research\raw\<slug>-queries.md`: candidate phrases and real question queries.
3. **What already ranks decides the phrase.** `node <skill>\scripts\research.mjs ranking "<best candidate>" ["<second candidate>"] -o research\raw\<slug>-ranking.md` prints the phrasing the top pages share in their titles and headings, plus their style (share of question H2s, year in titles); the file holds each page's title, meta and H1-H3. Pages rank because something works, so pick the **main search phrase** where the queries and the top pages agree, in their word order ("vietnam work permit", not our wording), and borrow their heading vocabulary for the H2s. **Can we rank for it, and does it match the reader?** When the top pages are all global brands or roundups (Shopify, NerdWallet, Forbes) and none is about Vietnam, prefer the Vietnam or audience variant people also search ("business software for SMEs in Vietnam" over "tools to start a business"), and make sure the phrase fits the reader in the ask, not only the head term (2 Dec 2026). Then the **missing angle**: the question their headings leave unanswered, which must serve the ask; a gap that pulls the post away from the requested reader goes in the plan as an option, not a decision. 3-5 **FAQ questions** from the real question queries. **Search Console** (1 Dec 2026): never stop the run for it; the plan message offers it in one optional line. If Joshua attaches an export (Queries / Pages CSV), it beats both: take the queries with impressions for this topic, and for a revision the queries the page already ranks 5-20 for (the closest wins). **Minimum evidence before the plan:** the ranking file holds at least 5 real pages (titles + H2s); an empty or blocked ranking file is not evidence, use the bot-check route below. Competitor pages are studied for phrasing only, never cited or linked. `search "<q>"...` gives plain result lists when you need more. **On a bot check** (common: the script search is often blocked; pilot 26 Nov 2026), do not retry and never try to get past it: run the built-in web search for the same query, take the top 5-6 organic URLs, and run `research.mjs ranking --urls <url1> ... -o research\raw\<slug>-ranking.md` for the same heading and phrasing analysis. Short seeds (2-4 words) work best for `queries`; it appends, so run several seeds into one file.
4. **Credible sources.** Government and legal texts, named news outlets, research authorities via their media coverage. `node <skill>\scripts\research.mjs fetch <url> research\raw\<slug>-<n>.txt` saves the page and prints a summary; read only the lines you need (a PDF is saved as `.pdf`: read it with the PDF tool; a "WARNING: block page" result is not a source). Every fact gets its link and date now. **Currency check (pilot, 26 Nov 2026):** for every law, decree or circular the post relies on, confirm it is still in force and not replaced (`references/vietnam-legal-sources.md`, "Currency check"): ranking pages and even the references lag new rules by months (the pilot found Circular 06/2019 replaced by Circular 38/2026). Which institutions may be named (banks, portals): Playbook section 1. Banned sources and the competitor ban: Playbook section 1. For hiring, pay and team-building topics the ranking pages are recruiters, EOR providers and offshore-staffing pitches (competitors: phrasing only, never named or cited); the citable set is job-board salary pages as indicative data, news coverage of salary or rewards surveys, and the law texts for the statutory rates.
5. **Distil** into `research\<slug>.md` (max ~600 words): pain point, main search phrase, FAQ questions, the missing angle, the 5-10 points worth making, verified facts as `claim | source link | date`, the **related questions** readers search next (from the queries and the ranking pages' H2s, e.g. "which bank should I choose"): each gets an H2, H3 or FAQ answer, with typical ranges where exact figures vary ("varies" alone is not an answer; pilot 26 Nov 2026), and the **visual plan**: the 1-3 messages worth drawing (the cost breakdown, the process, the comparison) with the figures each needs, so the writer puts those figures in the prose and the visual stage starts with its content ready (added 26 Nov 2026).

### Stage 2. Write
Read `<skill>\references\model-post.md` once (a whole house-standard post: the moves to copy and its known flaws)
and the siblings in `_model\` with `to-text.mjs` (their opening and one middle section are enough).
**Write from the approved outline, in this order** (1 Dec 2026; the order matters for weaker models, which drift
into encyclopedia structure when they write top to bottom from research notes):
1. The opening (section 0a gate: the hook type the plan named), then the plain answer within ~100 words, then TL;DR.
2. Each H2 as a reader question; under it, the plain answer in the first sentence, then H3s for the next questions.
   Ordered actions and checklists go in `<ol>`; definitions and categories go in prose or a table, not card lists.
3. The worked example, built on the opening's scene (the callback).
4. "How United Consulting Can Help" with one H3 per concrete service (style JSON), Conclusion, CTAs, FAQ.
Short sentences: one idea each, average under ~16 words (`shape.mjs` measures it).
Per post, straight to `<slug>\<id>.html` and `<slug>\<id>.meta.json` (format in section 5), following the style JSON
exactly (hook then the answer within ~100 words, TL;DR, H2/H3 body (no "In this guide" list: the TOC is built on push), fully bold mid CTA,
Conclusion, fully bold closing CTA, FAQ; around 1,500-2,000 words without the FAQ, floor 1,350, more when the
detail is needed). **Note box (27 Nov 2026):** any guide that states dates, deadlines, processing times or fees gets the
green `**Note -**` box directly below the TL;DR (law as written vs practice; markup and wording in the style JSON
`core.note_box`). Not on macro or opinion posts without timelines, not in news, and not for vendor or market prices
alone (software, tools): one caveat line under the price table does that job (2 Dec 2026). **Sourcing vs practice:** write what
the source says; anything beyond it is "usually..." with a one-clause reason, never a rule (style JSON
`core.sourcing_vs_practice`). **SEO and GEO:** the main phrase in the title, the first paragraph (qa checks it there literally: a close variant in the hook FAILs, so weave the exact phrase into the first paragraph), at least one H2 and
the meta (style JSON `seo_geo_wording`); answer the query in the first ~100 words and in each FAQ answer's first
sentence so AI answers can quote it; weave the phrase naturally with varied framings. The TL;DR stays in the body (Strapi's `tldr` field is
not read by the site). **Markup** (26 Nov 2026): copy the house HTML exactly, never invent tags or inline styles; the patterns (paragraphs, lists, images, TL;DR, tables) are in the style JSON `core.format_markup`, and a real example is the model post (`SP pull "<batch>\_model" 5792`). Do not echo the post into chat. Links: the matching service page at least once
(`servicePagePath` in meta too), sibling posts with bold anchors (never the same target twice in one H2 section,
never itself; find them with `SP list <regex>`), external links on the claim words (a decree, law or notice is linked on its own name, style JSON `external_links_and_attribution`). Then the humanizer
pass: `node <skill>\scripts\ai-isms.mjs <slug>` (the `avoid-ai-writing` detector; do not load that skill) and fix
each flag per `<skill>\references\ai-isms.md`, then `node <skill>\scripts\spacing.mjs <slug>`.

### Stage 3. Check
1. `node <skill>\scripts\qa.mjs <batchFolder>`: **FAIL** lines are house-rule breaks, fix them all. **look** lines point at likely trouble (set so the model posts barely trip them): find them with a quick word-count scan (sentences over 30 words, paragraphs over 75 words) instead of hunting, and fix a ">75 words" paragraph by splitting it at a sentence boundary, not by cutting content. Everything qa checks is done; do not re-check it by eye.
2. The judgement pass (Playbook section 4, "How to run it"): the five checks, Joshua's reader gate and the judgement half of the style JSON `pre_ship_checklist`, as ONE read per post, written to `checks\<slug>.md`: per section one line quoting what the verdict rests on, full reasoning only where something fails. "Fine" without a quote is not a check. Three checks a weaker pass skips, each with its own line (pilot, 26 Nov 2026): **(a) the worked example**: redo its arithmetic and check its "good" and "bad" scenarios follow the post's own advice (the pilot's example contradicted its main tip), and the visual must match; every number the hook, TL;DR, example and conclusion share must agree ("three are enough" in the hook vs "buy the first two" in the TL;DR is a defect; 2 Dec 2026); **(b) the "not X, but Y" contrast** at most twice: count its surface forms too ("X, not Y", "not X, it is Y", "X more than Y") and quote each; **(c) bold**: every H2 section has 1-2 bold phrases beyond links (qa points at empty ones); **(d) rhythm**: count the H2 sections built mainly on a bullet list and quote the count. More than half is a defect (options guides drift into list after list): turn some into a table, a short prose comparison, a decision test or the worked example. After edits, re-check only the changed sections.
3. `node <skill>\scripts\shape.mjs <slug>\<id>.html "<batch>\_model"` and the rest of the section 0a gates. Fix FAILs by restructuring (section 0a), then re-run qa and shape once.
4. Do not stop here (1 Dec 2026: one stop only, the plan): go on to Stage 4, Stage 5 and Stage 6 (push the draft). The review table (post, words, FK grade, main search phrase, shape verdict, open questions), `visuals\sheet.png`, `covers\contact-sheet.png` and the 3-reader quotes go in the hand-back with the Preview link. Joshua's edits come back in one reply: apply them in one pass, re-run `qa.mjs` and `shape.mjs`, re-render only what changed, push again.

### Stage 4. AI visuals (in-article)
Rules: style JSON `core.diagrams` + Playbook section 5. **House look since 20 Nov 2026** (Joshua: the v12 set read
low-quality, small-logo and plain): the design language of `references/design-reference-kickoff-plan.pdf`, coded in
`templates/viz-house.css` (Poppins headings, labels and figures, Roboto body, letter-spaced blue eyebrow labels, 42px
logo with a blue accent bar, numbered steps on a thin rule, tinted callouts, navy takeaway band).
**Joshua, 20 Nov 2026:** (a) **no "Source:" line** on visuals (sources live on the claim words in the post); keep one
short explainer or caveat line where it helps ("Every figure is an estimate, not a quote.", "Bar length shows audience
size."). (b) **Size and shape are free**: 613px is only the design width; height, aspect and wide layouts are whatever
the content needs, there is no A4 or fixed format. (c) **Deeper colours**: the css tokens were darkened for contrast
(deeper tints, a bordered green card); vary tints or use a solid card per visual when it helps contrast, no need to
keep every visual identical.
Take the language, never a fixed layout: each visual's layout is designed for its content, and it should be full
(figures, a worked example, a callout or band), not one sparse box. Figures in caps units (`IDR 10BN`, `US$2M`).
Examples: post 6632 (`Drafts\2026-11-20-pt-pma-indonesia\visuals\src\`), posts 6630 and 6631
(`Drafts\2026-11-20-gsc-refresh\visuals\src\`: budget buckets plus worked example, route comparison columns, platform
rows with audience bars, numbered steps plus rule cards). **At least 1 visual per post, always** (Joshua, 20 Nov 2026):
pick the post's core message (the cost breakdown, the process, the comparison) and draw that; 2-3 when the content
supports them. Wording verbatim from the post. A post handed back without a visual is not done.
0. **Job, then shape** (`references/visual-craft.md` sections 0-1, 1 Dec 2026): each candidate message must pass one
   job test (find yourself, order/time, compare, size, calculation) or it is not drawn; a taxonomy (roles, tiers,
   types) is crossed with real reader situations or left in prose. Then six lines per visual in `checks\<slug>.md`
   (job, message, reader question, shape, hero element, ending), using the visual plan from the approved plan. Glance
   at `references/gallery/visuals-sheet.jpg` and `rejected-sheet.png` ONCE so the new set reads as a sibling of
   approved work and unlike the rejected; copy the language, never a layout whose shape does not fit.
1. Write each visual as an HTML file in `visuals\src\` (613px wide design) linking the Google Fonts (Poppins 500-700,
   Roboto 400-700) and `file:///C:/Users/joshw/.agents/skills/uca-blog-strapi/templates/viz-house.css`.
2. Render all at once: `node <skill>\scripts\render-viz.mjs "<batch>\visuals\src" "<batch>\visuals\out"` (3x, lossless
   WebP, fails a file whose fonts or images did not load). The old `<web>/tools/ai-posts/render-viz.mjs` (2x, lossy q90,
   which blurred small coloured text) is retired for blog visuals.
3. Look ONCE: `node <skill>\scripts\contact-sheet.mjs "<batch>\visuals\sheet.png" <batch>\visuals\out\*.webp --cols 3`, then the written tests (3-reader, swap, rejected-sheet) and the 7-check score (`visual-craft.md` section 4) into `checks\<slug>.md`. Ship at 12/14 with no 0 and all three tests passed; otherwise fix all in one batch, re-render, look once more, stop.
   A revised visual already pushed needs a NEW file name (`-v2`): uploads are matched by name.
4. Place them with the `format_markup.images` figure, **pointing at the local file by a path relative to the draft
   dir**: `<img src="../visuals/out/viz-<name>.webp" alt="...">` (srcset entries the same way). Do not copy files into
   `<web>\public`. `push` uploads every local file the body links to and rewrites the links to
   `https://cms.unitedconsulting.asia/uploads/...`. Give each visual a unique, descriptive file name: uploads are
   matched by name, so a reused name reuses the old file.

### Stage 5. Covers
Follow `<skill>\references\covers.md` (its first section: one cover per post with its own backdrop unless the post is in a named series; match `references/gallery/covers-sheet.jpg`; the subject must read at thumbnail size). Find photos with `node <skill>\scripts\find-photo.mjs search "<subject words>"` (free licences, credit line; Unsplash or Pexels are fine too; daylight, no watermark, no faces as the subject; pick
the one whose subject a stranger names in one second; record source, licence and credit in `brief.md`) and `find-photo.mjs get "<File:...>" research\raw\cover\<name>.jpg` (rejects broken downloads, prints brightness); a CC BY credit goes on the cover (covers.md "Credit"). The `--draft` render now runs the geometry checks too: fix any FAIL (e.g. a tagline too wide) BEFORE showing it (26 Nov 2026). Write `covers.json` for the batch, run
`node <skill>\scripts\render-cover.mjs covers.json covers --draft` with the headline, pivot and tagline from the
approved plan, fix any FAIL, look at `covers\contact-sheet.png` once yourself (no separate wording round: 1 Dec 2026),
then run it again without `--draft` (renders, exports the JPEG cover, runs `check_cover.py`). Name the JPEG
`Blog-Post-<slug>-cover-image.jpg` and put it in meta `cover.source` with its `alt`.

### Stage 6. Into Strapi (drafts)
From `<web>`:
1. `SP push "<batch>" --dry`: per post, create or update, uploads, FAQ count, and for existing posts whether the body
   changed. Fix any `!` line (missing local files) and any error (unknown author/category/tag id, slug clash).
2. `SP push "<batch>"`: writes the drafts (TOC anchors rebuilt like the site, FAQ accordion → `faq[]` for FAQPage
   schema, cover and body images uploaded, `modifiedDate` set on updates). It prints each entry's admin link. On an
   update it then cleans up replaced images (see the ground rule on deleting): it prints each one backed up and deleted,
   or kept for rollback. After publishing a post that had rollback files, run `SP prune-media "<draftDir>"`.
3. `SP audit <id> [id...]`: house rules on what Strapi now holds, plus no cover, `/wp-content/uploads` links left in
   the body, FAQ without `faq[]`.
4. **Look at it**: in the Strapi admin open the entry (or the Blog Post list's Preview column) → **Preview**. It renders
   the draft in the real blog page. Check title, TL;DR, images, both CTAs, FAQ (first open, no jump). Use the
   built-in browser pane, screenshots at `scale: 0.5`, text checks with page-text tools. If the browser is not signed
   in to the admin, give Joshua the admin links instead.

**Existing post (revise, retitle, add FAQ/images):** first check whether it is live (`SP list <slug-regex>` shows live
or draft-only) and say which path you take in one line, before editing (Joshua, 26 Nov 2026: "revise" can just mean
he is coming back to a draft after a few days):
- **Draft only, never published** → "This post isn't live yet, so I'm continuing the draft." Normal writing flow; no
  revision wording, no change notes.
- **Live** → "This post is live, so I'm treating it as a revision." Revision flow below, and before any edit:
  **back up** with `node <cms>\tools\strapi-backup.mjs "<batch>\_backup-live-<date>" <id>...` (both versions, live
  HTML, cover, `index.json`; the undo button), and check **who edited last**: a post revised in the last few days gets
  light edits only, and the hand-back asks whether it should stay as is (27 Nov 2026).
- **Live and `_strapi.draftDiffersFromLive` true after pull** → someone has unpublished edits: stop and ask before overwriting.

Revision flow (after the push, **prove live did not move**: compare each post's live `updatedAt` and title with the
backup `index.json`; empty `excerpt`/`cardExcerpt` in meta keep what Strapi has, so set them from the new description
when the old ones are stale): `SP pull "<batch>\<slug>" <id|slug>` writes `<id>.html` (TOC removed) and `<id>.meta.json` from the
Strapi **draft**. Edit, `spacing.mjs`, `qa.mjs`, then Stage 6 (push only ever writes the draft; the live post stays as
it is until Joshua publishes). Patch, don't rewrite (section 6). A pull-then-push with no edits reports "content
unchanged". The Preview link of a live post with a pending revision opens the **revision preview**: Current / Changes /
Future tabs, changes in yellow, and a comment column (in the admin list its button is the yellow "View modified changes").

**Change notes, only when Joshua asks** ("with change notes", "note the changes", "explain each change"): after the
push, write `<batch>\<id>.notes.json` with one entry per change, `{ "quote": "<text exactly as it now reads in the
draft>", "note": "<why, one short line>" }` (add `"prefix"` with the few words before it if the quote occurs twice),
then `node <cms>\tools\strapi-comments.mjs notes <id> "<batch>\<id>.notes.json" --dry`, and without `--dry`. Notes
show green in the preview. Style of a note: the reason, not the old text (the Current tab shows that): "Renamed
heading for better SEO", "Replaced outdated law (Decree 01/2021) with Decree 168/2025", "Updated 2025 figure to 2026".
Quote the new words themselves, short (a phrase or sentence, not a whole section). It refuses if the post is not live,
the draft matches live, or any quote is not in the draft: fix the quote, nothing is half-added. A wrong note:
`strapi-comments.mjs delete <commentId>`.

**Reviewer comments** (drafts and revisions alike: every draft Preview has the comment column since 1 Dec 2026).
"There are new comments" with no post named: `node <cms>\tools\strapi-comments.mjs inbox` lists posts with comments
waiting on the writer. `strapi-comments.mjs list <id>` prints them (who, which tab, the selected `quote` and the words
around it, the message; a reopened one ends with a "Follow-up from <name>:" line). To act on them: pull, find each
quote, edit, push, then `strapi-comments.mjs reply <commentId> "<what changed, or why not>"` for each one (one short
line, e.g. "Cut to two sentences and led with the fine"). Do **not** `resolve`: the reviewer closes or reopens
replied comments in the preview. Change notes on a draft-only post only when Joshua asks (`notes ... --draft`).
Publishing the post clears the board.

### Stage 7. Hand back
One message: what changed, the draft dir(s), each post's **preview link** (`SP preview <id>`, full URL) plus its admin link, `audit` result, open questions. Then
**Joshua reviews in Preview and publishes** (or tells you to publish named posts). After it is live
(`https://www.unitedconsulting.asia/blog/<slug>/`, ~30 s after publishing): check each live URL, list them for Ian to
re-index, and update the series Context (state line or tracker), the Post Catalogue's series table and
`brief.md` → Progress. There is no tracking sheet for general posts (the pillar Google Sheet is updated only when
Joshua asks). Optional after a big batch: `bash <cms>/tools/compare-worker.sh --live` to compare the Worker's
rendering with the live site.

### Stage 8. Hand-off pack (covers to the posting folders, captions), part of the hand-back
1. **Covers.** `node <skill>\scripts\export-covers.mjs "<batch>" --dry`, then without `--dry`. It copies each
   post's lossless cover PNG to where Joshua posts from, named so he can pick it at a glance: series posts
   `Blogs\<Series> Blog Images\<exportLabel> <title>.png` (`exportLabel` in meta, e.g. `"AI 3"`, `"Legal 4"`: the
   series label from the Post Catalogue), Monday News `United Consulting\UCA Monday News\<D><Mon>_Image.png`,
   others `Blogs\Other Blogs\<title>.png`. It never overwrites a different file and lists older files under the same
   label (a retitled post): tell Joshua, delete only when he says. Run it after the last title change; if Joshua
   retitles in the admin later, `SP pull` and run it again.
2. **Captions.** One per post, used on LinkedIn and Facebook alike: `<skill>\references\captions.md` (shape, emoji
   level, news short form; rebuilt 25 Nov 2026 from the live LinkedIn feed: never the 🇻🇳 flag, an emoji on the
   email line, 10-12 hashtags, ~150-250 words). Write them to `<batch>\captions.md`, run `ai-isms.mjs` on that file, then show them in
   chat as copy-friendly blocks in the hand-back message. **4+ posts: propose a Word doc** (per post: heading,
   cover, caption, page break): use the agent's own docx tool first, else
   `python <skill>\scripts\captions-docx.py <captions.md> <out.docx>` if python-docx is installed; offer an install
   only if neither (26 Nov 2026).

**End of session:** one line in the series' `zz_agent/Log.md` (or `20 UCA/Blogs/zz_agent/Log.md` for cross-series
work) as `YYYY-MM-DD | <agent> | what changed | files`, per the vault's `AGENTS.md`. New lessons go in the Playbook
section 9. Never commit the vault or a repo unless Joshua asks.

## 4. Keeping it cheap

Cost is driven by the number of agent steps and by how much context is re-sent. So:
- Use the scripts here instead of writing new ones. If a reusable script is truly missing, add it to `<skill>\scripts\`
  (Strapi API scripts go in `<cms>\tools\`, which is in git), document it here, and say so in the hand-back.
- Raw pages, search results and renders go to files; read only the lines you need. Look at images through one contact sheet.
- Batch tool calls; write each post in as few passes as possible; ask Joshua for all feedback in one message. Run each draft fix pass as one batch of targeted old-and-new replacements applied in a single scripted pass: one edit per round-trip multiplies steps, and rewriting the whole draft after a script has touched it trips stale-write guards and forces a full re-read.
- **No parallel fan-outs** (27 Nov 2026: 6 parallel agents on a 10-post revision used ~40% of a usage window). Work
  post by post in one session; split a big batch across sessions instead.
- No review subagents per post. A subagent only for genuinely independent heavy research. GPT peer review only when Joshua calls it (Playbook section 7).

## 5. Draft files

`<id>.html` is the post body without the TOC (the TOC is built on push). `<id>.meta.json`:
```json
{ "id": 6630, "slug": "lowercase-hyphen-slug", "title": "Title With Year (2026 Guide)",
  "seoTitle": "...(max 60)", "description": "...(140-158)", "focusKeyword": "one lowercase phrase",
  "postType": "evergreen_guide", "series": "AI", "postDate": "2026-11-23T09:00:00+07:00",
  "authorId": 11, "categoryIds": [1], "tagIds": [],
  "excerpt": "", "cardExcerpt": "", "servicePagePath": "/our-services/<page>/",
  "cover": { "source": "../covers/Blog-Post-<slug>-cover-image.jpg", "alt": "..." } }
```
- `postType`: `evergreen_guide`, `service_pillar`, `legal_explainer`, `standalone`, `monday_news`.
- Authors (legacyId): 11 Joshua Wee, 10 Shoji Garay, 7 Ian Robin, 8 United Consulting Asia. Category 1 is the blog. Ids
  refer to Strapi `legacyId`; push stops if one is missing.
- New post: `slug, title, seoTitle, description, focusKeyword, postDate, authorId` are required. `excerpt` defaults to the
  description. qa checks focusKeyword as a literal substring of the title: keep the phrase in its exact search form
  (a possessive or plural breaks the check: "Vietnam's AI Law" fails "vietnam ai law"). On updates, a field left out
  keeps what Strapi has. `cover.existing` (written by pull) means "keep the
  current cover"; set `cover.source` only to replace it.
- `postDate` is the date shown on the site and its place in lists.
- `servicePagePath`: the post's main service page, any site path with a trailing slash (root-level pages like
  `/marketing-strategy-campaigns/` are allowed since 25 Nov 2026; before that Strapi refused to publish them). The site does not
  display it.
- `exportLabel` (optional, local only: push ignores it): the series label for the cover file name in Stage 8
  (`"AI 3"`, `"Legal 4"`, `"SETUP P"`). Leave it out for one-off posts and Monday News.

## 6. Post types and revisions

Rules per type are in the style JSON `post_types` (evergreen guide, legal explainer, Monday News).

**Revising an old post to the new rules**: patch, don't rewrite. Add the year to the title, fix the SEO
title/description/focusKeyword (one main phrase, lowercase, not a comma list: many old posts still have comma
lists), add the service link and sibling links, bold both CTAs, add the TL;DR (and the note box under it when the post has timelines or fees), add the FAQ, fix links
and spacing, justify body paragraphs, add a visual if it has none, and check every law, fee and figure is still current.
Weave stray "Related guides" lists into the conclusion as sentences with bold anchors. Rewrite prose only where Joshua
asks or a rule demands it.

**Monday News: `references/news.md`** (folded in from the `uca-news-blog-strapi` branch skill on 1 Dec 2026;
its rules win for news: sweep, SME-first order, neutral voice, light bolding, fixed news cover, news caption).
Fixed title `Vietnam Business News: Week in Review (DD Mon YYYY)`, `postType: monday_news`. The Hermes
`uca-monday-news` skill is the WordPress-era sweep; ignore its publishing parts.

**Unsure about the main search phrase?** Run `research.mjs ranking` on the two or three candidates and take the one
the top pages and the queries share most; put the choice and its evidence in `research\<slug>.md`. Search Console is offered in the plan, never
waited for.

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
| `SP next-id` | First free post id (posts.json, media.json and Strapi legacyIds) |
| `SP list [regex]` | Posts in Strapi (live or draft-only), newest first: id, date, slug, title. For sibling links and previous editions |
| `SP pull <dir> <id\|slug>...` | Strapi draft → `<id>.html` + `<id>.meta.json` |
| `SP push <dir\|batch> [--dry]` | Draft files → Strapi drafts (uploads cover and body images, TOC, faq[]); never publishes |
| `SP audit <id\|slug>...` | House rules + Strapi checks on what Strapi holds |
| `SP preview <id\|slug>... [--live]` | The Preview-button link (draft by default), for hand-backs and review emails; needs `PREVIEW_SECRET` in `<cms>\.env` |
| `npx tsx C:/Users/joshw/uca-strapi/tools/strapi-publish.mts <id>...` | Publishes the named posts (only ids Joshua names in the session); live in ~30 s (added 25 Nov 2026) |
| `SP prune-media <draftDir> [name...]` | Deletes replaced media nothing references (backup to `_replaced-media\` first); no names = the rollback list in `pending.json` |
| `scripts/research.mjs` | `queries` (real search phrasing, appends), `ranking` (top pages' titles/headings + shared phrasing: picks the keyword; `--urls` for pages from the built-in web search after a bot check), `search` (compact results), `fetch` (page text to a file; PDFs saved as .pdf; warns on block pages) |
| `scripts/find-photo.mjs` | Cover photos: `search` Wikimedia Commons (free licences, credit line), `get` a validated download with brightness (26 Nov 2026) |
| `scripts/captions-docx.py` | Bulk captions file → Word doc (heading, cover, caption, page break per post); needs python-docx (26 Nov 2026) |
| `scripts/shape.mjs <draft.html> [siblings...]` | Sibling shape gate (1 Dec 2026): H3 density, sentence length, numbered lists, internal links, bold per section, product name-drops, opening checks, vs 2-3 live siblings in `_model\` (or the house baseline). FAIL = restructure |
| `scripts/render-news-cover.mjs`, `scripts/build-news.py` | Monday News cover (date line only) and markup builder (`references/news.md`) |
| `scripts/qa.mjs` | Draft checks: house rules + readability/flow pointers, over a draft or a whole batch folder |
| `scripts/spacing.mjs` | Normalises spacing and upgrades the FAQ block in draft `.html` files |
| `scripts/to-text.mjs` | Post HTML → compact Markdown (~40% fewer tokens): read a sibling or model post, or review a draft |
| `scripts/ai-isms.mjs` | The humanizer check: `avoid-ai-writing` detector on each draft (or a captions file), compact verdict and flagged phrases |
| `scripts/export-covers.mjs` | Stage 8: final cover PNGs to the posting folders with the house file names (`--dry` first) |
| `scripts/render-cover.mjs` | Covers from `templates/cover-template.html`, exports, checks, contact sheet |
| `scripts/contact-sheet.mjs` | Many images into one labelled sheet |
| `scripts/gallery-add.mjs` | Adds an approved cover (`cover <img> <name>`) or visual (`visual <webp> <name> <src.html>`) to `references/gallery/`; `sheets` rebuilds the two gallery sheets. Run after approval, then add a line to the gallery README (added 26 Nov 2026) |
| `scripts/check_cover.py` | Cover geometry and series-identity checks (called by render-cover) |
| `scripts/render-viz.mjs` | In-article visuals HTML → 3x lossless WebP (with `templates/viz-house.css`); replaces `<web>/tools/ai-posts/render-viz.mjs` for blogs |
| `lib/rules.mjs` | The shared rule checks behind qa and audit (banned phrases come from the style JSON) |
| `lib/competitors.json` | Competitor blocklist: qa/audit fail on it, research marks it. Add new competitors here |
| `scripts/gdoc-apply.py` | Google Doc edits the gworkspace MCP cannot do: tab-scoped find/replace and rewriting comments (`--dump` saves all comments). Spec in a JSON (`doc_id`, `tabs{replace, comment}`, `comment_ids`, `comment_text`); dry run by default, `--apply` writes. Comments are plain text (no bold via the API): use caps labels and blank lines. When marking edits in a Doc, highlight whole changed sentences, never word-by-word diff fragments (Joshua flagged the choppy yellow on 20 Nov 2026) |
| `scripts/gdoc-edit.py` | Tracked edits in a review Google Doc tab (added 25 Nov 2026): replaces exact passages, highlights the new text yellow, sets bold and links, rewrites comments. Also `recolor` (re-highlight text in another colour: a later review round goes GREEN, round 1 stays yellow, Joshua 25 Nov 2026) and `comments` (one What/Why/Check note per change). Dry run by default, `--apply` writes. Comments made through the API cannot be anchored to text, so put new notes in the tab's anchored summary comment or rewrite an existing anchored one; keep a few unchanged words at the start of a passage that carries a comment so the anchor survives |
| `scripts/gdoc-diff.py` | Before pushing edits reviewed in a Google Doc: compares each tab (meta table + paragraphs) with the local `<id>.html`/`.meta.json` and lists what differs, so Doc-only fixes reach the files (added 25 Nov 2026). Read-only |
| `scripts/audit.mjs` | Legacy: the same rules on the frozen `posts.json`. Use `SP audit` instead |

Still useful from `<web>`: service pages
`node -e "require('./data/seed/pages.json').filter(x=>x.status==='publish'&&x.path.startsWith('/our-services/')).forEach(x=>console.log(x.path,'|',x.title))"`
(pages are not in Strapi). Never read `posts.json` or `pages.json` whole (3-4 MB).
