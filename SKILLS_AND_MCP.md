# Agent Skills & MCP Setup

This file records the skills, MCP servers, and companion CLI tools used with
Scholars Arena so a fresh clone can reproduce the same agent workflow.

Last verified: 2026-12-23 (from the reference OpenCode setup).

> Secrets are never stored here. Provide API keys through environment
> variables or `.env.local` as described below.

---

## 1. Project-local skill (already in this repo)

### `impeccable` (v4.13.20) — frontend design, audit, and polish

- **Location:** `.opencode/skills/impeccable/`
- **Slash command:** `/impeccable` via `.opencode/commands/impeccable.md`
- **Project context:** `PRODUCT.md` (product/brand facts used by the skill)
- **Local config:** `.impeccable/config.json` and `.impeccable/config.local.json`
- **Windows launcher:** `.opencode/skills/impeccable/scripts/impeccable.cmd`

Keep `.opencode/skills/impeccable/`, `.opencode/commands/impeccable.md`,
`.impeccable/`, and `PRODUCT.md` committed with the project so clones inherit
the same design workflow. (At the time this file was written these were still
untracked in git — commit them or copy them into each clone.)

If a clone is missing the skill, install it globally from upstream:

```bash
npx skills add pbakaus/impeccable --global
```

The project-local copy is preferred because it is pinned to v4.13.20 and works
without network access.

---

## 2. MCP servers

The reference environment configures two MCP servers in
`~/.config/opencode/opencode.json`. They can also be placed in a project-level
`opencode.json` under the same `mcp.servers` key.

### 2.1 Playwright MCP (local)

Used for browser verification: opening the app, checking rendered pages,
console errors, network requests, and screenshots (also used by `impeccable`).

```json
{
  "mcp": {
    "servers": {
      "playwright": {
        "type": "local",
        "command": ["npx", "-y", "@playwright/mcp"]
      }
    }
  }
}
```

Requirements:

- Node.js 22+ and `npx`
- Optional browser download if the MCP cannot launch an installed browser:

```bash
npx playwright install
```

### 2.2 Stitch MCP (remote)

Used for Google Stitch design generation and design-system management.

```json
{
  "mcp": {
    "servers": {
      "stitch": {
        "type": "remote",
        "url": "https://stitch.googleapis.com/mcp",
        "enabled": true,
        "oauth": false,
        "headers": {
          "X-Goog-Api-Key": "{env:STITCH_API_KEY}"
        }
      }
    }
  }
}
```

Requirements:

- A Google Stitch API key exported as `STITCH_API_KEY` in the environment
  that starts OpenCode.
- Do not commit the key into `opencode.json`; keep the `{env:STITCH_API_KEY}`
  placeholder.

