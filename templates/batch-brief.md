# Batch brief: <batch name> (<YYYY-MM-DD>)

The working memory for this batch. Any session (any agent) reads this file first and can carry on from it.

## Batch
- Post type: evergreen guide / legal explainer / Service Pillar / Monday News
- Series: <AI / Legal / Service Pillar / none> (siblings found with `SP list <regex>`)
- Reader: <who, and the situation they are in>
- Must include / must avoid: <from the request>
- Model post read for this batch: <references/model-post.md, or the sibling pulled into _model/>

## Posts
| # | Working title | Slug | Id | Main search phrase | Pain point (one line) | Status |
|---|---|---|---|---|---|---|
| 1 | | | | | | brief |

Status values: brief → researched → drafted → checked → reviewed → visuals → cover → in Strapi (draft) → handed back → live.

Backups of drafts go in `_`-prefixed folders (`_before-edits/`): `qa.mjs` and `push` skip them and stop on duplicate ids.

## Decisions and the editor's feedback
- <date> <decision or feedback, in their words where possible>

## Progress
- <date time> <what was done, what is next, anything blocked>
