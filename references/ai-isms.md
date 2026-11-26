# AI-isms pass (the humanizer step, compact)

Distilled on 20 Nov 2026 from the `avoid-ai-writing` skill (conorbronsdon/avoid-ai-writing, MIT; detector vendored in `vendor/`,
33 KB) so blog sessions do not load it. Its detector does the pattern work:

    node <skill>\scripts\ai-isms.mjs <batchFolder>

That flags word-list hits (delve, robust, seamless, testament to...), filler, transitions (Moreover, Furthermore),
copula avoidance ("serves as"), vague attributions ("Experts believe") and the sentences where hits cluster.
House posts score about 1 ("Minimal AI signals"; model post 5792). Fix every flag at its spot. Load the full
skill only if a post still scores above ~10 after fixes, or the editor asks for a full audit.

## What the detector cannot see (check while reading, in the Stage 3 judgement pass)
- **Synonym cycling**: the same thing called three names in one paragraph to avoid repetition. Pick one name.
- **Rule of three for rhythm**: triplets that exist for cadence, not content (style JSON `core.banned.patterns`).
- **Mirrored contrast pairs** and "not X, it is Y" past two per post.
- **Hedge stacking**: "could potentially", "may eventually". One hedge, where the source hedges.
- **False agency**: "the data tells us", "the law wants". Say who does what.
- **Uniform shape**: every paragraph the same length, every section the same list-then-paragraph pattern.
- **Generic closers**: "the future looks bright", "now more than ever". The Conclusion gives a next step instead.
- **Inflated significance**: routine changes called landmark, pivotal, transformative.

## Never inject while rewriting (each is a failure even if the score is clean)
- Experience or a speaker the source does not support ("in my experience", invented client stories). The house
  "we see" lines are allowed only as honest general patterns (style JSON `core.engagement.experience_signals`).
- Specifics not in the research file: no new numbers, names, dates or tools to make a sentence read better. Flag
  the gap instead.
- Manufactured stakes, forced contrarianism, performed candor ("let's be honest", "here's the thing").
- Staccato fragments chopped from normal sentences to fake rhythm.
- Dashes of any kind (house rule).

House formatting wins every conflict: Title Case headings, bolded internal anchors and list leads, curly
apostrophes, the TL;DR block. Subtract and sharpen; do not add.