### 2.3 Complete combined `opencode.json` snippet

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "playwright": {
        "type": "local",
        "command": ["npx", "-y", "@playwright/mcp"]
      },
      "stitch": {
        "type": "remote",
        "url": "https://stitch.googleapis.com/mcp",
        "enabled": true,
        "oauth": false,
        "headers": {
          "X-Goog-Api-Key": "{env:STITCH_API_KEY}"
        }
      }
    }
  }
}
```

---

## 3. Skills used with this project

### 3.1 Core skills (required or directly relevant)

| Skill | Purpose in Scholars Arena | Install command |
| --- | --- | --- |
| `impeccable` | UI/UX design, critique, audit, polish, design tokens | `npx skills add pbakaus/impeccable --global` (or use project-local copy) |
| `shadcn` | shadcn/ui component management; project has `components.json` | `npx skills add shadcn-ui/ui --skill shadcn --global` |
| `shadcn-ui` | Stitch/React guidance for shadcn/ui components | `npx skills add google-labs-code/stitch-skills --skill shadcn-ui --global` |
| `supabase-postgres-best-practices` | Postgres schema, migrations, RLS, queries for Supabase | `npx skills add supabase/agent-skills --skill supabase-postgres-best-practices --global` |
| `vercel-react-best-practices` | React/Next.js performance patterns | `npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices --global` |
| `playwright-cli` | Browser automation and E2E verification | `npx skills add microsoft/playwright-cli --skill playwright-cli --global` |
| `frontend-design` | Distinctive frontend design guidance | `npx skills add anthropics/skills --skill frontend-design --global` |
| `accessibility` | WCAG 2.2 audits for student-facing pages | `npx skills add addyosmani/web-quality-skills --skill accessibility --global` |
| `security-audit` | Security review for APIs, auth, and changes | `npx skills add cloudflare/security-audit-skill --skill security-audit --global` |
| `find-skills` | Discover/install additional skills from skills.sh | `npx skills add vercel-labs/skills --skill find-skills --global` |

### 3.2 Supporting design and UI skills (installed in the reference setup)

| Skill | Source | Install command |
| --- | --- | --- |
| `ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --global` |
| `ui-styling` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-styling --global` |
| `design` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill design --global` |
| `design-system` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill design-system --global` |
| `brand` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill brand --global` |
| `banner-design` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill banner-design --global` |
| `slides` | nextlevelbuilder/ui-ux-pro-max-skill | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill slides --global` |
| `apple-design` | emilkowalski/skills | `npx skills add emilkowalski/skills --skill apple-design --global` |
| `review-animations` | emilkowalski/skills | `npx skills add emilkowalski/skills --skill review-animations --global` |
| `nodejs-backend-patterns` | wshobson/agents | `npx skills add wshobson/agents --skill nodejs-backend-patterns --global` |
| `code-review` | mattpocock/skills | `npx skills add mattpocock/skills --skill code-review --global` |

### 3.3 Google Stitch skills (installed globally in the reference setup)

Install individually with the pattern:

```bash
npx skills add google-labs-code/stitch-skills --skill <skill-name> --global
```

Installed skills:

- `design-md`
- `enhance-prompt`
- `react-components` (upstream skill name: `react:components`)
- `react-native`
- `react-vite-dashboard`
- `remotion`
- `stitch-loop`
- `shadcn-ui`
- `code-to-design`
- `extract-design-md`
- `extract-static-html`
- `generate-design`
- `manage-design-system`
- `site-md`
- `taste-design`
- `upload-to-stitch`

### 3.4 Monid CLI + skill

`monid` is a CLI-backed skill for structured web/data retrieval.

```bash
npm install -g @monid-ai/cli@latest
monid setup --client opencode
monid skill get -o ~/.config/opencode/skills/monid/SKILL.md
```

On Windows, use the equivalent path under
`%USERPROFILE%\.config\opencode\skills\monid\SKILL.md`.

---

## 4. Companion CLI tool: TinyFish

`RECALL_TOPIC_WORKFLOW.md` requires web verification through the TinyFish CLI
(the global `CLAUDE.md` also prefers it over built-in web tools):

```bash
tinyfish search query "<focused factual query>"
tinyfish fetch content get "<authoritative URL>"
```

Install TinyFish according to your environment's instructions and ensure the
`tinyfish` executable is on `PATH`. This is a CLI dependency, not an MCP
server.

---

## 5. Installing skills into OpenCode

Skills from `npx skills add ... --global` are placed in the shared agent skills
store (`~/.agents/skills`) and linked into OpenCode's user skill directory
(`~/.config/opencode/skills`) on Windows. Verify with:

```bash
npx skills list -g
```

Or simply start OpenCode and check that the skill appears in the available
skills list.

For project-local skills, place them in `.opencode/skills/<skill-name>/` with a
`SKILL.md` file; OpenCode loads them automatically when working in this repo.

---

## 6. Minimum setup checklist for a new clone

1. Install Node.js 22+ and OpenCode.
2. Keep/commit `.opencode/skills/impeccable/`, `.opencode/commands/impeccable.md`,
   `.impeccable/`, and `PRODUCT.md` (or install `impeccable` globally).
3. Add the `playwright` and `stitch` MCP entries to `opencode.json` (see §2.3).
4. Set `STITCH_API_KEY` if Stitch MCP is needed.
5. Install the core skills from §3.1.
6. Optionally install §3.2–§3.4 skills for the full reference environment.
7. Ensure `tinyfish` is installed for topic fact-checking workflows.
8. Read `AGENTS.md`, `PRODUCT.md`, `RECALL_TOPIC_WORKFLOW.md`, and
   `SUBJECT_RECALL.md` before making changes.

---

## 7. Notes and guardrails

- The `.opencode/`, `.impeccable/`, and `PRODUCT.md` files describe the design
  workflow for this repo; preserve them when cloning or moving the project.
- Never commit API keys, Supabase service-role keys, `ADMIN_SECRET_KEY`, or
  owner cookies. Use `.env.local` (gitignored) or environment variables.
- `scripts/insert_*.py` historical files can contain embedded credentials — do
  not print or copy them.
- MCP tool availability depends on the client. If Playwright or Stitch tools
  are not present, confirm the `opencode.json` entries and restart OpenCode.
