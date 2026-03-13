# "Is Dev a Simulation?" Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a cinematic, interactive web experience comparing traditional vs agent-augmented development, with analytics tracking via Lakebase.

**Architecture:** Single-page vanilla JS app with GSAP for animations and a custom scene engine driven by JSON scene definitions. No framework, no build step. Local dev server via Python http.server. Backend analytics deferred until Lakebase credentials arrive.

**Tech Stack:** HTML5, vanilla JS (ES modules), GSAP (CDN), CSS custom properties for theming, Python http.server for local dev.

---

## Phase 1: Scaffold + Core Engine

### Task 1: Project scaffold

**Files:**
- Create: `index.html`
- Create: `css/main.css`
- Create: `js/engine.js`
- Create: `js/scenes.js`
- Create: `js/animations.js`
- Create: `.gitignore`

**Step 1: Create .gitignore**

```
.DS_Store
node_modules/
__pycache__/
*.pyc
.env
```

**Step 2: Create index.html — minimal shell**

Single HTML file that loads GSAP from CDN, links CSS, imports JS modules. Contains:
- `<div id="app">` — the game canvas
- `<div id="hud">` — persistent UI (progress bar, timer, counters)
- `<div id="scene">` — current scene content
- `<div id="choices">` — choice buttons when active
- GSAP loaded from `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js`

**Step 3: Create css/main.css — dark cinematic base**

