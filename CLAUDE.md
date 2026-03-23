# Agentic P2P

A casual game that explores the power of agentic capital. Contrasts traditional vs agent-augmented enterprise app development on Databricks. Built for SAs/AEs to demo to C-level/senior technical leadership.

**Live:** https://datasciencemonkey--agentic-p2p-web.modal.run

## Core Thesis

Models are commoditizing. The moat is the governed runtime. CoDA (Coding Agents on Databricks Apps) is the enterprise layer any agent framework plugs into.

## Project Structure

```
index.html                  # SPA entry point — loads all JS/CSS via CDN + ES modules
modal_app.py                # Modal serverless deployment config
.env                        # Secrets: DATABASE_URL, STATS_API_KEY (never commit)

css/main.css                # 1800+ lines, dark cinematic aesthetic, CSS vars for theming

js/
  engine.js                 # GameEngine class — state machine, scene loading, HUD, keyboard nav
  scenes.js                 # 47 scene definitions — lines, choices, counters, onEnter hooks
  stories.js                # Industry-specific story drops (CPG, insurance, healthcare, retail)
  animations.js             # GSAP helpers — typewriter, counters, fades, door reveal, stardust
  audio.js                  # AudioEngine — 3 MP3 tracks crossfade by mood, Web Audio API SFX
  analytics.js              # Analytics — session/event/engagement tracking, 10s batch flush

backend/
  app.py                    # FastAPI — /api/session, /api/event, /api/engagement, /api/stats
  database.py               # Async psycopg pool → Databricks Lakebase (PostgreSQL 17)
  __init__.py

audio/                      # MP3 tracks (~20MB total): guardian, clean-technology, inspiring-cinematic
data/                       # Local dev SQLite (gitignored), not used in prod
docs/                       # Design doc, script, architecture diagram, plans
```

## Game Flow

~8 min runtime across 47 scenes in a branching narrative:

1. **Act 1 — The Brief:** Title → cold open → scenario briefing → estimation bet (3mo/6mo/1yr) → door selection (Traditional vs Augmented)
2. **Act 2A — Traditional Path:** Calendar scheduling → scoping choices → building choices → code review → deployment
3. **Act 2B — Augmented Path:** Catalog scan → agent picks components → spec → agent builds → human review (A/F keys) → UAT → deploy
4. **Act 3 — The Reveal:** Side-by-side scorecard (days, cost, meetings, people, tokens) → throughput metrics → honest reflection
5. **Epilogue:** Day 30/90/365 durability → CTA (See It Live / Try It Yourself / Share)

Players replay to experience the other path. URL params: `?industry=cpg|insurance|healthcare|retail`, `?account=<tag>`, `?debug=true`.

## Tech Stack

- **Frontend:** Vanilla JS + GSAP 3.12.5 (CDN), JetBrains Mono font, no build step
- **Backend:** FastAPI + psycopg async pool → Databricks Lakebase PostgreSQL
- **Deploy:** Modal serverless (`modal deploy modal_app.py`)
- **Audio:** HTML5 Audio (music crossfade) + Web Audio API (synthesized SFX)
- **Analytics:** Batched POST every 10s, engagement on beforeunload, consent banner with opt-out

## Key Architectural Decisions

- **No framework** — vanilla JS for fast load and smooth animations on presentation hardware
- **State machine** — each scene is idempotent, gameState object tracks choices/paths
- **Data-driven scenes** — scenes are plain objects with lines/choices/counters/hooks, easy to modify
- **Industry modularity** — swap story drops via URL param, 15 min to customize per account
- **Privacy-first analytics** — consent banner, opt-out via localStorage, no PII collected

## Database Schema (Lakebase)

Three tables: `sessions` (session_id, ip, user_agent, tags), `events` (event_type, event_data JSONB), `engagement` (time, paths, replay_count, rating, cta clicked). Stats endpoint requires Bearer token auth.

## Development

```bash
# Run backend locally
uv run uvicorn backend.app:app --reload --port 8000

# Deploy to Modal
uv run modal deploy modal_app.py
```

## Conventions

- Use `uv` for all Python execution
- Commit as datasciencemonkey@gmail.com
- Always add untracked files to git and commit — don't leave files dangling
- Secrets go in Modal Secret Manager, never in git
- Keep the no-framework approach — no React/Vue/etc
