# "Is Dev a Simulation?" — Design Document

**Date:** 2026-03-13
**Author:** Sathish Gangichetty
**Status:** Draft

---

## 1. Overview

An interactive, cinematic web experience that contrasts traditional enterprise app development with agent-augmented development on Databricks. Designed as a reusable field asset for SAs and AEs — not a one-time demo prop.

**Core thesis:** Models are commoditizing. The moat is the governed runtime. CoDA (Coding Agents on Databricks Apps) is the enterprise layer that any agent framework plugs into.

**Target audience:** C-level and senior technical leadership at Fortune 500 companies (CTOs, CIOs, VPs of Engineering, Enterprise Architects).

---

## 2. Experience Design

### 2.1 Narrative Structure

| Act | Name | Duration | Purpose |
|-----|------|----------|---------|
| 1 | The Brief | ~1 min | Establish scenario, pick a path |
| 2A | Traditional Path | ~3 min | Build recognition and frustration |
| 2B | Augmented Path | ~3 min | Build surprise, then trust |
| 3 | The Reveal | ~1 min | Side-by-side scorecard with honest numbers |
| 3.5 | Day Two | ~30 sec | Address Day 30/90/365 — durability story |
| CTA | What Next | ~30 sec | Tiered calls to action |

**Total runtime:** ~8 minutes (shown to user upfront)

### 2.2 Visual Design

- **Aesthetic:** Dark, cinematic, terminal-inspired. Subtle glowing grid lines. No logos until CTA.
- **Quality gate moment:** Screen brightens, warmer tones. The machine works in the dark; the human works in the light.
- **Animations:** GSAP or anime.js for transitions. Typed.js or custom for terminal typing effects.
- **Counters:** Animated number tickers — days elapsed, cost, meetings, token cost.
- **Progress:** Persistent progress bar ("Chapter 2 of 4") + time estimate.

### 2.3 Choice Mechanics

Each path has 2 choice moments. Choices vary the narrative texture but converge on the same outcome. This is the Telltale Games method: acknowledge the choice, vary the journey, converge the result.

**Design principles for choices:**
- No obvious right/wrong answers — both options have real trade-offs
- Each choice changes the flavor of what follows (different text, different numbers, same conclusion)
- Convergence is only visible on replay
- Frame replay as "play the other path" not "play again with different choices"

### 2.4 Key Psychological Beats

| Moment | Emotion | Mechanism |
|--------|---------|-----------|
| Opening question ("How many shipped on time?") | Disarming honesty | Earns attention by naming a truth |
| Traditional path frustrations | Recognition → exhaustion | Loss aversion — time/opportunity destroyed |
| Agent catalog scan (augmented) | Surprise | "That eliminates an entire project phase" |
| Agent flags business logic issue | Power | Agent reasons about YOUR domain |
| Human rejects agent's work | Trust | Quality gate has teeth — not rubber-stamping |
| UAT: "This is exactly what we asked for" | Relief | The loop closed correctly |
| Scorecard reveal | Confrontation + aspiration | Anchoring + contrast effect |
| "Nobody loses their job" | Relief | Addresses the elephant in the room |
| Day 30/90/365 epilogue | Confidence | This isn't a trick — it's durable |

### 2.5 Story Drops (Modular)

Embedded vignettes that play during Act 2B. Swappable per industry/account.

| Story | Industry | Why It Works |
|-------|----------|-------------|
| Supply chain visibility app | CPG/Manufacturing | Universal pain of cross-functional data silos |
| Insurance claims triage | P&C Insurance | Messy unstructured data + governance emphasis |
| Patient readmission risk | Healthcare | Leads with guardrails (HIPAA, PHI detection) |
| Demand forecasting dashboard | Retail | Relatable, multi-data-source |

**Default for Church & Dwight EBC:** Supply chain visibility (CPG-relevant).

---

## 3. Technical Architecture

### 3.1 Frontend (Modal)

Single-page HTML/JS app. No framework — vanilla JS + animation library.

| Component | Tech |
|-----------|------|
| Scene transitions | GSAP or anime.js |
| Terminal typing | typed.js or custom |
| State management | Vanilla JS (scene graph) |
| Choice routing | JSON-driven scene definitions |
| Analytics events | Fire-and-forget POST to backend |
| Responsive | Optimized for landscape/presentation mode |

**Key design decision:** Each story drop is a modular JSON block. Swap narratives per vertical without touching code. Account-level personalization via URL params (`?account=church-dwight&industry=cpg`).

### 3.2 Backend API (Modal — FastAPI)

Thin API layer co-hosted with frontend on Modal. Two endpoints:

