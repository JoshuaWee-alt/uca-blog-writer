# Onboarding: set up the blog writer (about 15 minutes, once per laptop)

## 1. Install the tools

| Tool | Windows | macOS |
|---|---|---|
| Node.js 20+ (LTS) | `winget install OpenJS.NodeJS.LTS` | `brew install node` |
| Python 3 + Pillow | `winget install Python.Python.3.12`, then `pip install pillow` (+ `python-docx` only if your agent has no Word tool) | `brew install python`, then `pip3 install pillow` |
| ffmpeg | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |
| Chrome or Edge | usually already installed | usually already installed |
| Git | `winget install Git.Git` | `xcode-select --install` |

Open a NEW terminal after installing so the tools are on your PATH.

## 2. Put the skill where your agent finds it

Clone the private repo straight into your agent's skills folder:

| Agent | Command |
|---|---|
| Claude Code | `git clone https://github.com/JoshuaWee-alt/uca-blog-writer.git ~/.claude/skills/uca-blog-writer` |
| Hermes | `git clone https://github.com/JoshuaWee-alt/uca-blog-writer.git "%LOCALAPPDATA%\hermes\skills\content\uca-blog-writer"` |
| Codex / other SKILL.md agents | `git clone https://github.com/JoshuaWee-alt/uca-blog-writer.git ~/.agents/skills/uca-blog-writer` |

Using several agents? Clone once and link the folder into the others (Windows: `mklink /J <link> <folder>`).

Then install the script dependencies:
```
cd ~/.claude/skills/uca-blog-writer
npm install
```
If npm warns that install scripts for `sharp` and `esbuild` were held back, the doctor (step 4) tells you whether
that matters; if it does: `npm install-scripts approve sharp esbuild && npm rebuild`.

## 3. Create your `.env`

Copy `.env.example` to `.env` in the same folder and fill it in:
- `STRAPI_API_KEY` and `PREVIEW_SECRET`: ask the CMS admin. Keep them private: never paste them in chat, email or
  a document, and never commit `.env` (git ignores it).
- `UCA_DRAFTS_DIR`: where your batch folders go. Point it at the shared OneDrive drafts folder if the team works
  from one.
- Leave `UCA_EXPORT_DIR` empty: on your first run the agent asks who you are (an existing author or a new one)
  and where exports should go, and saves that in `.user.json` (private to you, git-ignored).

## 4. Check the setup

```
node ~/.claude/skills/uca-blog-writer/scripts/doctor.mjs
```
Every line should say `ok`. Each `FAIL` line prints its fix.

## 5. Write your first post

In your agent: **"write a blog on <your title>"**. The agent:
1. shows you the angle and working title (you approve),
2. researches real search phrasing, writes, checks, makes the visual and a draft cover,
3. sends ONE review message (summary table, visuals, cover) for all your edits,
4. pushes a Strapi **draft**, and gives you the Preview link and the social caption.

Other commands: **"news"** (the weekly Monday News edition) and **"export"** (cover images and captions for
any posts you want to share; a Word doc when there are many). Nothing goes live until the editor publishes it. Review the Preview link, then publish in the Strapi admin (or tell
the agent "publish <id>").

**Review rounds:** email the Preview link to your reviewer. They select text in it and comment (no account needed).
When they are done, tell the agent "there are new comments, amend accordingly": it fixes the draft, replies on each
comment saying what changed, and the reviewer closes or reopens each one on the same link.

## Keeping your copy up to date

`git pull` in the skill folder. If you improve a rule, commit it and push (or open a pull request) so everyone gets it.
