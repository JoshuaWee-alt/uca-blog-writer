# Monday News: "Vietnam Business News: Week in Review" (the news branch)

Folded into `uca-blog-strapi` on 1 Dec 2026 (it was the separate skill `uca-news-blog-strapi` from 25 Nov 2026;
Joshua: "integrate the news branch"). Read this file for any news edition; **it wins over SKILL.md wherever it
says something different for news**. From SKILL.md use: section 2 (ground rules), Stage 6 (into Strapi), section 5
(draft files) and the scripts table. Skip SKILL.md's research, visuals, cover stages and `shape.mjs` (news has its
own shape: the previous edition).

**The one stop (news):** do the sweep and the story order, then show the plan in one message (H2 list in order with
one line on why, the dropped items, any visual recommendation, open flags). On "go", write, cover, push, audit and
hand back in one run without stopping again (Joshua, 1 Dec 2026: plan, then write in one go).

`<skill>` = `C:\Users\joshw\.agents\skills\uca-blog-strapi`. `SP` = `npx tsx C:/Users/joshw/uca-strapi/tools/strapi-post.mts`,
run from `C:\Users\joshw\united-consulting-website`.

## 0. What done looks like (news)

1. **The story order reads right to an SME owner** (section 3): read the H2 list alone; the first three must be the
   ones a foreign-owned SME in Vietnam would act on this month.
2. **Every fact has a working link to a credible outlet or official source, with its date**, checked in this session.
   Allegations are framed as allegations with the subject's response.
3. **Neutral news voice** (section 4). No sales lines in the body; one closing CTA.
4. **Easy to read, lightly bolded, linked where readers want more** (section 4): reading grade 6-9, plain
   openings, 1-2 bolds per section, instruments linked on their names, official sources for the lists readers act on.
5. **No visual unless Joshua approves one** (section 5); a recommendation is flagged after the draft.
6. **Cover** = the canon news cover with only the date line changed, `check_cover` ALL CHECKS PASS.
7. **Strapi holds the draft** (`SP push`, `SP audit`), preview link handed over, cover exported to
   `United Consulting\UCA Monday News\<D><Mon>_Image.png`, caption delivered in chat (section 7).
