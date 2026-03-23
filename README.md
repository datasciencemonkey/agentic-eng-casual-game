# Agentic P2P

A casual game that explores the power of agentic capital. Step into the shoes of an engineering leader faced with a familiar challenge: ship a customer insights app under pressure. Choose between the traditional path and the agent-augmented path — then see the difference side by side.

**[Play it live →](https://datasciencemonkey--agentic-p2p-web.modal.run)**

## What Is This?

A branching narrative (~8 min) designed for C-level and senior technical audiences. It contrasts traditional enterprise app development with agent-augmented development on Databricks, using real timelines and honest numbers.

**Core thesis:** Models are commoditizing. The moat is the governed runtime.

## How It Works

1. **The Brief** — You get a scenario: the CEO wants a customer insights app. Lock in your estimate.
2. **Choose Your Path** — Traditional (human capital) or Augmented (human + agentic capital).
3. **Live the Build** — Scoping, building, review, deployment — with interactive choices along the way.
4. **The Reveal** — Side-by-side scorecard comparing days, cost, meetings, people, and token spend.
5. **Replay** — Play the other path. The contrast is the point.

Personalize by industry via URL params: `?industry=cpg|insurance|healthcare|retail`

## Tech Stack

- **Frontend:** Vanilla JS, GSAP animations, Web Audio API — no framework, no build step
- **Backend:** FastAPI + async PostgreSQL (Databricks Lakebase)
- **Deploy:** [Modal](https://modal.com) serverless
- **Analytics:** Privacy-first, consent banner, opt-out support

## Project Structure

```
index.html              # Single-page app entry point
modal_app.py            # Modal deployment config
css/main.css            # Dark cinematic styling
js/
  engine.js             # Game state machine
  scenes.js             # 47 scene definitions
  stories.js            # Industry-specific story drops
  animations.js         # GSAP animation helpers
  audio.js              # Music crossfade + synthesized SFX
  analytics.js          # Session/event tracking
backend/
  app.py                # FastAPI endpoints
  database.py           # Async DB pool (Lakebase)
audio/                  # Background music tracks
```

## Deploy

```bash
uv run modal deploy modal_app.py
```

## Customize

- **Industry stories:** Edit `js/stories.js` or use `?industry=cpg`
- **Account tagging:** Use `?account=acme-corp` for analytics segmentation
- **Debug mode:** Use `?debug=true` for scene navigation panel

## License

Internal field asset — not for public distribution.
