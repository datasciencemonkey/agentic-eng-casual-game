# Architecture — Agentic Engineering P2P

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          BROWSER (Client)                               │
│                                                                         │
│  ┌──────────┐  ┌───────────┐  ┌────────────┐  ┌──────────┐            │
│  │ engine.js │  │ scenes.js │  │ analytics. │  │ audio.js │            │
│  │          │──│ 7 stages  │  │    js      │  │ ambient  │            │
│  │ state    │  │ choices   │  │ session    │  │ moods    │            │
│  │ machine  │  │ GSAP anim │  │ events     │  └──────────┘            │
│  └────┬─────┘  └───────────┘  │ engagement │                          │
│       │                       └─────┬──────┘                          │
│       │                             │                                  │
│  ┌────┴──────────────┐              │  POST /api/session               │
│  │ Consent Banner    │              │  POST /api/event                 │
│  │ opt-out →         │              │  POST /api/engagement            │
│  │ localStorage flag │              │  (beforeunload beacon)           │
│  └───────────────────┘              │                                  │
│                                     │                                  │
│  ┌───────────────────┐              │                                  │
│  │ 5-Star Rating     │──────────────┤  trackEvent('rating_given')     │
│  │ CTA screen widget │              │                                  │
│  └───────────────────┘              │                                  │
└─────────────────────────────────────┼──────────────────────────────────┘
                                      │ HTTPS
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        MODAL (Serverless)                               │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    FastAPI (backend/app.py)                      │   │
│  │                                                                  │   │
│  │  POST /api/session ──── input validation ──── INSERT sessions   │   │
│  │  POST /api/event ────── size limits ────────── INSERT events    │   │
│  │  POST /api/engagement ─ rating 1-5 clamp ──── UPSERT engage    │   │
│  │  GET  /api/stats ────── Bearer token auth ─── aggregated read   │   │
│  │                                                                  │   │
│  │  Static mounts: /css  /js  /audio  /data                       │   │
│  │  SPA fallback:  /* → index.html                                 │   │
│  └────────────────────────────┬─────────────────────────────────────┘   │
│                               │                                         │
│  modal.Secret                 │  psycopg AsyncConnectionPool           │
│  ┌────────────────┐           │  (min=2, max=10)                       │
│  │ DATABASE_URL   │───────────┤                                         │
│  │ STATS_API_KEY  │           │                                         │
│  └────────────────┘           │                                         │
└───────────────────────────────┼─────────────────────────────────────────┘
                                │ SSL (sslmode=require)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   DATABRICKS LAKEBASE (Postgres 17)                     │
│                   Azure East US — Autoscale                             │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ databricks_postgres                                              │  │
│  │                                                                   │  │
│  │  sessions                                                         │  │
│  │  ├── session_id (PK)                                             │  │
│  │  ├── started_at (TIMESTAMPTZ)                                    │  │
│  │  ├── ip_address, user_agent, referrer                            │  │
│  │  └── account_tag, industry_tag                                   │  │
│  │                                                                   │  │
│  │  events                                                           │  │
│  │  ├── event_id (PK), session_id (FK)                              │  │
│  │  ├── event_type, event_data (JSONB)                              │  │
│  │  └── created_at (TIMESTAMPTZ)                                    │  │
│  │                                                                   │  │
│  │  engagement                                                       │  │
│  │  ├── session_id (PK, FK)                                         │  │
│  │  ├── total_time_seconds, replay_count, rating (1-5)              │  │
│  │  ├── paths_completed (JSONB), reached_reveal (BOOL)              │  │
│  │  └── clicked_cta, updated_at (TIMESTAMPTZ)                       │  │
│  │                                                                   │  │
│  │  Indexes: events(session_id), events(event_type),                │  │
│  │           sessions(account_tag)                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  Roles: service_user (table owner, app auth)                           │
│         sathish.gangichetty@databricks.com (admin, psql access)        │
└─────────────────────────────────────────────────────────────────────────┘


## Data Flow

  Player loads game
       │
       ▼
  POST /api/session ───────────────────► sessions table
       │                                 (IP, UA, referrer, tags)
       │
       ▼
  Player makes choices
       │
       ▼
  POST /api/event (batched, 10s flush) ► events table
       │                                 (choice_made, rating_given, etc.)
       │
       ▼
  Player closes tab / beforeunload
       │
       ▼
  POST /api/engagement ────────────────► engagement table
       │                                 (time, paths, rating, CTA clicks)
       │
       ▼
  GET /api/stats (auth required) ──────► aggregated dashboard data


## Security

  ┌─────────────────────────────────────────────────────────────┐
  │ Layer              │ Control                                │
  ├────────────────────┼────────────────────────────────────────┤
  │ Consent            │ Opt-out via localStorage, no data sent │
  │ Input validation   │ String truncation, size caps, type     │
  │                    │ checks, rating 1-5 clamp               │
  │ Stats endpoint     │ Bearer token (HMAC timing-safe)        │
  │ Secrets            │ Modal Secret Manager → env vars        │
  │ DB transport       │ SSL required (sslmode=require)         │
  │ CORS               │ All origins (public game), restricted  │
  │                    │ methods/headers                        │
  │ SQL                │ Parameterized queries (no injection)   │
  └─────────────────────────────────────────────────────────────┘


## Deployment

  Local dev:    uvicorn backend.app:app --port 8000
  Production:   modal deploy modal_app.py
  Live URL:     https://datasciencemonkey--agentic-p2p-web.modal.run
```
