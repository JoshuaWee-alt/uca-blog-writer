# Visual craft: how to make an in-article visual that earns its place

Read at Stage 4, before writing the first visual. The house *language* (fonts, colours, eyebrow labels, numbered steps,
tinted callouts, navy band) is fixed in `templates/viz-house.css`, and approved examples are in `references/gallery/`.
This file is about the *thinking*: how to make each visual carry the post's message without lazy, generic or "AI
slop" layouts. It adapts the impeccable design skill (pbakaus/impeccable, Apache-2.0: `shape`, `critique`, `craft
floor`, `polish`, `distill`) to a 613px static infographic. When the `impeccable` skill is installed you may load its
`critique` and `polish` references for a deeper pass. **The house language wins over impeccable's defaults**: it bans
eyebrow labels and section numbers, but the house uses both on purpose (eyebrows name sections; numbers appear only where
the order matters).

## 0. Does this content earn a visual? (decide BEFORE shaping; added 1 Dec 2026)

Learned on post 6635 (Vietnam AI law): the first set ("Four Hats" cards, a "Three Tiers" ladder) self-scored 14/14
and was still rejected as simplistic. Both restated the law's own categories as boxes, so the reader still had to
work out where *their* business sat. The replacement (a situation-by-duty matrix and a dated deadline board) was
approved. A visual earns its place only by doing a job prose does badly. Go through the post's candidate messages
(the research visual plan) and keep one only if it passes **at least one job test** with a concrete answer:

| Job | Test (answer it in one line, with the reader's words) | Typical shape |
|---|---|---|
| **Find yourself** | Can a reader point at one row, column or branch and say "that's me", then read off what to do? | situation x duty matrix, decision path, "if you... then..." rows |
| **See the order or time** | Are there 4+ dated or ordered steps whose spacing or sequence matters? | timeline with dates as heroes, numbered path |
| **Compare side by side** | Are there 2-4 options a reader is choosing between, on 3+ shared criteria? | aligned columns, one row per criterion, "pick this if" |
| **Feel the size** | Do the numbers differ enough that length or area tells the story faster than digits? | proportional bars, stacked breakdown, worked total |
| **Follow a calculation** | Is there arithmetic the reader would redo with their own figures? | worked example, inputs to result |

**Fails all five = no visual for that message.** "It summarises the section" or "it lists the categories" is not a
job. Taxonomies (the four roles, the three tiers, the six types) are the trap: turn them into a *find yourself*
visual by crossing them with the reader's real situations (rows = what a business actually does, columns = what
the law asks), or leave them in prose. The house rule "at least 1 visual per post" still stands for guides: if no
message passes, the visual is the strongest *find yourself* view of the post's core decision. News: none by default.

**Write the job into the shape block** (section 1, new first line `Job: <job> | <the one-line test answer>`). A
reviewer who reads that line and then the visual should be able to say yes or no without taste.

**Creative messaging, not decoration.** The title is the message as a claim with a turn in it ("Using AI Means 3
Habits. Building It Means a Filing."; "The Rules Are Already Live. The Deadlines Come Next."), never a topic label
("Risk Tiers", "Four Roles"). The green `<em>` sits on the turn. The navy band says what to do, in the reader's terms.

## 1. Shape before you build (one short block per visual, in `checks/<slug>.md`)

Write these five lines first. If you cannot fill one, you do not yet know what to draw.

```
Job: <find yourself | order/time | compare | size | calculation> | <the one-line test answer from section 0>
Visual: viz-<slug>-<what>
Message: <the ONE sentence a reader should leave with, e.g. "Capital is checked against the plan, not the bank balance">
Reader question: <the question in the post it answers, quoted from the H2 or paragraph>
Shape: <comparison | sequence | breakdown | decision | timeline | checklist | worked example> (and why that shape fits)
Hero element: <the single thing the eye lands on first: a figure, a split, a path, a verdict>
Ends on: <the takeaway band / callout text, verbatim from the post>
```

Choose the shape from the content, never from habit:

| The content is... | Shape | House components |
|---|---|---|
| Two or three options with trade-offs | Side-by-side columns, one row per criterion so they line up | `.card` columns, label/value rows, a "pick this if" line per column, navy band verdict |
| Steps in order | Numbered path on the thin rule | `.steps` + `.dot`, one line of what/time/cost under each, a callout for the step people get wrong |
| A total made of parts | Stacked breakdown with real figures | rows or bars with an obvious length logic, the total called out, a worked example card |
| Required vs optional, legal vs practice | Two-tone split | `.tcard` (required) vs `.gcard` (good practice), a one-line caveat |
| Dates or deadlines | Timeline with the dates as the hero | date column in Poppins, what changes, who it affects |
| "Does this apply to me?" | Decision path | 2-3 questions with yes/no branches ending in a verdict card |
| A calculation | Worked example | the inputs, the sum shown line by line, the result in a band |

## 2. Build: the craft floor (check the RENDERED result, not your intention)

- **Hierarchy you can squint at.** Blur your eyes over the contact sheet: the hero element must still stand out, then
  the title, then section labels. If everything weighs the same, it is a template, not a design.
- **Fill with substance, not ornament.** Every box holds a figure, a rule, a worked number or a verdict from the post.
  Empty decoration (icons for the sake of icons, filler stats, a lone sentence in a big card) fails.
- **Spacing.** Tight inside a group, clear between groups, more space above a section label than below it. Use the
  house rhythm: `.c` padding 28px, `.sec` 20px apart, 10px under a section rule. Align every box to one left edge and
  one grid. No floating columns with dead space under the short one: make rows full width or equal-height.
- **Type.** Never below 9.5px labels / 12px body at 613px. If the text does not fit, grow the canvas or split the
  visual; never shrink the type. Title Case titles and box headings. One green `<em>` word in the title at most.
- **Badge chips on their own line.** A tag or badge in a card sits under the heading as `display:block; width:max-content`, never inline after the headline text: at 613px an inline badge crowds or clips the headline end and loses craft points.
- **Contrast.** Body text 4.5:1 on its surface. On tinted cards, secondary text takes a darker tint of that hue, not a
  light grey.
- **One accent system per visual.** Blue for structure, green for "good / required / the answer", navy for the
  takeaway. No orange, amber or red. Vary tints between visuals for contrast, never within one visual for decoration.
- **Truthful figures.** A big number must not state a rule more broadly than the law or source does. Estimates carry
  "~" or "about"; prices are indicative ("Every figure is an estimate, not a quote."). Units in caps (`IDR 10BN`,
  `US$2M`). Bars need a length rationale (proportional to the value) or become equal-weight rows.
- **Wording verbatim from the post.** A visual that says something the post does not say is a fact the checks cannot see.
- **End on the takeaway.** The last element is the navy band or a callout that says what to do or remember.

## 3. Refuse (the slop tells that drew corrections)

- Equal-size cards of icon + heading + text as the whole layout (the "three feature cards" template).
- The hero-metric template: one giant number, small label, three supporting stats, nothing that explains them.
- Decorative numbering (01 / 02 / 03) when the order carries no meaning.
- Gradient text, glassmorphism, neon, glows, drop-shadow halos, emoji or Unicode glyphs as icons.
- Coloured left borders thicker than 1px on cards or callouts (the generic "alert" look).
- Sparse layouts: one box with three bullets on a big page (the v12 complaint: "low-quality, small-logo and plain").
- A "Source:" line (sources live on the claim words in the post). One short explainer or caveat line instead.
- A layout copied from a gallery example when the content has a different shape. Take the language, design the layout.

## 4. Critique once, then polish once (bounded, not a loop)

After the single render, look at ONE contact sheet (`scripts/contact-sheet.mjs`) next to 2-3 gallery examples
(`references/gallery/visuals-sheet.jpg`) **and the rejected sheet** (`references/gallery/rejected-sheet.png`: work
that self-scored high and was still turned down; README "Rejected" says why).

**Answer these three in writing first** (1 Dec 2026: a self-score alone let a 14/14 set through that the editor
rejected; a weak model rates its own work generously, a written answer it must quote is harder to fake):
1. **The 3-reader test.** Name 3 different readers of this post (e.g. "a 5-person agency using AI to draft posts",
   "a start-up selling an AI scoring tool", "a factory using AI in hiring"). For each, quote the exact cell, row or
   date on the visual that tells them what to do. A reader with nothing to point at = the visual explains the topic,
   not the reader's case: redesign (section 0, *find yourself*).
2. **The swap test.** Replace the topic words in the title with another topic's (AI law → labour law). If the
   layout still works unchanged, it is a template: Specificity scores 0.
3. **The rejected-sheet test.** Does it share the look of a rejected example (equal cards each restating one
   category, a ladder of definitions)? Yes = Substance scores at most 1.

Then score each visual. Write the answers and the scores in `checks/<slug>.md`:

| Check | 0-2 |
|---|---|
| **Message**: a newcomer states the message after 5 seconds | |
| **Hierarchy**: the hero element wins the squint test | |
| **Substance**: every box holds a figure, rule, example or verdict; no filler | |
| **Specificity**: could only belong to this post (not a template another topic could reuse unchanged) | |
| **Craft**: one grid, aligned edges, house spacing, nothing below 9.5px, contrast passes | |
| **Truth**: figures match the post and never overstate a rule | |
| **Family**: sits beside the gallery examples as a sibling (logo, header, type, colour, band) | |

Ship at 12/14 or more with no 0 AND all three written tests passed. Below that, fix everything in one batch,
re-render, look once more, and stop. Scores are evidence for the editor, not the verdict: put the 3-reader quotes
in the hand-back so the editor can check them in seconds.

**Optional deeper pass (strong models, or when a visual fails twice):** if the `impeccable` skill is installed
(`~/.agents/skills/impeccable` or the Hermes skills folder), read only its critique and clarify
reference files for this step; the house language still wins. Do not load `taste-skill`: it is
built for landing pages (motion, variance, layout dials) and its rules fight the fixed house look.
When a visual is approved, add it to the gallery: `node <skill>/scripts/gallery-add.mjs visual <out.webp> <name> <src.html>`,
then `gallery-add.mjs sheets`, and add a line to `references/gallery/README.md`.
