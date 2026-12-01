# Blogs Playbook

The content standard for unitedconsulting.asia blogs: how to research, what makes a source credible, how to check a post, what the visuals look like and how a post ships. Writing style and on-page format live in `references/style.json`. The step-by-step workflow, the scripts and the door into Strapi live in `SKILL.md` of this skill (`uca-blog-writer`). Posts live in Strapi (cms.unitedconsulting.asia) since 19 Nov 2026; `SP list` is the truth for what exists and what is live. Batch state lives in each batch's `brief.md`.

Cleaned up 18 Nov 2026 (WordPress, Rank Math and lint-battery history removed). Every rule kept here has been enforced or broken at least once since Sept 2026.

## 1. Reader and research

**Who reads this.** Foreign SME owners, country managers and investors with a Vietnam problem: setting up, hiring, staying compliant, or deciding whether a tool or investment is worth it. They are cautious, time-poor and allergic to fluff. Every post lands on "what this means for you".

**The research method (every post, even when a title and brief are given).**
1. **Topic → pain point.** Find the real problem or worry that puts the topic into the search bar, and write it in one sentence. Recurring pain points across the corpus: compliance velocity (decrees landing fast), hidden cost and timeline surprises, hiring and retention, entity setup vs EOR trade-offs, payroll and tax mechanics, data protection duties, and AI hesitancy (trust, cost, data readiness).
2. **Pain point → the queries people type.** Reverse-engineer the search phrasing from the pain point: autocomplete and question queries ("how to...", "can I...", "cost of...", "... vs ..."), plus the Search Console export only if the editor gives one (never wait for it). Choose the **main search phrase** (what people actually type, not our wording) and 3-5 real question queries for the FAQ. Writing to the queries is what earns SEO and GEO (AI answers quote pages that answer the question directly).
3. **What already ranks.** Pages rank because something works: the phrasing the top results share in their titles and headings is the evidence for the main search phrase and the heading vocabulary (the skill's `research.mjs ranking`; the editor, 20 Nov 2026). Then find which angle or question they leave unanswered. Lead with the reader's problem, not the firm's capability.
4. **What is being said.** Pull the facts from credible sources (below): current law and decrees, government releases, named news outlets, research authorities. Every fact is collected with its link and date at this stage, so nothing is invented at writing time.
5. **Distil.** Keep the 5-10 points that answer the pain point and the queries, plus the verified facts. That distilled note, not the raw pages, is what the writer works from.

Pain-point signals beyond search: Quora, expat.com Vietnam forums, Facebook expat and legal groups, and law-firm FAQ or "common mistakes" pages (Reddit is unreachable on this network). Source map for legal topics: the skill's `references/vietnam-legal-sources.md`.

**Credibility-first sourcing.** Laws and decrees cited with exact numbers and dates (Law 134/2025/QH15 (AI Law, in force 1 Mar 2026); Law 91/2025/QH15 (PDPL) with Decree 356/2025 (from 1 Jan 2026, Art. 20 cross-border); Decree 254/2026 + Circular 91/2026 (e-invoices); Decree 342/2026; Decree 393/2026; Decision 1671/QD-TTg (Aug 2026); Resolution 57-NQ/TW). Stats carry the source name and date (Strand Partners/CIO adoption data: 26%, 245,000 establishments; 6.3m establishments vs ~900k formal enterprises). News facts come from named outlets or government releases. If a fact cannot be verified, cut it or label it clearly. Verified facts in the batch's `research/<slug>.md` override any reviewer claim. **Stable sources only for news links**: the vietnam.vn aggregator is banned (reposted, unstable); prefer the original outlets (Vietnam News Agency domains, government sites, named wires). **Attribution ships with its hyperlink (16 Nov 2026):** never write "X and Y reported" without the article link, news doubly so. Prefer embedding the hyperlink in the claim phrase itself ("prices fall 2% from 1 November"); an explicit outlet citation ("The Straits Times reported") appears at most 1-3 times per post and never back to back. When a claim comes from an article already linked nearby, drop the repeated attribution instead of leaving it bare. Walled sources (Reuters returns 401, McClatchy domains 403): if no mirror of the same wire resolves, keep the attribution as plain prose ("Reuters reported on 5 November") with no href; a claim with no findable source gets cut, never left bare.

**Competitor ban.** Never name or link DIRECT competitors: firms that sell what we sell to SMEs (company setup and corporate services such as InCorp, recruitment, EOR, payroll and HR-services firms, licence agents, SME consultancies): their pages carry CTAs, so the name and the link both funnel readers away from us (9 Nov 2026). **Relaxed 1 Dec 2026 (editor-in-chief):** tools and platforms (Odoo, Gmail, ChatGPT and the like) may be named neutrally, never pitched, with no sign-up or pricing links, preferably a few side by side; the Big 4 may be named or linked as a source, never framed as who to hire. Judgement, not a hard rule: `references/preferences.md` holds the detail. The blocklist lives in the skill at `uca-blog-writer\lib\competitors.json` (checked by qa.mjs and `SP audit`, flagged by research.mjs); add names there when you meet a new competitor. Cited studies keep their author name for honesty (e.g. "Microsoft research") but the vendor link goes. **Institutions the reader must deal with are not vendors** (26 Nov 2026, pilot): banks in a bank-account post, government portals, courts, industrial-park operators may be named as facts, with ranges where exact figures vary ("minimum deposits at the big local banks run from about VND X to Y"); link only to official rule or fee pages, never to product or sign-up pages, and never rank or recommend one. **Research authorities (Gartner, OECD, ILO, VCCI, Strand Partners) are sources, not competitors**: name them as study authors, but link the media coverage of the work rather than their own pages (their pages sell too) (11 Nov 2026). The goal: the reader keeps thinking "I can contact United Consulting for this", not "let me check that other firm". That means no SHOPPING FRAMES either: sections never hand the reader a complete market-evaluation instrument (vendor checklists, "when you talk to firms, ask...", "ask for demos and references", shortlist judging) and sign off on an external reference; they end on a quality standard or a soft "can help" service frame (6 Nov 2026).

**Service framing** (wording rules) lives in the style JSON, `core.point_of_view`.

## 2. Writing

**Since 17 Nov 2026 the writing style and on-page format live in `references/style.json`** `references/style.json`. Read the whole file before drafting or revising. It covers voice, point of view and brand naming, engagement (hook then answer, headings, analogy, experience lines, worked examples), readability, bolding, mechanics, linking language, SEO/GEO wording, structure, TL;DR, CTAs, titles, length, banned phrases, markup and per-type rules.

Headline decisions (17 Nov 2026): "United Consulting" in prose in every series, never bare "UCA"; "we" and "our" are fine where they sound right, never "our team"; the AI series is the language and length model; length floor 1,350, target ~1,500, soft ceiling 2,000; spacing per `core.format_markup` (run the skill's `spacing.mjs`). the SEO lead's SEO rules (Nov 2026): year in every title, a link to the matching service page, an FAQ accordion of 3-5 search questions after the closing CTA, one topic per page with the main search phrase in the title, first paragraph and an H2, never change slugs, and list updated URLs for the SEO owner to request re-indexing (Google Search Console).

## 3. (merged into section 2; numbers kept so "section 4" references still work)

## 4. Checks (before anything ships)

The skill's `qa.mjs` (drafts) and `SP audit` (posts in Strapi) catch the mechanical rules. The checks that matter most need judgment, and they are done by reading:

1. **Language.** Simple, plain, confident. Short sentences, everyday words, British spelling, no jargon left unexplained, no AI-isms (style JSON `core.banned`, then the skill's `ai-isms.mjs` humanizer pass).
2. **Credibility.** Every fact has a working link to a credible source and the right date; numbers are current; nothing is overstated; no direct competitor names or links, tools named neutrally; the advice is correct for Vietnam.
3. **Flow and readability.** The answer comes within the first ~100 words; headings alone tell the story; each section moves the reader forward; no section restates the last in different words; lists where there are 3+ items; paragraphs at most 75 words.
4. **Engaging to read.** A real hook, a worked example or an honest "we see" line where it helps, one plain analogy, and every section answers "how does this affect me?".
5. **Simple tone.** It sounds like a calm expert talking to a busy owner, not a brochure.

**The reader gate (10 Nov 2026, on EVERY section, both perspectives).** Two readings per section: (a) standalone, this section alone; (b) as a stranger who arrived from a similar blog and owes us nothing. Four questions, answered with real reasoning, never a tick: (1) can I understand what is being said? (2) can I read it easily: are the main points in their own paragraph, in a numbered or bulleted list where there are more than two, and bolded where they are key terms? (3) is this redundant with the previous line or section (including theme repeats in different words)? (4) what related question would I have that this blog does not answer? Plus the interlink check: a curious reader reaches the topic they want intuitively, without playing detective; anchors name the destination's topic and sit where the curiosity fires. A check that says "fine" without quoting what it read is worthless.

**How to run it (one pass per post, in a file).** The five checks above, the reader gate and the judgement half of the style JSON `pre_ship_checklist` are one read of the post, section by section, not three passes; the mechanical half is already done by `qa.mjs`, so do not re-check it by eye. Write the result to `<batch>\checks\<slug>.md`, not chat: per section one line quoting the sentence the verdict rests on, plus the answer to question (4); full reasoning only where an answer is a problem, then the fix. Re-check only the sections you changed. The editor sees the one-table summary (skill Stage 3), and the file if they ask.

**Also before shipping**
- **Verification**: after every push, run `SP audit` and open the post with the Strapi **Preview** button; after the editor publishes, check the live URL. Never claim a change without checking what Strapi or the site serves.
- **Visual QA** at 760px (the real reading column) and full size: no overflow, no clipping, text legible, boxes aligned. Check renders before shipping, not after the editor finds the problem.
- **SEO**: the title, SEO title, description, main-phrase placement and FAQ rules (style JSON `seo_geo_wording`) are checked by `qa.mjs` and `audit`. What needs judgement: is the main phrase what people actually type, and does it read naturally where it sits?

## 5. Visuals and covers

**Opening links (20 Nov 2026)**: the opening section (before the first H2) carries at least 2 internal links (service page or sibling post) and 1 external source link; qa enforces it.

**Visual tweaks (20 Nov 2026)**: no "Source:" line on visuals (keep one explainer or caveat line), any size or aspect (no fixed or A4 format), deeper colours and contrast (css tokens darkened; vary tints per visual), and never let a big figure overstate a rule (the "5 Sec" card).

**At least 1 visual per post (20 Nov 2026)**: every post, new or revised, carries at least one relevant in-article visual in the house look below, showing its core message. Examples: 6632 (PT PMA), 6630 and 6631 (GSC refresh batch).

**In-article visuals (current, 20 Nov 2026)**: the house look is now the design language of the kick-off plan PDF the editor picked (saved as `references/design-reference-kickoff-plan.pdf`), coded in `templates/viz-house.css` and rendered sharp with `scripts/render-viz.mjs` (3x, lossless WebP). Poppins + Roboto, letter-spaced blue labels, big logo with a blue accent bar, numbered steps on a rule, tinted callouts, navy takeaway band. Layouts adapt to the content, never fixed. Visuals should be full, not sparse. Caps units ("IDR 10BN"). First example: post 6632 (PT PMA). Why: the v12 set read low-quality (lossy 2x render), the logo too small, the layouts plain and empty (20 Nov 2026). The paragraph below is the earlier baseline; where it conflicts, this one wins.

**Earlier baseline (17 Nov 2026)**: follow `core.diagrams` in the style JSON. Mostly blue and white on a #f6f8fc background, green only for the one highlight word in the title, no orange, amber or red. Logo only plus a small solid green tag. Title Case labels. Restrained like the AI series v12 set (benchmark: `viz-ai-8-what-ai-costs-v12`, rendered files in the repo under `public/wp-content/uploads/2026/11/`). Simple stacked rows and cards are fine when they read faster than a clever layout. Keep every visual's HTML source in the batch folder (`visuals/src/`): the v12 sources were not kept.

- **Message first**: write the one sentence each visual exists to show, then cut anything that does not serve it. No equal-card grid templates, gradient text, glassmorphism or neon. Bars need an obvious length rationale or become equal-weight comparisons. Aligned boxes everywhere.
- **Craft**: icons optically centred in their badges; one accent system per visual; full-width row boxes over floating columns with dead space; estimates marked "~" and prices framed as indicative, never quotes.
- **Text scale**: legible at ~760px. If text does not fit, grow the canvas or split the visual; never shrink type.
- Copy inside visuals is verbatim from the post.

**Covers** (1200x675, house system): full rules and the render procedure in the skill's `references/covers.md`. Real topical photo backdrop (licensed, no people, no Anonymous imagery) or the sanctioned abstract code treatment, house scrim, fixed positions (logo plate, green category chip, Oswald headline with one green highlight box, rule, Barlow tagline). No series prefixes on artwork. Two-stage flow (6 Nov 2026): DRAFT renders for the editor's wording and format approval before any final render. Monday News uses the news variant (blue NEWS UPDATES chip, bright daylight photo).

## 6. SEO and GEO

There is no Rank Math on the new site. The SEO title, description and focus keyword live in each draft's `.meta.json` and go into Strapi's `seo` component on push; the FAQ accordion becomes Strapi `faq[]`. The site builds the meta tags plus Article and FAQPage schema from them.
- Focus keyword = the main search phrase from the research stage (real query language, e.g. "AI for business", "AI workflow automation", "local AI vs cloud AI", "AI ROI"), one phrase, lowercase.
- Meta title: main search phrase first, the year, at most 60 characters, no clickbait words. Meta description 140-158 characters with the main phrase.
- Weave the main phrase naturally with varied framings; intrusive repetition gets flagged by readers and reviewers.
- GEO: answer the query in the first ~100 words and in each FAQ answer's first sentence, so AI answers can quote it.
- Series labels ([AI N], [Legal N]...) are tracking names for notes and chat, never in titles.

## 7. Review loop (on call only)

- **AI peer review runs only when the editor calls it for the turn** (6 Nov 2026). Never attach a review to a run on your own initiative.
- When the editor calls it: a second model gives a main-points review (bullets, no rewrites, no praise padding).
- **Peer-review doctrine**: edit or defend each point. House canon, verified facts and the editor's instructions beat reviewer claims. Record dispositions (accepted or defended with reason). On re-checks, send the reviewer the brief AND the fixes already applied so it verifies instead of re-discovering; re-litigate nothing already dispositioned. Reviewer taste never overrides the editor's editorial choices. Text-only reviews cannot see titles or meta: verify that layer separately.
- Dispositions go to the editor in the delivery, with accepted fixes already applied.

## 8. Publishing

- **The editor publishes.** Agents push Strapi drafts; the editor reviews in Preview and publishes in the Strapi admin (live within ~30 s), or names the posts an agent may publish. Never publish, unpublish or schedule anything on your own. Live: `https://www.unitedconsulting.asia/blog/<slug>/`.
- After publishing: list the live URLs for the SEO owner to request re-indexing (Google Search Console) and update `brief.md` Progress. Any tracking sheet is updated only when the editor asks.
- Captions and social copy go in chat as a copy-friendly text card, never to the clipboard. Evergreen posts use neutral time phrasing (no relative "last week"). Caption short-form default (9 Nov 2026): 3 big-point story blocks (the editor's picks when given, else top 3 by impact) each with a so-what line, then ONE closing line "Plus a few more topics this week: ..."; full per-story blocks only on request.

## 9. Lessons learned (each one cost a round)

- **Verify before you assert**: trackers, snapshots and memory go stale. Check Strapi or the live site, then fix the snapshot in the same pass. (20 Nov 2026: an old export marked posts as published; an agent read that as "meant to be live" when the editor wanted them as drafts. An old copy's flags are not intent: ask.)
- **Check every host, not just www**: the Worker only covers `www.` and `staging.`. Until 20 Nov 2026 the bare domain went straight to the old Firebase build and showed posts Strapi kept as drafts (now redirected to www); `*.web.app` still serve that build.
- **Splice from fresh bytes**: editing against stale anchors breaks files, especially after a bold or weave pass touched the same regions.
- **Keyword weaves inflate word counts**: re-check paragraph and section limits after every content pass.
- **Rendered HTML is the truth for links**: spot-check anchors after any link-touching change (the old `">"` resolver bug).
- **Media hygiene**: never reuse an image filename (recycled names serve stale bytes); every new render gets a fresh filename.
- **Visuals: check before you claim**. One QA pass at 760px minimum; regenerate every affected render when a shared style rule changes (an unrendered fix is not a fix).
- **Mid-sitting agendas get revised** (9 Nov 2026): check the latest National Assembly agenda before shipping any session date, and re-check on the Monday delta.
- **Fact anchor (6 Nov 2026)**: the Glance "2026 CX Trends" survey covered 600 US consumers (360magazine's "6,000" is their typo). Keep "600".
- **Delegation fallback**: if a subagent is blocked, the research is done directly, never faked.
- **Timed promises need a wake mechanism** (cron or background notify); never promise a self-check nothing will trigger. Relay scheduled-run reports into chat the moment a run completes.
- **Cost (18 Nov 2026 audit)**: one blog cost far more than it should because sessions improvised scripts, scraped search pages into chat, ran several review subagents and re-checked images one by one. Use the skill's scripts and keep raw material in files.

## 10. Standing content laws (absolute)

- Series labels ([SGVN N], [Legal N], [AI P]...) are tracking names for notes and chat, never in titles, body text, captions or artwork.
- Link anchors never start with "our".
- CTA wording: "in Vietnam", never "in Saigon and Vietnam".
- Captions delivered in chat only, never to the clipboard.
- No em dashes anywhere. British English. No exclamation marks.
- Never publish or schedule unless the editor names the posts; never change a slug. Never include credential values in any output, summary or note.
