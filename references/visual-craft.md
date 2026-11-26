# Visual craft: how to make an in-article visual that earns its place

Read at Stage 4, before writing the first visual. The house *language* (fonts, colours, eyebrow labels, numbered steps,
tinted callouts, navy band) is fixed in `templates/viz-house.css`, and approved examples are in `references/gallery/`.
This file is about the *thinking*: how to make each visual carry the post's message without lazy, generic or "AI
slop" layouts. It adapts the impeccable design skill (pbakaus/impeccable, Apache-2.0: `shape`, `critique`, `craft
floor`, `polish`, `distill`) to a 613px static infographic. When the `impeccable` skill is installed you may load its
`critique` and `polish` references for a deeper pass. **The house language wins over impeccable's defaults**: it bans
eyebrow labels and section numbers, but the house uses both on purpose (eyebrows name sections; numbers appear only where
the order matters).

## 1. Shape before you build (one short block per visual, in `checks/<slug>.md`)

Write these five lines first. If you cannot fill one, you do not yet know what to draw.

```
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
(`references/gallery/visuals-sheet.jpg`) and score each visual. Write the scores in `checks/<slug>.md`:

| Check | 0-2 |
|---|---|
| **Message**: a newcomer states the message after 5 seconds | |
| **Hierarchy**: the hero element wins the squint test | |
| **Substance**: every box holds a figure, rule, example or verdict; no filler | |
| **Specificity**: could only belong to this post (not a template another topic could reuse unchanged) | |
| **Craft**: one grid, aligned edges, house spacing, nothing below 9.5px, contrast passes | |
| **Truth**: figures match the post and never overstate a rule | |
| **Family**: sits beside the gallery examples as a sibling (logo, header, type, colour, band) | |

Ship at 12/14 or more with no 0. Below that, fix everything in one batch, re-render, look once more, and stop.
When a visual is approved, add it to the gallery: `node <skill>/scripts/gallery-add.mjs visual <out.webp> <name> <src.html>`,
then `gallery-add.mjs sheets`, and add a line to `references/gallery/README.md`.