8. **Written down**: batch `brief.md` Progress, the Monday News Context tracker and Log in the vault
   (`C:\Obsidian\Joshua\20 UCA\Blogs\Monday News\zz_agent\`).

## 1. The edition

- Title fixed: `Vietnam Business News: Week in Review (DD Mon YYYY)`, the Monday it is dated. Slug
  `vietnam-business-news-week-in-review-<d>-<mon>-<yyyy>`. `postType: monday_news`, author 11, category 1,
  `focusKeyword: "vietnam business news"`. `postDate` = that Monday 09:00 +07:00 unless Joshua says otherwise.
- News window: Monday to Sunday of the week before the edition date. The cover tagline reads
  `Week of D–D Month YYYY` for that window.
- **Late edition** (25 Nov 2026, a one-off then): keep the title and cover as the normal edition; add anything big
  from the extra days and extend the line "This edition covers developments through DD Month YYYY, plus earlier
  decisions." Ask whether `postDate` stays on the edition Monday.
- Batch folder `C:\Users\joshw\OneDrive\Desktop\United Consulting\Blogs\Drafts\<YYYY-MM-DD>-monday-news-<dmon>\`
  with `brief.md`, `research\`, `_prev\`, `_src\`, `<slug>\<id>.html + .meta.json`, `checks\`, `covers\`,
  `captions.md`. Id: `SP next-id`.
- Read the previous edition first: `SP list week-in-review`, then `SP pull "<batch>\_prev" <id>` and
  `node <skill>\scripts\to-text.mjs <batch>\_prev\<id>.html`. Carry its open threads (a story that continues gets
  "as covered in the **<date> edition**" with the link). If its live copy has an error, flag it to Joshua; never
  edit a live post unasked.

## 2. News sweep

**Inline by default** (Joshua, 27 Nov 2026, lean runs: "slower and cheaper wins"; done this way for the 30 Nov
edition). Cheapest route that worked: curl the listing pages (vietnamnews.vn/economy and /politics-laws,
theinvestor.vn, en.vneconomy.vn, en.vietnamplus.vn/business) and grep headline + link pairs, then a few targeted
WebSearch calls for the fixed items (fuel, US closes, dong rate, carried threads, decrees taking effect soon). Fetch
articles as text with `C:/Users/joshw/uca-strapi/tools/news-fetch.sh <outdir> <name> <url> [...]` (browser UA,
prints HTTP code and word count, keeps only `.txt`). A quiet law week: lead with instruments that take effect in the
coming weeks even if issued earlier, when no past edition covered them (grep `_prev`). The three scout-lane agents in
`references/scout-lanes.md` run only when Joshua asks for them. Then:
- **Verify yourself** before writing: curl every URL (browser UA) for a 200, and grep the article text for each
  figure you use (`curl --compressed` + strip tags; `research.mjs fetch` often returns listing pages on
  vietnamnews.vn and VnExpress). A figure you could not see in the source is dropped or attributed as "reports".
- Sources: Vietnam News, VnExpress International, VnEconomy, VietnamPlus, The Investor, baochinhphu.vn, Tuoi Tre,
  Reuters, Bloomberg, CNBC, AP, The Straits Times, Nikkei. **Banned:** vietnam.vn (aggregator), consulting, law-firm
  and recruiter blogs (competitors, `<skill>\lib\competitors.json`). Reuters and sec.gov are bot-walled to scripts:
  use another outlet for the same fact.
- Always cover: National Assembly and government instruments with effective dates, tax, labour, trade and customs,
  currency and rates, the fuel price adjustment, the week's market closes (US and VN-Index), and any carried thread.
- **Outside-in check** (Joshua, 7 Dec 2026, after the 7 Dec edition missed the US chip licence rule on Vietnam's
  neighbours): one or two WebSearch calls for US, China and ASEAN policy that lands on Vietnamese business this week
  (tariffs, export controls, sanctions, a neighbour's new rule). Say plainly whether Vietnam is covered or not.
- **Follow every big story from the last two editions** (grep `_prev` for the H2s): what changed since we last covered
  it (hearings, reversals, new rules that followed). A big name in the markets line (e.g. Nvidia) gets the why, not
  only the share move, plus a short "story so far" list when it has run for weeks. Never just repeat price moves:
  say what drives them (e.g. fuel: the Thursday state ceiling and the stabilisation fund, tax changes).
- Distil into `research\news-<dmon>.md`: picks with facts and links, dropped items with the reason, flags for Joshua.

## 3. Story order (SME-first)

Joshua, 25 Nov 2026: the order must appeal to SME and business owners "in terms of priorities"; laws first is right.
Rank by **how directly the story changes what a foreign-owned SME in Vietnam pays, files or does in the next months**:
1. New laws, decrees and rules with dates: tax, labour and payroll, licensing, investment, land.
2. Trade and customs rules that hit exporters and importers (origin checks, tariffs, deals).
3. Costs: currency, interest rates, fuel and power prices.
4. Operations and infrastructure: airports, ports, roads, industrial land.
5. Markets and macro data (stock indexes, FDI totals).
6. Global company stories (Nvidia and similar) last, unless there is a direct Vietnam link.
Then **frame each H2 around the business effect**, not the headline event: "Dollar Firms Against the Dong as Global
Stocks Slide", not "US Stocks Have Their Worst Week"; "Fuel Prices Fall Again as Rail and Port Projects Move
Ahead", not "High-Speed Rail Contract Awarded". Merge thin related items into one section. Evaluate the H2 list alone
before writing the body, and say in the hand-back why the order is what it is.

## 4. Writing: structure, tone, bolding, links

**Structure** (style JSON `post_types.monday_news`, unchanged): lead paragraph (lead story with numbers, and the
phrase "Vietnam business news" in it) · "Also this week:" paragraph + the covers-through line · intro line + bolded
headline list (plain text, no links) · TL;DR box · one line linking one or two guides · 7-8 story H2s, each 2-3 short
paragraphs plus a sentence-case H3 implication question answered at once · Key Takeaways (bold label + one action) ·
Conclusion (actions + dated events to watch + one internal link) · fully bold closing CTA with the mailto. No FAQ.
About 1,500-2,100 words; content first.

**Tone: neutral news voice** (Joshua, 25 Nov 2026: "not too promotional, keep news slightly more neutral").
- In the body, no "we can", "our team", "contact us", "we help", no service pitch sentences. The H3 answers give
  plain practical steps in the second person ("Check your timing.").
- Internal guides are cited as reading, not sales: "The guide to **employee benefits in Vietnam** separates what the
  law requires from what the market expects."
- **Service pages: at most one or two, embedded neutrally** in a factual sentence ("Payroll teams, in-house or
  **outsourced**, need the new dates before the first 2027 payslip run."). The SKILL.md rule "link every service page
  touched" does not apply to news.
- The closing CTA is the only promotional line, tailored to the week's themes.

**Readability: a newcomer gets it on first read** (Joshua, 30 Nov 2026: the 30 Nov draft felt "too jargon-y and
quite heavy to read"; the main SKILL.md's bar applies to news too).
- Reading grade 6-9 on the qa line (`FK grade`); the 30 Nov edition went from 10.1 to 7.2 without losing a story.
- Each story section opens with its plain point in one short sentence ("Some foreign founders will no longer need a
  work permit."), then the detail.
- One idea per sentence. Explain a technical term in everyday words the first time it appears, or drop it: "the
  level many large funds require before they lend" for investment grade, "factory-gate price" for Ex-Works, "a
  different four-digit customs code" for a change of HS heading.
- Percentages over index points; a VND figure that matters gets a rough US$ conversion. Cut detail that does not
  change what the reader does (every fuel grade: give diesel and "petrol fell slightly").
- Three or more conditions, groups or tests become a list (bold lead phrase, then one or two plain sentences), not a
  comma chain.
- Give the context a reader acts on: the caps, the paperwork and the deadlines behind a rule ("Exempt does not mean
  no paperwork", the 90-day short-term cap, the comment deadline). When outlets are thin, use the matching live
  United Consulting guide (it cites the instrument) and link it. Never list what no source shows (the 11 WTO
  sectors of Decree 393 were left out because the official PDF is a scan and no outlet lists them).

**Bolding: light and precise** (Joshua, 30 Nov 2026: "dial back on the bolding, just the opening alone feels too
overwhelming"; replaces the 25 Nov "more bolding" rule).
- The opening: at most 1-2 bold phrases across the lead and "Also this week:" paragraphs (the lead's key figure).
- Story sections: about 1-2 bold phrases beyond link anchors: the one rule, number or deadline a skimmer must catch.
  Never a whole sentence, never inside an external link, first occurrence only.
- Bold internal link anchors; never bold external links. The headline list, Key Takeaways labels and the closing CTA
  stay bold.

**Links: where the reader wants more** (Joshua, 30 Nov 2026).
- **Link an instrument on its own name**: `<a>Decree 393/2026/ND-CP</a> takes effect...`, not on the words after it
  ("placing the link on the words after that is a bit off-putting"). Same for laws, resolutions and notices.
- **Every action in an H3 answer that names a list, document or deadline links to it**, at the official source where
  one exists: the USTR Federal Register notice PDF for the exemption list, the decree text on vanban.chinhphu.vn
  for an appendix (say "(in Vietnamese)"). Official pages: find them from the outlet's story or the agency's press
  page; curl them (200, right content type) and check the PDF holds what you cite.
- Before the hand-back, list every paragraph and bullet without a link and decide each one: a link, an internal
  guide, or a reason to leave it (a guide we do not have yet is worth flagging as a future post). Curl every
  external link in the final source for a 200.

**Mechanics**: SKILL.md and style JSON rules hold: Full Form (ABBR) at first use across the whole post, digits for
measures, no em dashes, no exclamation marks, British English, "United Consulting" in prose, allegations hedged,
index names not sectors, statutory deadlines are not outcomes.

**Writing method**: write a bare-tag source in `_src\<id>.src.html` (`<p>`, `<h2>`, `<h3>`, `<ul>`, `<SPACER>`,
`<TLDR>`) and build the house markup with `python <skill>\scripts\build-news.py <batch> <id> <slug>`. Then
`node <skill>\scripts\spacing.mjs <slug>` and `node <skill>\scripts\ai-isms.mjs <slug>`.

## 5. Visuals: none by default

Joshua, 25 Nov 2026: news does not need a visual by default. **After drafting, flag whether one is recommended**
(one line: what it would show and why, e.g. "a timeline of when the new laws start"). Build it only on his yes,
in the house look (`references/visual-craft.md`, `<skill>\templates\viz-house.css`, `<skill>\scripts\render-viz.mjs`;
gallery example `vietnam-new-laws-start-dates-2027`), with
`python <skill>\scripts\build-news.py ... --viz <file.webp> "<alt>" "<anchor text ending a paragraph>"`.

## 6. Cover

`node <skill>\scripts\render-news-cover.mjs "<batch>" <slug> "Week of 16–22 November 2026"`: the canon news cover
(`templates\news-cover.html`, HCMC skyline, blue NEWS UPDATES chip, Oswald headline with the green REVIEW box) with
only the date line changed; 2x render, PIL Lanczos to 1200x675, JPEG q90, `check_cover.py` against
`assets\canon-cover@2x.png` must print ALL CHECKS PASS. Meta: `cover.source` =
`../covers/Blog-Post-<slug>-cover-image.jpg`, alt `Vietnam Business News: Week in Review (DD Mon YYYY) cover image`.
A new photo or design only when Joshua asks (base `references/covers.md`, news variant).

## 7. Checks, Strapi, hand-off

1. `node <skill>\scripts\qa.mjs <batch>`: fix every FAIL except the three that are news format: "keyword not in any
   H2", "1 mailto CTAs (want 2)", "no FAQ". Look at the long-sentence and spelled-number pointers.
2. `checks\<slug>.md`: one line per section quoting what the verdict rests on.
3. From the website repo: `SP push "<batch>" --dry`, `SP push "<batch>"`, `SP audit <id>`, `SP preview <id>`.
   Removing a visual or replacing a cover on a draft deletes the old upload automatically (backup in `_replaced-media`).
4. `node <skill>\scripts\export-covers.mjs "<batch>" --dry`, then without `--dry` → `UCA Monday News\<D><Mon>_Image.png`.
5. Caption: `references/caption-news.md`, written to `<batch>\captions.md`, `ai-isms.mjs` on it (the
   `hashtag-stuff` flag is accepted), shown in chat as one copy-friendly block.
6. When Joshua says publish: `npx tsx C:/Users/joshw/uca-strapi/tools/strapi-publish.mts <id>` (from the website
   repo), then check the live URL. For social: skill `uca-odoo-post` (draft only, 13:30 default, never schedule).
7. Hand back in one message: the order and why, words, checks, preview + admin links, the visual recommendation,
   flags (errors in past editions, dropped unverified items), the caption. Joshua publishes.
8. Vault: Monday News `zz_agent\Context.md` tracker row and `zz_agent\Log.md` line
   (`YYYY-MM-DD | agent | what changed | files`), batch `brief.md` Progress.

## 8. Read-only references (never edit, like, comment or post)

- **LinkedIn feed** (caption source of truth): https://www.linkedin.com/company/united-consulting-asia/posts/ via
  Kimi WebBridge (`C:\Users\joshw\AppData\Local\hermes\skills\kimi-webbridge\SKILL.md`; daemon
  `%USERPROFILE%\.kimi-webbridge\bin\kimi-webbridge.exe start`, then POST request files to
  `http://127.0.0.1:10086/command`; one session name per task; `close_session` at the end).
  `read_page` after clicking "Load more" returns the captions as text.
- **Odoo Social** (scheduled and posted captions): read with the API helper
  `python C:\Users\joshw\uca-odoo\tools\odoo-read.py social.post "[]" message,state,create_date,scheduled_date 12 "create_date desc"`
  (key in `C:\Users\joshw\.claude\supportodoo.env`; read only; every call is logged to the vault
  `20 UCA\Odoo\zz_agent\API Log.md`). **The key expires after about a day: if a call fails, stop and tell Joshua.**
  No retries, no browser fallback, never type credentials. Odoo work notes go in `20 UCA\Odoo\zz_agent\Log.md`.