```
POST /session
  → Creates session, returns session_id
  → Stores: session_id, started_at, ip_address, user_agent, referrer, account_tag

POST /event
  → Logs an event (fire-and-forget from frontend)
  → Stores: session_id, event_type, event_data (jsonb), created_at
```

No reads on the hot path. Analytics consumed separately.

### 3.3 Database (Databricks Lakebase)

PostgreSQL on Lakebase. Three tables:

```sql
CREATE TABLE sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    started_at TIMESTAMPTZ DEFAULT now(),
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    account_tag TEXT,  -- from URL param, e.g. 'church-dwight'
    industry_tag TEXT  -- from URL param, e.g. 'cpg'
);

CREATE TABLE events (
    event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id),
    event_type TEXT NOT NULL,
    -- Types: 'door_picked', 'choice_made', 'story_viewed',
    --        'quality_gate_reached', 'reveal_reached',
    --        'cta_clicked', 'replay_started'
    event_data JSONB,
    -- Stores: which door, which choice, which CTA, timestamps
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE engagement (
    session_id UUID PRIMARY KEY REFERENCES sessions(session_id),
    total_time_seconds INT,
    paths_completed TEXT[],
    replay_count INT DEFAULT 0,
    reached_reveal BOOLEAN DEFAULT false,
    clicked_cta TEXT,  -- which CTA: 'see-it-live', 'try-it-yourself', 'share'
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

### 3.4 Analytics Layer

**Genie Space** on top of Lakebase tables. Natural language queries for the field:

- "Which accounts completed both paths?"
- "Average time to reveal by industry?"
- "Which CTA converts best?"
- "Show me accounts with 3+ sessions from different IPs" (internal viral spread)

**Lakebase Dashboard** for Jeff Traylor / field leadership:

- Account-level engagement heatmap
- Path choice distribution by industry
- CTA conversion funnel by account tier
- Time-series engagement (return visits)
- Hot lead signals (see section 5.2)

---

## 4. Personalization Tiers

| Tier | Effort | Use Case | How |
|------|--------|----------|-----|
| **1 — Automated** | Zero | All accounts | Industry-specific brief via URL param. Account tag for analytics. |
| **2 — Semi-custom** | 15 min | Named accounts | Company name injected into narrative. Industry-specific story drop selected. |
| **3 — Full custom** | 2 hrs | Strategic ($1M+) | Custom Act 2 mirroring their actual use case. SA parameterizes the story. |

---

## 5. Go-to-Market

### 5.1 Distribution Strategy

| Channel | Timing | Notes |
|---------|--------|-------|
| **Pre-EBC teaser** | 3-5 days before | "Play this before Thursday." High-risk, high-reward. |
| **EBC opening act** | First 15 min (recommended) | SA drives on main screen. Audience votes on choices. |
| **Post-EBC leave-behind** | Same day | "Share this with your team." Always do this. |
| **LinkedIn (organic)** | Ongoing | Personal posts from senior SAs/field CTOs. Not corporate account. |
| **Vibe to Value workshops** | During | Natural segue to live CoDA demo. |

**Do NOT:** Gate behind a form. Cold email blast. Use for existing customers (show them the real thing).

### 5.2 Lead Scoring from Analytics

**Hot signals (prioritize for outbound):**
- Completed all acts
- Chose traditional first, then replayed augmented (comparison behavior)
- Clicked "try-it-yourself" CTA
- Multiple sessions from same company IP (internal viral spread)
- Time on scorecard > 60 seconds

**Cold signals (deprioritize):**
- Bounced in Act 1
- Completed in < 90 seconds (speed-clicked)
- No CTA click
- Single session, no return

### 5.3 EBC Facilitation Guide

1. Project on main screen — SA drives, audience watches
2. Let audience vote on choices ("Show of hands — fast-track or thorough?")
3. **Transition point 1:** Pause at catalog scan → "Let me show you what this looks like live" → open Unity Catalog
4. **Transition point 2:** Pause at agent building → "This isn't a recording" → launch CoDA live demo
5. **Transition point 3:** Pause at scorecard → "These numbers are auditable" → open MLflow traces
6. Resume game for Day Two epilogue → close with CTA

### 5.4 Trigger Criteria

Use this when:
- Use case in U2 (scoping)
- Customer wants quick delivery with tangible outcomes
- Customer wants to make their teams more productive
- STS provisioning new workspace (trigger Vibe to Value workshop)

---

## 6. Commercial Narrative

### 6.1 Consumption Flywheel

```
Agent session
  → AI Gateway (PT FM API token consumption)
  → MLflow traces (observability)
  → Genie analysis (agent behavior insights)
  → Optimization
  → More sessions
  → Durable, measurable consumption
