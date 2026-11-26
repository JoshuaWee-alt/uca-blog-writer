# uca-blog-writer

An agent skill that writes United Consulting (unitedconsulting.asia) blog posts at the house standard, from a title
to a Strapi draft: research on real search phrasing, SEO/GEO meta, the house voice and structure, automatic rule
checks, designed in-article visuals, the post's own cover image, the social caption, and the push into Strapi
(cms.unitedconsulting.asia) as a draft for the editor to publish. It also covers revisions of existing posts and the
weekly Monday News edition.

**Setup:** [ONBOARDING.md](ONBOARDING.md). **How it works:** [SKILL.md](SKILL.md) (the agent reads this).

## What is in here

| Folder | Holds |
|---|---|
| `SKILL.md` | The workflow the agent follows (stages 0-8) and the bar for "done" |
| `references/` | The rules: `style.json` (writing and markup), `playbook.md` (research, sourcing, checks), `model-post.md`, `visual-craft.md`, `covers.md`, `captions.md`, `news.md`, legal sources, and `gallery/` (approved covers and visuals, annotated) |
| `templates/` | Batch brief, cover template, visual house CSS, news cover |
| `scripts/` | Research, checks, renderers, the Strapi tool (`strapi.mts`), `doctor.mjs` |
| `lib/` | Shared rule checks, competitor blocklist, config, the site's TOC code |
| `assets/` | Logo and the news cover backdrop |
| `vendor/avoid-ai-writing/` | AI-writing detector (MIT, conorbronsdon/avoid-ai-writing) |

Third-party ideas: `references/visual-craft.md` adapts principles from the impeccable design skill (pbakaus/impeccable,
Apache-2.0).

Private and internal to United Consulting. Never commit `.env`.