- Full viewport dark background (#0a0a0f)
- Grid line overlay using CSS background (repeating-linear-gradient, faint cyan/teal glow)
- Monospace font (JetBrains Mono from Google Fonts, fallback to system monospace)
- CSS custom properties for colors: `--bg`, `--text`, `--accent`, `--glow`, `--warm`
- HUD positioning (fixed top-left for progress, top-right for counters)
- Scene text styling (centered, max-width 800px, line-height 1.8)
- Choice button styling (terminal-aesthetic, border glow on hover)
- Fade-in/fade-out utility classes

**Step 4: Create js/engine.js — scene state machine**

The core engine that drives the experience:
- `GameEngine` class with:
  - `currentScene` — active scene ID
  - `gameState` — tracks: path played, choices made, timestamps, which paths completed
  - `sceneHistory` — breadcrumb of visited scenes
  - `startTime` — for elapsed timer
  - `load(sceneId)` — loads a scene definition, runs its enter animation
  - `transition(fromId, toId)` — fade out current, fade in next
  - `presentChoice(options)` — render choice buttons, return promise resolving to chosen option
  - `typeText(element, text, speed)` — terminal typing effect using requestAnimationFrame
  - `typeLines(element, lines, speed, pause)` — types multiple lines sequentially with pauses
  - `updateHUD()` — refresh progress bar, timer, counters
  - `trackEvent(type, data)` — stores event locally (will POST to backend later)

**Step 5: Create js/scenes.js — scene definitions as JSON**

Each scene is an object:
```js
{
  id: 'act1_brief',
  chapter: 1,
  chapterTitle: 'The Brief',
  lines: [...],           // array of text lines with timing/style hints
  choices: null | [...],  // null = auto-advance, array = present choices
  next: 'sceneId' | function(state),  // static or dynamic next scene
  onEnter: function(engine),  // custom animation on scene load
  onExit: function(engine),   // cleanup
  counters: { days: 0, cost: 0, meetings: 0, people: 0 }  // HUD state
}
```

For Task 1, define just the scene structure/types. Actual content in later tasks.

**Step 6: Create js/animations.js — reusable animation helpers**

Using GSAP:
- `fadeIn(el, duration)` — opacity 0→1
- `fadeOut(el, duration)` — opacity 1→0
- `typewriter(el, text, charsPerSec)` — character-by-character reveal
- `glowPulse(el)` — subtle glow pulse loop for grid/accents
- `counterTick(el, from, to, duration)` — animated number counter
- `screenShift(fromColor, toColor, duration)` — background color transition (for quality gate warm shift)
- `doorReveal(door1El, door2El)` — doors materialize animation
- `sceneFade(outEl, inEl)` — cross-fade between scenes

**Step 7: Verify locally**

Run: `cd /Users/sathish.gangichetty/Documents/is-dev-a-simulation && python3 -m http.server 8080`
Open: `http://localhost:8080`
Expected: Dark screen with glowing grid lines, no errors in console.

**Step 8: Commit**

```bash
git add -A
git commit -m "scaffold: project structure, engine, animation helpers, dark cinematic CSS"
```

---

### Task 2: Act 1 — The Brief (cold open + door selection)

**Files:**
- Modify: `js/scenes.js` — add Act 1 scenes
- Modify: `js/engine.js` — wire up scene loading and choice handling
- Modify: `index.html` — if needed for structure

**Step 1: Define Act 1 scenes in scenes.js**

Three scenes:
1. `act1_opening` — The disarming questions ("You've shipped 200 projects...")
   - Lines typed one at a time with 3-second pauses between
   - Auto-advances after final line
2. `act1_scenario` — The CEO brief ("> SCENARIO LOADED...")
   - Terminal-style typing, faster pace
   - Shows "This experience takes about 8 minutes" at bottom
   - Auto-advances to door selection
3. `act1_doors` — Two doors materialize
   - Door 1: HUMAN CAPITAL
   - Door 2: HUMAN + AGENTIC CAPITAL
   - "You will play both paths" text underneath
   - Choice: picks which path to play first
   - On choice: store in gameState, transition to chosen Act 2

**Step 2: Implement scene loading in engine.js**

Wire `engine.load()` to:
- Clear scene container
- Run `onEnter` for new scene
- Type lines sequentially using `typeLines()`
- If scene has choices, present them after lines finish
- On choice, call `transition()` to next scene

**Step 3: Implement door animation**

Two styled divs that fade/scale in from nothing. Glow effect on hover. Click triggers choice.

**Step 4: Test locally**

Run server, load page. Should see:
- Dark screen → questions type out slowly → scenario loads → two doors appear → clicking a door stores the choice

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: Act 1 — cold open, scenario brief, door selection"
```

---

### Task 3: Act 2A — The Traditional Path (all 4 stages)

**Files:**
- Modify: `js/scenes.js` — add all traditional path scenes
- Modify: `css/main.css` — counter styling, choice result styling

**Step 1: Define Traditional Path scenes**

Scenes for each stage:
1. `trad_scoping_intro` — "You assemble the team..." + first choice
2. `trad_scoping_fasttrack` / `trad_scoping_thorough` — branched result text
3. `trad_scoping_converge` — "Requirements are final. (They are never final.)"
4. `trad_building_intro` — Architecture disagreements + second choice
5. `trad_building_inhouse` / `trad_building_thirdparty` — branched result text
6. `trad_building_converge` — Pipeline issues, notebook workaround, SI SOW
7. `trad_quality` — Code review delays, bugs, UAT rejection
8. `trad_delivery` — Ship (mostly), scorecard preview, CEO question

Each scene has appropriate `counters` updates (days, cost, meetings ticking up).

**Step 2: Implement HUD counters**

Top-right corner shows animated counters that update per-scene:
- Days elapsed (animated tick-up)
- Cost ($, animated)
- Meetings (#, animated)
- People (#, static for traditional = 6)

Use GSAP `counterTick()` to animate number changes between scenes.

**Step 3: Implement choice branching**

When a choice is made:
- Store choice in gameState
- Load the branch-specific scene
- After branch text plays, auto-advance to convergence scene

**Step 4: Implement path completion transition**

After `trad_delivery`, if this was first path:
- Show "That was one way. Ready to see another?"
- Door 2 materializes
- Clicking it loads Act 2B

If this was second path:
- Advance to Act 3 (The Reveal)

**Step 5: Test locally**

Play through the full traditional path. Both choice branches should work. Counters should animate up. Path should end at door prompt or reveal.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: Act 2A — full traditional path with choices, counters, branching"
```

---

### Task 4: Act 2B — The Augmented Path (all 4 stages)

**Files:**
- Modify: `js/scenes.js` — add all augmented path scenes
- Modify: `js/animations.js` — add terminal-specific animations (code streaming, agent reasoning)
- Modify: `css/main.css` — terminal styling, warm shift for quality gate, story drop styling

**Step 1: Define Augmented Path scenes**

1. `aug_scoping_intro` — "Same CEO. Same ask. Same data." + terminal opens
2. `aug_scoping_catalog` — Agent scans Unity Catalog (slow, deliberate typing showing reasoning)
3. `aug_scoping_choice` — Let agent pick stack vs specify
4. `aug_scoping_converge` — "Scoping complete. Hours elapsed: 2."
5. `aug_building_intro` — Auth handled, data access handled, agent building
6. `aug_building_flag` — Agent flags the 30-day vs 90-day lookback issue
7. `aug_building_storydrop` — "MEANWHILE at a consumer goods company..." (warm color shift)
8. `aug_building_stats` — Cost so far, lines generated, coverage
9. `aug_quality_intro` — Screen brightens. "The agent is done building. Now it's your turn."
10. `aug_quality_review` — Code review, human flags 7-day default issue, agent revises
11. `aug_quality_choice` — Approve vs request more changes
12. `aug_quality_uat` — UAT with business user, real-time additions
13. `aug_quality_tagline` — "The agent built it in 11 hours. You decided it was ready."
14. `aug_delivery` — Ship, MLflow/Gateway/UC traces, CEO has a good answer

**Step 2: Implement terminal animation style**

For augmented path scenes, text renders in a terminal-styled container:
- Darker inner box with slight border glow
- Monospace text, slightly smaller
- `>` prefix on lines
- Green/cyan accent for agent output
- Yellow/amber for warnings (⚠)
- White for human input

**Step 3: Implement the catalog scan linger**

The Unity Catalog scan scene types slowly — each line of the scan appears with deliberate pacing (500ms between lines). Schema discovery, permission checks, PII tagging. This should feel like watching something think.

**Step 4: Implement story drop scene transition**

When story drop triggers:
- Background color shifts from dark to slightly warm (GSAP `screenShift`)
- Different text styling (slightly different font weight, color)
- After story drop, shift back to dark and resume

**Step 5: Implement quality gate warm shift**

The big visual beat:
- Background transitions from dark (#0a0a0f) to warmer tone (#1a1520)
- Grid glow shifts from cyan to warm amber
- Text brightens
- Pace deliberately slows
- Human silhouette could be a simple CSS shape or just the text beat

**Step 6: Implement AI Gateway cost counter**

In augmented path, a secondary counter shows AI Gateway cost ticking up: $3... $7... $12... $31... $47. Uses GSAP counter animation, placed below the day/hour counter.

**Step 7: Test locally**

Play through the full augmented path. Verify:
- Terminal typing feels deliberate, not rushed
- Catalog scan lingers
- Story drop color shift works
- Quality gate brightening is noticeable
- Counters show hours (not days) and cost
- Tagline appears centered, larger

**Step 8: Commit**

```bash
git add -A
git commit -m "feat: Act 2B — full augmented path with terminal animations, story drop, quality gate"
```

---

## Phase 2: The Reveal + CTA

### Task 5: Act 3 — The Reveal (side-by-side scorecard)

**Files:**
- Modify: `js/scenes.js` — add reveal scenes
- Modify: `css/main.css` — scorecard table styling, animation classes
- Modify: `js/animations.js` — scorecard number animation

**Step 1: Define Reveal scenes**

1. `reveal_scorecard` — Side-by-side comparison table. Numbers animate up line by line.
2. `reveal_hidden` — "But here's what the scorecard doesn't show:" + org throughput section
3. `reveal_message` — "Nobody loses their job. The backlog loses its grip."

**Step 2: Implement scorecard layout**

Two-column layout, terminal-styled:
- Left: HUMAN CAPITAL ONLY
- Right: HUMAN + AGENTIC CAPITAL
- Rows: Requirements, Architecture, Development, Testing, Deployment, UAT, Total Time, Total Cost, People, Meetings, Audit Trail, Test Coverage, CEO Confidence
- Each row's numbers animate in sequence (staggered GSAP timeline)
- 5 seconds of silence after all numbers settle

**Step 3: Implement the "hidden scorecard"**

After the beat:
- New rows fade in below: Projects shipped, Org throughput, Backlog cleared
- These fade in slower, more deliberately
- Culminates in the tagline

**Step 4: Test locally**

The scorecard should feel dramatic — numbers ticking up, staggered reveals, the contrast doing the emotional work.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: Act 3 — side-by-side scorecard with animated reveals"
```

---

### Task 6: Act 3.5 + CTA — Day Two epilogue and calls to action

**Files:**
- Modify: `js/scenes.js` — add epilogue and CTA scenes
- Modify: `css/main.css` — CTA terminal command styling

**Step 1: Define Day Two scenes**

1. `epilogue_intro` — "Day 1 was impressive. But you've been here before."
2. `epilogue_day30` — Schema change, lineage, migration, zero downtime
3. `epilogue_day90` — Model drift, MLflow monitoring, retrain
4. `epilogue_day365` — Mobile version, same agent, ship in a day
5. `epilogue_close` — "Development isn't a simulation. But it doesn't have to feel like one."

**Step 2: Define CTA scene**

`cta_screen`:
- 5 seconds of silence after epilogue
- Three terminal-command-styled options materialize:
  - `$ see-it-live` → link (configurable)
  - `$ try-it-yourself` → link (configurable)
  - `$ share` → triggers share dialog or mailto with pre-written subject
- Small text at bottom: "Built on Databricks Apps..."

**Step 3: Define replay prompt scene**

`replay_prompt`:
- If only one path played: "Play the other? The contrast is the point."
- If both played: "Different choices. Same structural constraints..."

**Step 4: Implement CTA interactions**

- `see-it-live` and `try-it-yourself` open links in new tab
- `share` creates a mailto link with pre-written subject and body
- Each CTA click tracked in gameState

**Step 5: Test full playthrough**

Play from start through both paths, reveal, epilogue, CTA. Full 8-minute experience.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: Day Two epilogue, CTA screen, replay prompt — full experience complete"
```

---

## Phase 3: Polish + Analytics Prep

### Task 7: Animation polish + audio

**Files:**
- Modify: `js/animations.js` — refine timings
- Modify: `css/main.css` — responsive tweaks, presentation mode
- Create: `js/audio.js` — ambient sound (optional)

**Step 1: Timing pass**

Play through entire experience and tune:
- Typing speeds (opening questions slower, terminal faster)
- Pause durations between scenes
- Counter animation speeds
- Choice button appearance timing
- Scorecard stagger timing

**Step 2: Responsive / presentation mode**

- Optimize for 16:9 landscape (the EBC projector)
- Ensure text is large enough to read from 20 feet
- Hide mobile-unfriendly elements on small screens
- Add keyboard navigation (Enter = advance, 1/2 = choose option)

**Step 3: Ambient audio (optional)**

Low, subtle ambient hum that:
- Plays on first interaction (browser autoplay policy)
- Shifts tone on quality gate (warmer)
- Fades out on CTA

If this adds complexity, skip it. Visual-only is fine for MVP.

**Step 4: Commit**

```bash
git add -A
git commit -m "polish: animation timing, presentation mode, keyboard nav"
```

---

### Task 8: Analytics tracking (local-first, Lakebase-ready)

**Files:**
- Create: `js/analytics.js` — event tracking module
- Modify: `js/engine.js` — integrate analytics calls

**Step 1: Create analytics module**

```js
// js/analytics.js
// Stores events locally. When backend is configured, POSTs to /session and /event.
// Falls back gracefully if no backend.

class Analytics {
  constructor(backendUrl = null) { ... }
  async startSession(accountTag, industryTag) { ... }
  trackEvent(type, data) { ... }
  async flush() { ... }  // batch POST events
}
```

Event types to track:
- `session_start` — with account_tag, industry_tag from URL params
- `door_picked` — which door, timestamp
- `choice_made` — which stage, which option, timestamp
- `story_viewed` — which story drop
- `quality_gate_reached` — timestamp
- `reveal_reached` — timestamp
- `cta_clicked` — which CTA
- `replay_started` — timestamp
- `session_end` — total time, paths completed

**Step 2: Integrate with engine**

Add `engine.analytics` instance. Call `trackEvent()` at each key moment. Read `?account=` and `?industry=` from URL params.

**Step 3: Local storage fallback**

Store events in `localStorage` as JSON array. Display a debug panel (hidden, toggled with `?debug=true`) showing tracked events.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: analytics tracking module — local-first, Lakebase-ready"
```

---

### Task 9: URL personalization + story drop modularity

**Files:**
- Create: `js/stories.js` — modular story drop definitions
- Modify: `js/scenes.js` — load story drop dynamically based on URL param
- Modify: `js/engine.js` — read URL params on init

**Step 1: Create story drop definitions**

```js
// js/stories.js
export const storyDrops = {
  cpg: {
    title: "MEANWHILE — at a consumer goods company...",
    lines: [...],  // supply chain visibility story
  },
  insurance: {
    title: "MEANWHILE — at an insurance company...",
    lines: [...],  // claims triage story
  },
  healthcare: {
    title: "MEANWHILE — at a hospital network...",
    lines: [...],  // patient readmission story
  },
  retail: {
    title: "MEANWHILE — at a retail chain...",
    lines: [...],  // demand forecasting story
  },
  default: { ... }  // generic "at a Fortune 500 company"
};
```

**Step 2: URL param reading**

On init, read:
- `?account=church-dwight` → stored in analytics, optionally injected into narrative
- `?industry=cpg` → selects story drop
- `?debug=true` → shows analytics debug panel

**Step 3: Dynamic story drop loading**

In `aug_building_storydrop` scene, load the story drop matching `industry` param. Fallback to `default`.

**Step 4: Test with different URL params**

- `http://localhost:8080/?industry=cpg` → CPG story
- `http://localhost:8080/?industry=healthcare` → healthcare story
- `http://localhost:8080/?account=church-dwight&industry=cpg` → CPG with account tag

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: URL personalization, modular story drops by industry"
```

---

## Phase 4: Backend (when Lakebase credentials arrive)

### Task 10: Lakebase schema + FastAPI backend

**Deferred until credentials provided.** Plan:

- Create `backend/` directory
- FastAPI app with two endpoints: `POST /session`, `POST /event`
- Lakebase connection via psycopg2 / asyncpg
- Create tables per design doc schema
- Wire analytics.js to POST to backend
- Dockerfile for deployment (Modal or Cloud Run)

---

## Verification Checklist

After all tasks complete, the full experience should:

- [ ] Load on dark screen with glowing grid
- [ ] Type opening questions with appropriate pauses
- [ ] Present two doors with glow hover effect
- [ ] Play through traditional path with 2 choices, counter animations
- [ ] Transition to second path after first completes
- [ ] Play through augmented path with terminal styling, catalog scan linger
- [ ] Show story drop with warm color shift
- [ ] Quality gate: screen brightens, pace slows, human review beats
- [ ] Scorecard: side-by-side numbers animate up staggered
- [ ] Hidden scorecard fades in ("Nobody loses their job")
- [ ] Day Two epilogue: Day 30/90/365
- [ ] CTA screen with three terminal-command options
- [ ] Replay prompt based on paths completed
- [ ] Keyboard navigation works (Enter, 1, 2)
- [ ] URL params personalize story drops
- [ ] Analytics events tracked locally
- [ ] Looks great on 16:9 projector
- [ ] Total experience ~8 minutes
