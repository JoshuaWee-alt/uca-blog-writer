# Covers: the UCA house system

Ported 18 Nov 2026 from the Hermes `ucablog-cover` skill (newest copy, 17 Nov), WordPress steps removed. Render with `scripts/render-cover.mjs`; the template, logo and checker live in this skill folder.

Generate blog cover images for unitedconsulting.asia in the established house system: 1200x675, fixed element positions, official uCA logo and brand colors, no side frame. The backdrop photo and the category tag text are PER-BLOG inputs and are never fixed by this skill. Verified over the SGVN cover series (posts 4404-4406).

## The two rules that decide most covers

1. **One cover per post, its own backdrop.** Every post gets a cover made for it, with a topical photo not used on any
   other post. Only posts in the SAME named series (AI, Legal, SGVN...) share a backdrop, and then pixel-identical
   positions. A batch of unrelated posts shares the STYLE (scrim, positions, chip, type), never the photo.
2. **Match the gallery, not memory.** Before the draft render, open `references/gallery/covers-sheet.jpg` once (13
   approved covers, annotated in `references/gallery/README.md`) and put your contact sheet beside it. The new cover
   must read as a sibling: same margins (content inside x 215-985, y 70-610), logo plate and chip on one centred row at
   top 112, headline at 292, rule at 466, tagline at 504, one green pivot box, photo visible at about 7/10 behind
   fully legible text. `check_cover.py` proves the geometry; the side-by-side look proves the feel.
3. **The subject must read at thumbnail size** (pilot, 26 Nov 2026: an aerial of rooftops "did not show a bank").
   Look at the cover at 300x169 (the contact sheet cell): a stranger must name what the photo shows and connect it to
   the topic in one second (a bank counter or branch front, a container port, a factory floor, a market). Find
   candidates with `scripts/find-photo.mjs search "<subject words>"` (Wikimedia Commons, free licences only) and
   download with `find-photo.mjs get`, which rejects broken files and prints the photo's brightness.
   **Pivot word** = the word that carries the idea or the tension (COST, WITHOUT, RULEBOOK, DEADLINE), not just the
   topic name.

**Credit.** CC0 and public-domain photos need no credit (prefer them). A CC BY or CC BY-SA photo needs the credit
line `find-photo.mjs` prints: add it to the cover as a small bottom-left line in the `css` of `covers.json`
(`.stage::after { content:'Photo: <author>, <licence>, via Wikimedia Commons'; position:absolute; left:22px;
bottom:12px; font:500 11px 'Barlow',Arial,sans-serif; color:rgba(238,243,250,.62); }`), and record source, licence and
credit in `brief.md`. Unsplash and Pexels photos need no credit.

Monday News covers: the fixed news cover in `references/news.md` (date line only) replaces the news
variant below.

## When to Use

- User asks for a United Consulting blog cover / cover image / blog header graphic.
- A new post in an existing cover series needs a matching cover.
- Don't use for: social video, page mockups, or non-UCA imagery.

## Inputs (collect before building)

1. `SERIES?` - yes/no. If yes (or "part of the same series"), every cover in the set shares one backdrop and pixel-identical positions.
2. Backdrop photo (per blog; if a series is already live, reuse the series backdrop exactly). Find the series backdrop before anything else: search the drafts folders for the series' earlier batches (`<drafts>/*/covers/backdrop*.png`, the batch named in the series Context; the AI series backdrop is `C:\Users\joshw\OneDrive\Desktop\United Consulting\Blogs\Drafts\2026-11-19-ai-series-headings\covers\backdrop.png`; drafts live in BOTH that OneDrive Drafts folder and `C:\Users\joshw\UCA Blogs\Drafts`). Post 6635 (30 Nov 2026) shipped a lookalike rebuild while the real file sat in an older batch. Only if it is truly missing from disk (generated treatments leave no photo to search for), rebuild the treatment to its description below and the approved gallery covers, and flag the rebuild as an open question at the review so the original can be swapped in; never substitute a photo for a series cover.
3. Category tag text (e.g. BUSINESS INSIGHTS, NEWS UPDATES) - varies per blog family. Known values: News = `NEWS UPDATES` (blue chip), AI series = `ARTIFICIAL INTELLIGENCE`. For any other family, read its chip off the approved covers in `references/gallery/covers/`, never from memory.
4. Headline - uppercase, max 2 lines, widest line must stay under 750px at 62px Oswald.
5. One pivot word/phrase per headline for the green highlight box.
6. Tagline - one line, max ~760px at 34px Barlow.

