# Onboarding: set up the blog writer (once per laptop)

You need Node.js 20+ and Git. Everything else the doctor (step 3) checks and tells you how to fix.

## 1. Get the skill

```
git clone https://github.com/JoshuaWee-alt/uca-blog-writer.git ~/.claude/skills/uca-blog-writer
cd ~/.claude/skills/uca-blog-writer
npm install
```
(Other agents: clone into their skills folder instead: Hermes `%LOCALAPPDATA%\hermes\skills\content\uca-blog-writer`,
Codex `~/.agents/skills/uca-blog-writer`.)

## 2. Log in: the `.env`

**Already have a Strapi `.env`** (in `~/uca-strapi/.env`)? Nothing to do: the skill uses it.

Otherwise copy `.env.example` to `.env` in the skill folder and fill in `STRAPI_API_KEY` and `PREVIEW_SECRET`
(ask the CMS admin). Keep them private: never paste them in chat, email or a document, and never commit `.env`.

## 3. Check

```
node ~/.claude/skills/uca-blog-writer/scripts/doctor.mjs
```
Every line should say `ok`; each `FAIL` prints its fix.

## 4. Write

In your agent: **"write a blog on <your title>"**, **"news"** (Monday News) or **"export"** (covers and captions).
On the first run the agent asks who you are and where exports go. Posts go into Strapi as **drafts**; nothing goes
live until the editor publishes it.

To update: `git pull` in the skill folder.
