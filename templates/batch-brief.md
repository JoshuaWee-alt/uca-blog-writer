# Batch brief: <batch name> (<YYYY-MM-DD>)

The working memory for this batch. Any session (any agent) reads this file first and can carry on from it.

## Batch
- Post type: evergreen guide / legal explainer / Service Pillar / Monday News
- Series: <AI / Legal / Service Pillar / none> (siblings found with `SP list <regex>`)
- Reader: <who, and the situation they are in>
- Must include / must avoid: <from the request>
- Model post read for this batch: <references/model-post.md, or the sibling pulled into _model/>

## Plan (the one stop: shown once, approved, then the run goes through without stopping)
- Final title / slug / main search phrase: <...> (evidence: <queries + what the top 5+ pages share>)
- Siblings in `_model/` and shape targets: <ids; H3 per 1k words, avg sentence, numbered lists, links (shape.mjs)>
- Opening scene: <who, what moment, what it costs them> -> callback in: <worked example / conclusion>
- Outline: <H2 as reader questions, H3s under each>
- Visuals: <Job | one-line test answer | message> per visual (visual-craft.md section 0)
- Cover: <headline / PIVOT / tagline>
- Links: <service pages, siblings>
- Open questions: <...>  Search Console export: <attached / not given>

## Posts
| # | Working title | Slug | Id | Main search phrase | Pain point (one line) | Status |
|---|---|---|---|---|---|---|
| 1 | | | | | | brief |

Status values: brief → researched → planned (approved) → drafted → checked → visuals → cover → in Strapi (draft) → handed back → live.

Backups of drafts go in `_`-prefixed folders (`_before-edits/`): `qa.mjs` and `push` skip them and stop on duplicate ids.

## Decisions and the editor's feedback
- <date> <decision or feedback, in their words where possible>

## Progress
- <date time> <what was done, what is next, anything blocked>