If the blog is retitled, the cover headline and tagline follow the new title (retitles: update the cover, `<id>.meta.json` and every sibling anchor that names the old title).

## Design System (locked)

### Canvas and export
- Canvas 1200x675. Render at deviceScaleFactor 2 (2400x1350), downscale to 1200x675.
- Site upload: JPEG quality 90 (since 8 Dec 2026: LinkedIn/Odoo link cards show no picture for WebP covers). In-article visuals stay WebP. Handoff/archive: PNG at 1200x675.
- Full-bleed photo to every edge. Zero white/near-white pixels in any 20px edge band.

### Crop-safe zone (measured off the live theme)
- Post header box 760x350 (2.171:1, object-fit cover) trims ~9% top and bottom.
- Blog card 351x220 (1.595:1) trims ~5% each side. Related card 319x220 (1.45:1) trims ~9% each side.
- Keep ALL content inside x 215-985, y 70-610 (the measured clear channel between the frame's innermost rings is x 209-991). Nothing may enter the frame bands.
- Series identity compares element TOPS (headline_top, tagline_top), not full extents: descenders vary by text content.

### Fixed positions (identical for every cover in a series)
| Element | Value |
|---|---|
| Header row | top 112, full-width flex row, centered, gap 18 |
| Logo plate | white, radius 12, padding 16px 26px, logo img height 66px (plate y112-209) |
| Category tag | #2f7f42, radius 12, padding 23px 42px, Barlow 700 21px, letter-spacing 2.5px, uppercase, white |
| Headline | top 292, Oswald 600 62px, line-height 1.12, letter-spacing .5px, uppercase, white, centered, nowrap, max 2 lines, text-shadow 0 6px 34px rgba(3,14,36,.65) |
| Highlight box | inline-block, #2f7f42, padding 1px 12px 4px, radius 6, line-height 1, vertical-align:baseline, box-shadow 0 8px 26px rgba(4,26,12,.5) |
| Rule | top 466, 82x6, #2f7f42, centered (left 559), glow shadow |
| Tagline | top 504, Barlow 500 34px, NON-ITALIC, #eef3fa, letter-spacing .3px, centered, nowrap |

Highlight box thickness is ~66px at 62px font (~1.06em). Same thickness everywhere; that ratio is the series look.

### Typography
- Oswald 600 (headlines, condensed caps) + Barlow 500/700 (tagline, category tag). Google Fonts link with `Barlow:wght@500;600;700` and `Oswald:wght@500;600`.
- No italics on the tagline (readability). Emphasis = green box in the same font and size, never a second typeface.

### Colors and logo (NEVER alter)
- Green #2f7f42, Blue #004bac, Gray #98999a.
- Official logo file: transparent PNG, colored uCA letters + BLACK wordmark. Copy in this skill: `assets/uca-logo-horizontal.png` (render-cover.mjs asserts it exists and that every image loaded). Because of the black wordmark it must always sit on the white rounded plate on dark backdrops. Never recolor, never redraw the logo.

### Frame — REMOVED from the house system (user rejection: "remove the side half circles. not digging the look of that")
- Covers carry NO decorative side arc rings. Older covers (SGVN era) drew mirrored arc stacks at the left/right edges; do not reproduce them — strip the template's `svg.frame` element on instantiation and assert no `circle` remains in the generated file.
- The content safe zone (x 215-985) stays as measured; it is now just a crop-safe margin, not a ring corridor.

### Backdrop and scrim (per blog, matched within a series)
- Choose topical photography. Check corners for burned-in photographer credits/watermarks before use and record attribution (Wikimedia Commons: verify license via the API).
- **Abstract/tech concept variant (user-sanctioned 4 Nov 2026):** when the user asks for a non-photo or "coder / computer / code" backdrop, build a flat graphic treatment INSTEAD of photography: deep navy or charcoal ground with subtle depth, restrained monospace code fragments at low opacity along the left/right edges, ONE clean flat computer/terminal icon accent, text zone kept clean and high-contrast. Hard bans for such themes: NO people/characters, NO Anonymous/Guy-Fawkes/mask/hacker-movie imagery. Restraint is explicit ("don't go overboard") - decorative code stays muted and the professional corporate outlook stays. Texture density: the code fragments must read as code on a close look while staying behind the text (rendered text around alpha 90-115 over the gradient); a near-invisible texture fails the family match as surely as a loud one. The fixed element POSITIONS, logo plate, category chip, headline/pivot/tagline system are unchanged - only the backdrop treatment swaps. Concept approval gate: when introducing a NEW cover treatment to a series, render ONE exemplar first (e.g. the pillar) and WAIT for user approval before rolling it out to the rest of the series ("upon my approval then we'll roll it out to all").
- Scrim (house standard; both the darker and lighter extremes were user-rejected): navy radial `radial-gradient(78% 106% at 50% 52%, rgba(3,13,32,.78) 0%, rgba(4,16,38,.70) 46%, rgba(5,20,46,.50) 78%, rgba(4,17,40,.58) 100%)` plus bottom `rgba(2,11,28,.50)` and top `rgba(2,11,28,.42)` fades, photo `filter:saturate(1.18) contrast(1.04) brightness(1.02)`. A ~.89-centre scrim stacked on `brightness(.88)` buries the photo ("cannot see the background image"); over-lightening draws "a bit too bright". Tune per photo around these values until white text passes contrast and the photo still lives at the edges. The photo must READ clearly: covers where the backdrop is barely visible draw direct user complaints ("cannot see the background image"). Target a blind vision check (contact sheet) visibility rating of about 7/10 with every text element still legible; reach it with scrim alphas + per-photo `brightness(...)` + headline/tagline text-shadow. Screen backdrop candidates by mean luminance (PIL `ImageStat` on `L`) before rendering and prefer clear daylight/subject shots over foggy, dusk or moody ones.
- In a series, cover-to-cover consistency is PERCEPTUAL, not just pixel: covers with shorter headlines expose more scrim field and read hazy if the field is light. Match by measuring luminance of a text-free band (e.g. y240-300) and the % of pixels above luminance 60; land the series within a few points of each other (SGVN series: field lum 15-19).

## Series Mode

When told it is a series (or a cover joins an existing series): reuse the exact fixed positions above, the same scrim values, the same highlight-box geometry, and the same export pipeline. The backdrop is shared across the set UNLESS the user asks for variety (a different photo per era or per cover is a valid, user-directive direction — ask at the batch start when unsure). With a shared backdrop, diff the covers' text-free regions before shipping: only text areas may differ. With varied backdrops that diff is meaningless — skip it, but the position/geometry checks still bind (check_cover.py series identity). A content BATCH (several topic blogs shipped together, not a named series) standardizes cover STYLE, not backdrops: identical scrim/dimming values and identical ornament treatment across the set (currently: no rings), background photos topic-matched per blog. Run `check_cover.py` with EVERY cover of the batch in ONE invocation — series identity must read IDENTICAL across the whole set, not just in pairs. Scrim lightness may also be tuned per batch on request (e.g. ~15% lighter so the photo reads more visible) by scaling the photo-overlay alphas — see Pitfall 11.

### News series variant (Week in Review, since 12 Oct 2026)
The weekly news round-up family deliberately breaks two defaults for "more flare" (user direction): the **category tag is BLUE `#004bac`** (text `NEWS UPDATES`) instead of green, and the **backdrop is a bright daylight photo** (HCMC skyline, Wikimedia CC0, credited in the post) with a **much lighter scrim** than the SGVN series. Working values that passed review: photo `filter:saturate(1.25) contrast(1.02) brightness(1.18)`, scrim `radial-gradient(80% 100% at 50% 46%, rgba(6,18,38,.58) 0%, rgba(8,22,42,.44) 55%, rgba(10,26,48,.12) 88%, rgba(10,26,48,0) 100%)` plus light top/bottom fades; field luminance landed ~120 (SGVN series sits at 15-19). Keep the green highlight box, rule, positions, logo plate, and export pipeline unchanged. Perceptual lesson: a navy scrim reads "dark and moody" even at high pixel luminance, so judge "bright" by colour life (saturation, low blue-grey cast) via a vision check (contact sheet), and re-render until the reviewer says the photo lives.

## Procedure

1. Collect the Inputs list for every cover in the batch. Completion: every input present or explicitly marked per-blog.
2. Acquire each backdrop; check watermark and licence; record attribution beside the photo. Completion: clean photo, attribution recorded.
3. Write `covers.json` in the batch folder (format in the header of `scripts/render-cover.mjs`): `headline` uses `|` for the line break and `*pivot*` for the green box; extra CSS (news variant, per-photo filter or scrim) goes in `css`.
4. DRAFT stage: `node <skill>/scripts/render-cover.mjs covers.json covers --draft`, then look at `covers/contact-sheet.png` ONCE yourself; the wording was approved in the plan (1 Dec 2026: one stop only), so fix any FAIL and go on.
5. FINAL stage (after approval): run it again without `--draft`. It renders 2x masters, exports 1200x675 PNG + JPEG q90, asserts fonts and images loaded, and runs `check_cover.py` over ALL covers in one call. Completion: ALL CHECKS PASS.
6. Crop check when a new treatment is introduced: simulate post `crop=2400:1105:0:122`, card `crop=2153:1350:123:0`, related `crop=1958:1350:221:0` with ffmpeg on the @2x master and confirm everything stays visible and the headline reads at 300x169.
7. Name the JPEG `Blog-Post-<slug>-cover-image.jpg` and set it as `cover.source` (with `alt`) in `<id>.meta.json`; `SP push` uploads it. A replacement cover gets a NEW file name (uploads are matched by name).

## Pitfalls

NEWS-VARIANT lessons (verified against the 12Oct/19Oct/26Oct_Image.png news canons, 2 Nov 2026 run):
- News covers have NO frame arcs. Omit the SVG ring frame: the canon covers contain none (pixel ring-scan + vision), and the r418 white ring lands on the canvas edges and fails check_cover's edge-band rule on a 2x render.
- Canon typefaces: Oswald 600 headline, but Arial (not Barlow) for the badge text and date/tagline — Barlow fell back at render time in the canon runs (confirmed by glyph column-run signatures). Use `font-family:Arial` for .tag/.tagline to match canon pixel geometry.
- News scrim is a horizontal gradient, not flat: under `filter:brightness(1.18) saturate(1.25)` the canon field measures α≈0.555 centre → ≈0.35 left/right edges (rgba(3,13,32,α)). Flat 0.52 gives ~15.5 full-canvas RMSE vs canon; fitted horizontal linear-gradient gives ~5.2. Measure field luminance vs the canon for any new treatment.
- Export the master from a 2x render (deviceScaleFactor 2) downsampled LANCZOS to 1200×675 — matches canon AA; a direct 1x export shifts glyph row coverage 1–2px.
- Pixel geometry beats font-metric guesswork: measure ink bboxes of canon and test renders with the same threshold predicate and tune until deltas are ≤1px.

1. Inline highlight backgrounds paint OUTSIDE their line box and spill into neighboring lines. The box must be `display:inline-block; line-height:1; vertical-align:baseline`. Verify by pixels: boxed caps rows must equal the neighboring letters' caps rows (not just look aligned).
2. `vertical-align` offsets shift the boxed text off the baseline. An offset like -0.18em measurably drops the boxed caps 11px below the neighbors. Use baseline and pixel-verify.
3. Measuring text widths with getBoundingClientRect before webfonts load returns inflated fallback-font widths and produces false "too wide" decisions. Measure after `document.fonts.ready`, or measure pixels from the render.
4. Vision grading is noisy on subtle lightness differences (it flip-flops cover to cover on identical pixels) and misreads rendered TEXT (invents typos that are not there). Trust pixel measurements for consistency; use vision for composition and legibility only. A vision-claimed typo must be confirmed with a zoomed/region re-read of the exact area before any edit — both dismissing and "fixing" an unverified claim are wrong.
5. The official logo's wordmark is black and invisible on dark backdrops - the white plate is mandatory, and a bare transparent logo will "lose" the wordmark.
6. Never tweak the brand hexes for contrast. Fix contrast with scrim/plate, not recoloring.
7. Stock/Commons photos often carry a burned-in credit in a bottom corner. Crop it out and still attribute the source.
8. On Windows, ffmpeg/ffprobe are native binaries: pass `C:/...` forward-slash paths, not MSYS `/c/...`.
9. The Oswald webfont can silently fail to load in headless renders and fall back to Impact — the headline then ships ~60% thicker (mean white-run ~17px vs the canon ~10.5-11.5px at 1200-scale) and looks wrong next to earlier covers. ALWAYS measure headline stroke runs after every render (white-pixel run lengths in the headline band; pass = 9-12.5px mean) and re-render on failure before shipping.
10. A headline must fit BOTH lines under 750px at 62px Oswald — a fallback font can hide an overflow by rendering narrower. check_cover.py text_extent must stay within x215-985; re-break or drop a leading article rather than shrinking the font.
11. When lightening or darkening the scrim, scale ONLY the photo-overlay alphas (the navy scrim stops and top/bottom fades) — never frame strokes, glows, text-shadows or the highlight-box shadow (scope rule). Parse CSS alphas with `float()` on a `[\d.]+` capture: a pattern like `\.?([\d]+)` drops the decimal and turns .89 into 89 (clamped to opaque = far DARKER than intended), and assert 0 < alpha <= 1 before scaling.
12. "Change up the design" / "some flare" from the user means TREATMENT-level freedom (backdrop photo, scrim feel, highlight words) — the fixed element POSITIONS stay canonical (user correction 26 Oct 2026 on a redesigned cover: "keep the positioning of the different items consistent, this is too out of position from the rest"). A left-aligned or corner-split layout fails the brief even when it looks good; check_cover.py ALL CHECKS PASS is the gate. Chip alignment (user correction on the same cover: "the alignment for the BUSINESS INSIGHTS is off, did you even refer to the others?"): the category chip is VERTICALLY CENTRED on the logo plate (measured on published covers: plate h~97 at y112-209, chip h~69 inset +14 top / -14 bottom, gap 20 between plate and chip). Use `align-items:center` in the header row — `flex-start` leaves the chip hugging the plate top and fails.
13. Template CSS overrides applied by string-replace silently NO-OP when the pattern does not match the template's actual rules (selectors are spaced — `.photo {`, `.scrim {` — and the scrim is a radial gradient stack, not a simple linear). The render then keeps the default heavy scrim (`.89` radial + `brightness(.88)`) and ships the photo buried. Grep the template's real rules before writing overrides, and assert every intended override is present in the GENERATED output before rendering.
14. Scratch directories accumulate superseded cover iterations; rebuilding an "existing" cover from a scratch HTML can resurrect a REJECTED design while the live asset is a newer one ("why did we go back to the previous iteration"). Before regenerating a live cover, establish which source produced the live asset (or rebuild from the live asset's actual layout read via a vision check (contact sheet)), and ALWAYS vision-compare the new render against the currently-live image before swapping — position checks cannot see a content regression.
15. After any template or generated-HTML surgery (row splices, partial replaces), assert the FINAL file carries no unresolved `__PLACEHOLDER__` tokens and every referenced local asset path exists (`os.path.exists`) BEFORE rendering; post-render assert every `img.naturalWidth > 0`. Splices reintroduce spec-time placeholders, and a 404'd image inside a flex row silently re-flows siblings (a missing logo shifted the category chip ~32px and failed series identity).
16. A cover-style complaint ("not in theme", "very AI-like, very unprofessional", "i don't like this background") is a HOUSE-SYSTEM violation signal, not a taste tweak: pull the published series' actual assets (`references/gallery/covers/` here, or the post's cover in Strapi) and study the real style before redesigning ("again..don't guess"), then rebuild to that measured system. Designing a replacement from vibes repeats the rejection.

## Verification

- `scripts/check_cover.py` PASS: no white edge pixels, positions identical across series renders, highlight caps aligned (<=1.5px), highlight thickness uniform, text extents inside x215-985.
- Simulated post/card/related crops show every element with breathing room; headline readable at 300x169.
- Series only: text-free-region diff between covers is confined to text areas; field luminance within a few points.
- After `SP push`: the Strapi Preview of the post shows the new cover in the post header and on the blog card.