```

### 6.2 The Sizing Conversation

After the game, the SA can say:

> "That $47 was about 2M tokens for one project. How many projects like this does your team run per quarter? 50? That's 100M tokens/quarter. Here's what that looks like on Provisioned Throughput vs. pay-as-you-go."

This anchors commercial negotiation to value, not cost.

### 6.3 Cost Reframe

The game shows $380K → $2,507. But the real pitch is:

> "You're already paying $380K in labor for projects like this. Redirect 10% of that to Provisioned Throughput FM API capacity and get 10x the output. Not a new budget line — a reallocation from headcount to platform."

---

## 7. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Numbers not credible | Decomposed scorecard with line items. Include human time in augmented path. Cite real project. |
| "So I don't need developers?" | Explicit "6 projects per team" reframe. "Nobody loses their job. The backlog loses its grip." |
| Convergent choices feel manipulative | Vary narrative texture per choice. Only visible on replay. Frame replay as "play the other path." |
| $47 anchors pricing too low | Scorecard shows full cost ($2,507 including human). Distinguish marginal build cost from platform value. |
| Competitors copy the format | First-mover advantage. Narrative is defensible because of integrated stack (UC + AI Gateway + MLflow + Apps + PT). |
| GDPR/privacy concerns with IP tracking | No PII stored. Company-level only. Cookie banner for EU. Fallback to UTM-tagged account links. |
| Field doesn't adopt | Pilot with 5 AEs, 10 accounts each, 30 days. Measure pipeline creation vs control. Kill early if no signal. |

---

## 8. Measuring Success

| Metric | Source | Target |
|--------|--------|--------|
| Pipeline created from engaged accounts | Salesforce + Lakebase join | 2x vs control cohort |
| CTA conversion rate | Lakebase | >15% reach CTA, >5% click |
| Average session duration | Lakebase | >5 min (indicates full play) |
| Internal viral spread | Lakebase (multi-IP per account) | >20% of engaged accounts |
| PT FM API pipeline influenced | Salesforce | Trackable attribution |

---

## 9. What's Needed

### From Platform Teams
- Admin interface for provisioning, monitoring, analytics, telemetry (CoDA control plane)

### From Exec Sponsorship
- H1 campaign rollout with Chris Klayko's forecast call
- Top-down email endorsing CoDA in Vibe Coding Workshops

### From Field
- 2-3 senior SAs to co-create narrative and validate technical details
- 5 AEs for 30-day pilot

---

## 10. Timeline

| Phase | What | When |
|-------|------|------|
| Script finalized | This document | Done |
| Frontend prototype (MVP) | Static HTML/JS, no backend | Week of 2026-03-17 |
| Backend + Lakebase | Session/event tracking | Week of 2026-03-24 |
| Pilot with 5 AEs | 10 accounts each, 30 days | April 2026 |
| Church & Dwight EBC | Live use | Week of 2026-03-17 |
| H1 campaign rollout | Field-wide distribution | Pending exec approval |

---

## Appendix A: Agent Analysis Summaries

### SA Perspective
- Linger on the catalog scan — it eliminates an entire project phase
- Add a beat where human rejects agent work (domain knowledge > AI)
- 3 natural demo transition points: catalog scan, agent building, scorecard
- Use as EBC opening act (recommended), leave-behind (always), pre-EBC teaser (selectively)
- Add Day 2 epilogue — CTOs know launch day is the easy part
- Address "1 person vs 6" as throughput amplification, not headcount reduction
- Show a failure moment — agent catches its own mistake. Resilience > perfection.

### Sales Perspective
- Best at awareness-to-evaluation stage. Not for decision stage (procurement).
- Tiered CTA: see it live (low) / try in workspace (medium) / talk to engineer (high)
- Don't gate behind forms — use reverse-IP for company identification
- Lakebase analytics = sales intelligence: hot lead signals from engagement patterns
- Personalization tiers: automated (URL params) → semi-custom (company name) → full custom (their use case)
- Jeff Traylor champion criteria: low SA burden, measurable attribution, 30-day pilot with kill switch
- $47 must include full context ($2,507 total) or it anchors pricing conversations too low

### Customer Psychology Perspective
- Primary biases: anchoring, loss aversion, IKEA effect, contrast, commitment/consistency
- Traditional path should feel like rewatching a bad memory — recognition → frustration → resignation
- Augmented path: skepticism → surprise → anxiety → relief → power → ambition
- Quality gate is the trust-building moment — must feel substantive, not ceremonial
- Show time estimate upfront ("8 minutes") — unknown time commitment is #1 tab-close reason
- CTA should extend agency ("Run this with your data") not end it ("Book a demo")
- Viral hook: gives CTOs ammunition for an internal conversation they're already trying to have
- Replay framed as "play the other path" avoids exposing convergent design
