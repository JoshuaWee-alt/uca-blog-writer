# Captions (Stage 8): one per post, LinkedIn and Facebook share it

Rebuilt 25 Nov 2026 from editor feedback ("a bit too short, Odoo and LinkedIn have no VN emoji, hashtags too
short, the email line usually has an emoji") and the live UCA LinkedIn feed
(https://www.linkedin.com/company/united-consulting-asia/posts/). **The published
feed is the source of truth**: when in doubt, read the latest 3-5 posts there (read only: never like, comment, post
or edit) and match them. Odoo (unitedconsulting.odoo.com, Social app) holds the scheduled drafts; read them only,
never edit. One caption per post, used as-is on LinkedIn and Facebook (posted through Odoo).

## Delivery
- Write all captions for the batch to `<batch>/captions.md`, one block each: `## <id> <title>`, then
  `cover: <exported PNG path>` (from `export.mjs`), a blank line, and the caption exactly as posted. Show them in
  chat as copy-friendly text blocks, never to the clipboard. **4 or more posts: offer a Word doc**
  (`scripts/captions-docx.py <captions.md> <out.docx>`: one post per page with its cover).
- Check them: `node <skill>/scripts/ai-isms.mjs <batch>/captions.md`. Fix every flag except `hashtag-stuff`
  (the house tag set is long by design: report it, never cut the tags).
- Every fact, number and date comes from the post as written. No new claims, no stats the post does not carry.
- **Blank line between every block**, bullets included: Facebook collapses single newlines. Exception, as in the
  live Odoo posts: a story heading and its 1-2 sentences are ONE block (single newline between them).

## Hard rules (all captions)
- **Never the 🇻🇳 flag** (or any flag emoji): Odoo and LinkedIn do not render it. 📰 opens news and article promos.
- **The email line always carries an emoji**: `📧 info@unitedconsulting.asia` (news and article promos, after the
  📌 pitch line) or `📩 info@unitedconsulting.asia` (meme-style and short promos, after a pitch question). Never a bare
  email.
- **Hashtags: 10-12.** The fixed set first, then 3-5 topical tags:
  `#VietnamBusiness #HCMC #FDIVietnam #MarketEntry #TaxCompliance #UnitedConsultingAsia #DoingBusinessInVietnam`
  (non-tax article promos may drop `#TaxCompliance` for a closer topical tag).
- **Length: roughly 150-250 words** before the hashtags. A 3-bullet card is too short.
- Emoji-rich but purposeful: about 8-12, one per block heading or line. Article and news promos always open with 📰;
  only meme-style and short promos vary the opener.
- **One idea per point block**: a heading and 1-2 short sentences about that one point; a second idea gets its own
  block or is cut.
- **The 📌 pitch line and the 📧 line are fixed house text** (copied from the live feed): use them word for word.
  The blog bans on "our team" and "Navigating" apply to post bodies, not to these two lines.
- In captions, after a colon the next word starts with a capital letter (a URL or email has no case). This is the
  caption style; blog prose is the opposite (lowercase after a colon).
- No em or en dashes, no exclamation marks, British English, "United Consulting" in prose (the
  `#UnitedConsultingAsia` tag is the exception), "in Vietnam" never "in Saigon and Vietnam", no series labels,
  no competitor names. Avoid relative time in evergreen captions ("last week").
- Link = the post's own permalink `https://www.unitedconsulting.asia/blog/<slug>/` (LinkedIn shows an lnkd.in
  short link on display; that is not the source). Say in the hand-back if the post is still a draft.

## Article promo shape (evergreen, legal, standalone)
Matches the live feed (e.g. "The Three-Question Test", "The Two Documents That Create a Project in Vietnam"):

    📰 <Post title>

    <2 sentence hook: the stake for the reader, ending 👇>

    <emoji> <Point 1 heading in Title Case>
    <1-2 sentences: the fact, a number, what it means>

    <emoji> <Point 2 heading>
    <1-2 sentences>

    <emoji> <Point 3 heading>
    <1-2 sentences>

    🔗 Full breakdown: https://www.unitedconsulting.asia/blog/<slug>/

    📌 Navigating corporate setup, tax compliance, or operational expansion in Vietnam? Email our team at

    📧 info@unitedconsulting.asia

    #VietnamBusiness #HCMC #FDIVietnam #MarketEntry #DoingBusinessInVietnam #TaxCompliance #UnitedConsultingAsia <3-5 topical>

## Monday News shape
Matches the live 2, 9 and 16 Nov 2026 captions. Full contract in
`references/caption-news.md`; in short:

    📰 Vietnam Business News: Week in Review (DD Mon YYYY)

    <2 sentence hook on the week's biggest stake for business owners. "Here is what to take from the week.">

    <topic emoji> <Story 1 H2 or a tighter Title Case version>
    <1-2 sentences: what changed, the key number, what to do>

    <topic emoji> <Story 2>
    <1-2 sentences>

    <topic emoji> <Story 3>
    <1-2 sentences>

    🗓️ Plus a few more topics this week: <the remaining stories in one sentence>

    🔗 Full breakdown: https://www.unitedconsulting.asia/blog/<slug>/

    📌 Navigating corporate setup, tax compliance, or operational expansion in Vietnam? Email our team at

    📧 info@unitedconsulting.asia

    #VietnamBusiness #HCMC #FDIVietnam #MarketEntry #TaxCompliance #UnitedConsultingAsia #DoingBusinessInVietnam <3-5 topical>

Story blocks use a topic emoji each, never the coloured circles (25 Nov 2026): 💼 📅 🚢 📉 💱 ⚡ ✈️ 🏗️ 🤖. The editor's picks lead when given, else the top 3 by impact on SMEs.

## Meme-style and short promos
Owned by the meme workflow (not part of this skill); they close with a pitch question and `📩 info@unitedconsulting.asia`.
