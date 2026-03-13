/* ============================================================
   scenes.js — Scene definitions for "Is Dev a Simulation?"
   ============================================================ */

import { typeLines, doorReveal, screenShift, staggerReveal, fadeIn } from './animations.js';

export const scenes = {

  /* -------------------------------------------------------
     Act 1, Scene 1 — Cold open: four slow-burn questions
     ------------------------------------------------------- */
  act1_opening: {
    id: 'act1_opening',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: [
      { text: "You've shipped 200 projects.", pause: 3000, charsPerSec: 25 },
      { text: "How many shipped the way you planned?", pause: 3000, charsPerSec: 25 },
      { text: "How many shipped on time?", pause: 2000, charsPerSec: 25 },
      { text: "You already know the answer.", pause: 2000, charsPerSec: 25 },
    ],
    next: 'act1_scenario',
  },

  /* -------------------------------------------------------
     Act 1, Scene 2 — The scenario brief (terminal block)
     ------------------------------------------------------- */
  act1_scenario: {
    id: 'act1_scenario',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: null,
    choices: null,
    next: 'act1_doors',
    pause: 2000,

    async onEnter(engine) {
      // Create a terminal block container
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      // Type the scenario lines inside the terminal block
      const scenarioLines = [
        { text: 'SCENARIO LOADED.', pause: 800 },
        { text: 'Your CEO walks out of a board meeting.', pause: 800 },
        { text: 'She wants a customer-facing insights app.', pause: 800 },
        { text: 'Connected to your data lake. Governed. In production.', pause: 800 },
        { text: '"How fast can we move?"', pause: 1200 },
      ];

      await typeLines(block, scenarioLines, 40, 800);

      // Add the time hint below the terminal block
      const hint = document.createElement('div');
      hint.className = 'time-hint';
      hint.textContent = 'This experience takes about 8 minutes.';
      engine.sceneEl.appendChild(hint);
      hint.style.opacity = '0';
      gsap.to(hint, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    },
  },

  /* -------------------------------------------------------
     Act 1, Scene 3 — Door selection (custom UI)
     ------------------------------------------------------- */
  act1_doors: {
    id: 'act1_doors',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // Build the doors container
      const container = document.createElement('div');
      container.className = 'doors-container';

      // Left door — traditional path
      const leftDoor = document.createElement('div');
      leftDoor.className = 'door';
      leftDoor.innerHTML =
        '<div class="door-title">[ HUMAN CAPITAL ]</div>' +
        '<div class="door-subtitle">Hire smart. Plan well. Execute.</div>';

      // Right door — augmented path
      const rightDoor = document.createElement('div');
      rightDoor.className = 'door';
      rightDoor.innerHTML =
        '<div class="door-title">[ HUMAN + AGENTIC CAPITAL ]</div>' +
        '<div class="door-subtitle">Hire smart. Amplify with agents. Ship.</div>';

      container.appendChild(leftDoor);
      container.appendChild(rightDoor);
      engine.sceneEl.appendChild(container);

      // Hint text below the doors
      const hint = document.createElement('div');
      hint.className = 'doors-hint';
      hint.textContent = 'You will play both paths.';
      engine.sceneEl.appendChild(hint);
      hint.style.opacity = '0';

      // Animate doors in
      await doorReveal(container);

      // Fade in the hint
      gsap.to(hint, { opacity: 1, duration: 0.6, ease: 'power2.out' });

      // Click handlers
      leftDoor.addEventListener('click', () => {
        engine.gameState.firstPath = 'traditional';
        engine.trackEvent('door_chosen', { path: 'traditional' });
        engine.loadScene('trad_scoping_intro');
      });

      rightDoor.addEventListener('click', () => {
        engine.gameState.firstPath = 'augmented';
        engine.trackEvent('door_chosen', { path: 'augmented' });
        engine.loadScene('aug_scoping_intro');
      });
    },
  },

  /* =============================================================
     ACT 2A — THE TRADITIONAL PATH
     ============================================================= */

  /* -------------------------------------------------------
     Stage 1: Scoping — Intro (Day 1)
     ------------------------------------------------------- */
  trad_scoping_intro: {
    id: 'trad_scoping_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 0, cost: 0, meetings: 0, people: 6 },
    lines: [
      { text: 'You assemble the team.', pause: 800 },
      { text: '1 PM. 2 backend devs. 1 frontend dev. 1 data engineer. 1 QA.', pause: 800 },
      { text: 'Six calendars. One shared goal. Zero shared context.', pause: 1200 },
      { text: 'First available slot for a kickoff? Next Thursday.', pause: 1000 },
    ],
    choices: [
      {
        id: 'fast_track',
        label: 'Fast-track: Compress discovery into one all-day session',
        next: 'trad_scoping_fasttrack',
      },
      {
        id: 'thorough',
        label: 'Thorough: Three rounds of stakeholder interviews over two weeks',
        next: 'trad_scoping_thorough',
      },
    ],
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Fast-track branch
     ------------------------------------------------------- */
  trad_scoping_fasttrack: {
    id: 'trad_scoping_fasttrack',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 9, cost: 15000, meetings: 4, people: 6 },
    lines: [
      { text: 'The all-day session surfaces 14 requirements.', pause: 800 },
      { text: 'By Friday, three stakeholders email addendums.', pause: 800 },
      { text: 'The requirements doc is now 23 pages.', pause: 800 },
      { text: 'Nobody agrees on priority.', pause: 1000 },
      { text: 'Days elapsed: 9. Meetings: 4. Slack threads: 31.', pause: 800 },
    ],
    next: 'trad_scoping_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Thorough branch
     ------------------------------------------------------- */
  trad_scoping_thorough: {
    id: 'trad_scoping_thorough',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 21, cost: 35000, meetings: 11, people: 6 },
    lines: [
      { text: 'Stakeholder interviews reveal conflicting priorities.', pause: 800 },
      { text: 'Sales wants real-time. Finance wants batch. Legal wants audit logs on everything.', pause: 800 },
      { text: 'You schedule an alignment meeting. Then another.', pause: 1000 },
      { text: 'Days elapsed: 21. Meetings: 11. Slack threads: 58.', pause: 800 },
    ],
    next: 'trad_scoping_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Converge
     ------------------------------------------------------- */
  trad_scoping_converge: {
    id: 'trad_scoping_converge',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Requirements are "final."', pause: 1200 },
      { text: '(They are never final.)', pause: 800 },
    ],
    next: 'trad_building_intro',
    pause: 2000,
  },

  /* -------------------------------------------------------
     Stage 2: Building — Intro
     ------------------------------------------------------- */
  trad_building_intro: {
    id: 'trad_building_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Architecture review: 3 weeks.', pause: 800 },
      { text: 'Two senior engineers disagree on microservices vs. monolith.', pause: 800 },
      { text: 'A compromise is reached. It satisfies nobody.', pause: 1200 },
    ],
    choices: [
      {
        id: 'auth_inhouse',
        label: 'Build auth in-house \u2014 your security team insists',
        next: 'trad_building_inhouse',
      },
      {
        id: 'auth_thirdparty',
        label: 'Use a third-party auth provider \u2014 faster, but another vendor',
        next: 'trad_building_thirdparty',
      },
    ],
  },

  /* -------------------------------------------------------
     Stage 2: Building — In-house auth branch
     ------------------------------------------------------- */
  trad_building_inhouse: {
    id: 'trad_building_inhouse',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 60, cost: 120000, meetings: 15, people: 6 },
    lines: [
      { text: 'Auth takes 6 weeks. Your security team reviews it twice.', pause: 800 },
      { text: 'They find 3 vulnerabilities. Back to dev.', pause: 800 },
      { text: 'The frontend team has been idle for a month.', pause: 1000 },
    ],
    next: 'trad_building_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 2: Building — Third-party auth branch
     ------------------------------------------------------- */
  trad_building_thirdparty: {
    id: 'trad_building_thirdparty',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 55, cost: 110000, meetings: 14, people: 6 },
    lines: [
      { text: 'Procurement takes 4 weeks. Legal reviews the DPA.', pause: 800 },
      { text: 'Integration takes 2 weeks. Your security team still reviews it.', pause: 800 },
      { text: 'They find 1 vulnerability in the integration layer. Back to dev.', pause: 1000 },
    ],
    next: 'trad_building_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 2: Building — Converge (pipeline, notebook, SOW)
     ------------------------------------------------------- */
  trad_building_converge: {
    id: 'trad_building_converge',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 95, cost: 250000, meetings: 18, people: 6 },
    lines: [
      { text: 'The data engineer finishes the pipeline.', pause: 800 },
      { text: 'It works on the test dataset. Production data is 40x larger.', pause: 800 },
      { text: 'Performance tuning: 3 more weeks.', pause: 1000 },
      { text: 'Someone built a workaround in a notebook.', pause: 800 },
      { text: 'It works. Nobody knows how. Everyone depends on it.', pause: 1200 },
      { text: 'An SI sends a revised SOW. +$140K. +8 weeks.', pause: 800 },
      { text: 'You absorb it. What choice do you have?', pause: 1000 },
    ],
    next: 'trad_quality',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate (Day 96–130)
     ------------------------------------------------------- */
  trad_quality: {
    id: 'trad_quality',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 130, cost: 340000, meetings: 21, people: 6 },
    lines: [
      { text: 'Code review begins.', pause: 800 },
      { text: 'Reviewer 1 is on PTO. Reviewer 2 has 47 open PRs.', pause: 800 },
      { text: 'Review takes 3 weeks.', pause: 1000 },
      { text: 'QA finds 22 bugs.', pause: 800 },
      { text: '8 are critical. 6 are "cosmetic." 8 are "works as designed"', pause: 800 },
      { text: 'but nobody designed it that way.', pause: 1200 },
      { text: 'UAT with business users.', pause: 800 },
      { text: '"This isn\'t what we asked for."', pause: 800 },
      { text: '"Actually, it is. But what you asked for isn\'t what you needed."', pause: 1000 },
      { text: 'Back to Stage 2. Two more sprints.', pause: 800 },
    ],
    next: 'trad_delivery',
    pause: 2000,
  },

  /* -------------------------------------------------------
     Stage 4: Delivery (Day 147)
     ------------------------------------------------------- */
  trad_delivery: {
    id: 'trad_delivery',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 147, cost: 380000, meetings: 23, people: 6 },
    lines: [
      { text: 'It ships. Mostly.', pause: 1000 },
      { text: 'The dashboard loads in 11 seconds. The SLA was 3.', pause: 800 },
      { text: 'Two of six features are descoped.', pause: 800 },
      { text: 'The audit trail has gaps nobody wants to discuss.', pause: 1200 },
      { text: 'Total: 6 people. 23 meetings. 147 days.', pause: 800 },
      { text: 'Fully loaded cost: $380,000.', pause: 800 },
      { text: 'The CEO asks: "Why did this take 5 months?"', pause: 1000 },
      { text: 'Nobody has a good answer.', pause: 1200 },
    ],
    next: (state) => {
      state.pathsCompleted.push('traditional');
      if (state.pathsCompleted.length === 1) {
        return 'trad_transition';
      }
      return 'reveal_scorecard';
    },
    pause: 2000,
  },

  /* -------------------------------------------------------
     Transition — "That was one way."
     ------------------------------------------------------- */
  trad_transition: {
    id: 'trad_transition',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'That was one way.', pause: 1500 },
      { text: 'Ready to see another?', pause: 800 },
    ],
    next: 'act1_doors_return',
    pause: 2000,
  },

  /* -------------------------------------------------------
     Return to doors — show only the path not yet played
     ------------------------------------------------------- */
  act1_doors_return: {
    id: 'act1_doors_return',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      const container = document.createElement('div');
      container.className = 'doors-container';

      const door = document.createElement('div');
      door.className = 'door';

      if (engine.gameState.firstPath === 'traditional') {
        // They played traditional — show augmented door
        door.innerHTML =
          '<div class="door-title">[ HUMAN + AGENTIC CAPITAL ]</div>' +
          '<div class="door-subtitle">Hire smart. Amplify with agents. Ship.</div>';
        door.addEventListener('click', () => {
          engine.trackEvent('door_chosen', { path: 'augmented' });
          engine.loadScene('aug_scoping_intro');
        });
      } else {
        // They played augmented — show traditional door
        door.innerHTML =
          '<div class="door-title">[ HUMAN CAPITAL ]</div>' +
          '<div class="door-subtitle">Hire smart. Plan well. Execute.</div>';
        door.addEventListener('click', () => {
          engine.trackEvent('door_chosen', { path: 'traditional' });
          engine.loadScene('trad_scoping_intro');
        });
      }

      container.appendChild(door);
      engine.sceneEl.appendChild(container);

      // Animate the single door in with a scale reveal
      gsap.set(door, { scaleX: 0, transformOrigin: 'center center' });
      await new Promise((resolve) => {
        gsap.to(door, {
          scaleX: 1,
          duration: 0.8,
          ease: 'back.out(1.2)',
          onComplete: resolve,
        });
      });
    },
  },

  /* =============================================================
     ACT 2B — THE AUGMENTED PATH
     ============================================================= */

  /* -------------------------------------------------------
     Stage 1: Scoping — Intro
     ------------------------------------------------------- */
  aug_scoping_intro: {
    id: 'aug_scoping_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Same CEO. Same ask. Same data.', pause: 1500, charsPerSec: 25 },
      { text: 'Different approach.', pause: 2000, charsPerSec: 25 },
      { text: 'You open a terminal. One person. One agent.', pause: 1200, charsPerSec: 25 },
    ],
    next: 'aug_scoping_catalog',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Unity Catalog Scan (KEY MOMENT)
     ------------------------------------------------------- */
  aug_scoping_catalog: {
    id: 'aug_scoping_catalog',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 1, cost: 5, meetings: 0, people: 1, tokenCost: 5 },
    lines: null,
    choices: null,
    next: 'aug_scoping_choice',
    pause: 1500,

    async onEnter(engine) {
      // The human prompt
      const promptBlock = document.createElement('div');
      promptBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(promptBlock);

      await typeLines(promptBlock, [
        {
          text: '"Build a customer insights app. Connect to the data lake. Serve it on Databricks Apps. Ship it governed."',
          class: 'human',
          pause: 1500,
          charsPerSec: 35,
        },
      ], 35, 1500);

      // The catalog scan — slow, deliberate
      const catalogBlock = document.createElement('div');
      catalogBlock.className = 'terminal-block catalog-scan';
      engine.sceneEl.appendChild(catalogBlock);

      await typeLines(catalogBlock, [
        { text: 'Scanning Unity Catalog...', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: 'Found schema: customer_360', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: '  - customer_metrics (42 columns, daily refresh)', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: '  - churn_predictions (ML model output, updated hourly)', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: '  - purchase_history (3.2B rows, partitioned by date)', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: 'Checking permissions... \u2713 read access via data_analyst role', class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: "Column 'email' tagged PII \u2014 will use masked view", class: 'agent', pause: 1200, charsPerSec: 30 },
        { text: "Column 'ssn' tagged RESTRICTED \u2014 excluded", class: 'agent', pause: 1500, charsPerSec: 30 },
      ], 30, 1200);

      // Agent asks about churn view
      const dialogBlock = document.createElement('div');
      dialogBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(dialogBlock);

      await typeLines(dialogBlock, [
        { text: 'I found churn predictions alongside purchase history.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Should the app include a churn risk view?', class: 'agent', pause: 1500, charsPerSec: 35 },
        { text: '"Yes. But filter to accounts over $50K ARR."', class: 'human', pause: 1000, charsPerSec: 35 },
        { text: 'Understood. Adding ARR filter to churn view.', class: 'agent', pause: 800, charsPerSec: 35 },
      ], 35, 800);
    },
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Tech stack choice
     ------------------------------------------------------- */
  aug_scoping_choice: {
    id: 'aug_scoping_choice',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: [
      {
        id: 'agent_pick',
        label: 'Let the agent pick the tech stack',
        next: 'aug_scoping_agentpick',
      },
      {
        id: 'specify',
        label: 'Specify: FastAPI + React',
        next: 'aug_scoping_specify',
      },
    ],
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Agent picks stack
     ------------------------------------------------------- */
  aug_scoping_agentpick: {
    id: 'aug_scoping_agentpick',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Agent chose: FastAPI + React.', class: 'agent', pause: 800, charsPerSec: 35 },
      { text: 'FastAPI for type-safe API layer, React for interactive dashboards.', class: 'agent', pause: 800, charsPerSec: 35 },
      { text: 'Both deploy natively on Databricks Apps with zero auth config.', class: 'agent', pause: 1000, charsPerSec: 35 },
    ],
    next: 'aug_scoping_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — You specify stack
     ------------------------------------------------------- */
  aug_scoping_specify: {
    id: 'aug_scoping_specify',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Agent confirms: FastAPI + React.', class: 'agent', pause: 800, charsPerSec: 35 },
      { text: 'Good choice. Both deploy natively on Databricks Apps', class: 'agent', pause: 800, charsPerSec: 35 },
      { text: 'with zero auth config.', class: 'agent', pause: 1000, charsPerSec: 35 },
    ],
    next: 'aug_scoping_converge',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 1: Scoping — Converge
     ------------------------------------------------------- */
  aug_scoping_converge: {
    id: 'aug_scoping_converge',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 2, cost: 8, meetings: 0, people: 1, tokenCost: 8 },
    lines: [
      { text: 'Scoping complete.', pause: 800, charsPerSec: 30 },
      { text: 'Hours elapsed: 2. Meetings: 0.', pause: 800, charsPerSec: 30 },
      { text: 'Every decision logged in MLflow.', pause: 1200, charsPerSec: 30 },
    ],
    next: 'aug_building_intro',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Stage 2: Building — Intro (auth, data, agent builds)
     ------------------------------------------------------- */
  aug_building_intro: {
    id: 'aug_building_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 5, cost: 20, meetings: 0, people: 1, tokenCost: 20 },
    lines: null,
    choices: null,
    next: 'aug_building_flag',
    pause: 1500,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'Auth? Databricks Apps handles it. SSO out of the box.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'No procurement. No DPA. No security review of a third-party vendor.', class: 'agent', pause: 1000, charsPerSec: 35 },
      ], 35, 800);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'Data access? Unity Catalog.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Same governance your data team already configured.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: "The agent doesn't bypass policy. It operates within it.", class: 'agent', pause: 1200, charsPerSec: 35 },
      ], 35, 800);

      const block3 = document.createElement('div');
      block3.className = 'terminal-block';
      engine.sceneEl.appendChild(block3);

      await typeLines(block3, [
        { text: 'The agent builds the API layer.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Then the frontend. Then the tests.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: "You're reading the diffs as they come in.", pause: 1000, charsPerSec: 35 },
      ], 35, 800);

      // AI Gateway cost ticker
      const ticker = document.createElement('div');
      ticker.className = 'cost-ticker';
      ticker.textContent = 'AI Gateway: $3';
      engine.sceneEl.appendChild(ticker);
      gsap.set(ticker, { opacity: 0 });
      gsap.to(ticker, { opacity: 1, duration: 0.4 });

      const costs = [3, 7, 12];
      for (const c of costs) {
        ticker.textContent = `AI Gateway: $${c}`;
        await engine.wait(1200);
      }
    },
  },

  /* -------------------------------------------------------
     Stage 2: Building — Agent flags lookback issue
     ------------------------------------------------------- */
  aug_building_flag: {
    id: 'aug_building_flag',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_building_storydrop',
    pause: 1500,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        {
          text: '\u26a0 Agent flagged an issue:',
          class: 'warning',
          pause: 1200,
          charsPerSec: 30,
        },
        {
          text: 'The churn_predictions table has a 30-day lookback window.',
          class: 'agent',
          pause: 1000,
          charsPerSec: 30,
        },
        {
          text: 'But purchase_history suggests a 90-day sales cycle',
          class: 'agent',
          pause: 800,
          charsPerSec: 30,
        },
        {
          text: 'for accounts over $50K. Using 30-day lookback may',
          class: 'agent',
          pause: 800,
          charsPerSec: 30,
        },
        {
          text: 'undercount at-risk accounts by ~40%.',
          class: 'agent',
          pause: 1500,
          charsPerSec: 30,
        },
        {
          text: 'Extend lookback to 90 days for the filtered ARR segment. Shall I proceed?',
          class: 'agent',
          pause: 1500,
          charsPerSec: 30,
        },
        {
          text: '"Yes. Good catch."',
          class: 'human',
          pause: 1000,
          charsPerSec: 30,
        },
      ], 30, 1000);
    },
  },

  /* -------------------------------------------------------
     Stage 2: Building — THE STORY DROP
     ------------------------------------------------------- */
  aug_building_storydrop: {
    id: 'aug_building_storydrop',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_building_stats',
    pause: 3000,

    async onEnter(engine) {
      // Shift to warm palette
      await screenShift('#0a0a0f', '#1a1520', 1.5);

      const container = document.createElement('div');
      container.className = 'story-drop-container';
      engine.sceneEl.appendChild(container);
      engine.sceneEl.classList.add('story-drop');

      await typeLines(container, [
        { text: 'MEANWHILE \u2014 at a consumer goods company...', pause: 1500, charsPerSec: 30 },
        { text: '', pause: 500 },
        { text: 'A data analyst \u2014 not a developer \u2014 needed a', pause: 800, charsPerSec: 30 },
        { text: "supply chain visibility app.", pause: 800, charsPerSec: 30 },
        { text: "Three data sources. Three different teams' spreadsheets.", pause: 800, charsPerSec: 30 },
        { text: 'An SI quoted 6 months and $400K.', pause: 1500, charsPerSec: 30 },
        { text: '', pause: 500 },
        { text: 'She opened a terminal on Databricks Apps.', pause: 800, charsPerSec: 30 },
        { text: 'Unity Catalog already governed the data.', pause: 800, charsPerSec: 30 },
        { text: 'The agent bridged the silos in hours.', pause: 800, charsPerSec: 30 },
        { text: 'She reviewed every line. Pushed back twice.', pause: 800, charsPerSec: 30 },
        { text: 'Shipped it in a day.', pause: 1500, charsPerSec: 30 },
        { text: '', pause: 500 },
        { text: "It's still running in production.", pause: 2000, charsPerSec: 25 },
      ], 30, 800);

      // Pause to let it sink in
      await engine.wait(3000);

      // Shift back to dark
      engine.sceneEl.classList.remove('story-drop');
      await screenShift('#1a1520', '#0a0a0f', 1.5);
    },
  },

  /* -------------------------------------------------------
     Stage 2: Building — Stats (AI Gateway cost, lines, coverage)
     ------------------------------------------------------- */
  aug_building_stats: {
    id: 'aug_building_stats',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 8, cost: 31, meetings: 0, people: 1, tokenCost: 31 },
    lines: [
      { text: 'AI Gateway cost so far: $31.', pause: 800, charsPerSec: 35 },
      { text: 'Lines of code generated: 4,200.', pause: 800, charsPerSec: 35 },
      { text: 'Lines reviewed by you: 4,200.', pause: 800, charsPerSec: 35 },
      { text: 'Test coverage: 94%.', pause: 1200, charsPerSec: 35 },
    ],
    next: 'aug_quality_intro',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — Intro (THE QUALITY GATE MOMENT)
     ------------------------------------------------------- */
  aug_quality_intro: {
    id: 'aug_quality_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_quality_review',
    pause: 2000,

    async onEnter(engine) {
      // Slow warm shift
      await screenShift('#0a0a0f', '#1a1520', 2.0);

      // Shift grid overlay glow to amber
      const app = document.getElementById('app');
      app.classList.add('quality-gate-active');

      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'The agent is done building.', pause: 2000, charsPerSec: 25 },
        { text: "Now it's your turn.", pause: 1500, charsPerSec: 25 },
      ], 25, 1500);
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — Code review
     ------------------------------------------------------- */
  aug_quality_review: {
    id: 'aug_quality_review',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_quality_choice',
    pause: 1200,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'You open the diff. 4,200 lines across 23 files.', pause: 800, charsPerSec: 35 },
        { text: 'The agent annotates its reasoning for each major decision:', class: 'agent', pause: 1000, charsPerSec: 35 },
        { text: '  - "Used connection pooling (max 20) to stay within warehouse concurrency limits"', class: 'agent', pause: 800, charsPerSec: 30 },
        { text: '  - "Added retry logic for transient API failures with exponential backoff"', class: 'agent', pause: 800, charsPerSec: 30 },
        { text: '  - "Masked PII columns per Unity Catalog tags before rendering in frontend"', class: 'agent', pause: 1200, charsPerSec: 30 },
      ], 30, 800);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'You flag something:', pause: 1000, charsPerSec: 35 },
        { text: '"The dashboard defaults to a 7-day view.', class: 'human', pause: 800, charsPerSec: 35 },
        { text: 'Our business users think in monthly cycles.', class: 'human', pause: 800, charsPerSec: 35 },
        { text: 'Default to 30 days. Add a quarterly toggle."', class: 'human', pause: 1200, charsPerSec: 35 },
        { text: '', pause: 500 },
        { text: 'Agent revises. 4 minutes. Done.', class: 'agent', pause: 1000, charsPerSec: 35 },
      ], 35, 800);
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — Choice
     ------------------------------------------------------- */
  aug_quality_choice: {
    id: 'aug_quality_choice',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: [
      {
        id: 'approve',
        label: 'Approve and proceed to UAT',
        next: 'aug_quality_uat',
      },
      {
        id: 'more_changes',
        label: "Request more changes \u2014 the color scheme doesn't match brand guidelines",
        next: 'aug_quality_morechanges',
      },
    ],
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — More changes branch
     ------------------------------------------------------- */
  aug_quality_morechanges: {
    id: 'aug_quality_morechanges',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: '"Use our brand palette. Primary: #1B3A5C. Accent: #E87722."', class: 'human', pause: 1000, charsPerSec: 35 },
      { text: 'Agent updates all component styles. 2 minutes.', class: 'agent', pause: 800, charsPerSec: 35 },
      { text: 'You review. Approve.', pause: 1000, charsPerSec: 35 },
    ],
    next: 'aug_quality_uat',
    pause: 1200,
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — UAT with business user
     ------------------------------------------------------- */
  aug_quality_uat: {
    id: 'aug_quality_uat',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_quality_tagline',
    pause: 1500,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'You walk a business user through the app.', pause: 800, charsPerSec: 35 },
        { text: 'Live data. Real dashboards. Their actual customers.', pause: 1200, charsPerSec: 35 },
      ], 35, 800);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: '"Can you add a filter for region?"', class: 'human', pause: 1000, charsPerSec: 35 },
        { text: 'You tell the agent. Done in 4 minutes.', class: 'agent', pause: 1200, charsPerSec: 35 },
      ], 35, 800);

      const block3 = document.createElement('div');
      block3.className = 'terminal-block';
      engine.sceneEl.appendChild(block3);

      await typeLines(block3, [
        { text: '"What about an export to PDF for the board deck?"', class: 'human', pause: 1000, charsPerSec: 35 },
        { text: 'Agent adds it. 6 minutes. Including print-friendly styling.', class: 'agent', pause: 1500, charsPerSec: 35 },
      ], 35, 800);

      const block4 = document.createElement('div');
      block4.className = 'terminal-block';
      engine.sceneEl.appendChild(block4);

      await typeLines(block4, [
        { text: 'The business user says:', pause: 800, charsPerSec: 35 },
        { text: '"This is exactly what we asked for."', pause: 1500, charsPerSec: 30 },
        { text: '', pause: 500 },
        { text: '(Because you were in the room when they asked,', pause: 800, charsPerSec: 30 },
        { text: ' and in the terminal when it was built.)', pause: 1200, charsPerSec: 30 },
      ], 30, 800);
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — THE TAGLINE
     ------------------------------------------------------- */
  aug_quality_tagline: {
    id: 'aug_quality_tagline',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: 'aug_delivery',
    pause: 3000,

    async onEnter(engine) {
      // Clear the scene for the tagline
      engine.sceneEl.innerHTML = '';

      const container = document.createElement('div');
      container.className = 'tagline-container';
      engine.sceneEl.appendChild(container);

      const line1 = document.createElement('div');
      line1.className = 'tagline-line';
      line1.textContent = 'The agent built it in 11 hours.';
      container.appendChild(line1);

      const line2 = document.createElement('div');
      line2.className = 'tagline-line';
      line2.textContent = 'You decided it was ready.';
      container.appendChild(line2);

      // Stagger reveal each line with dramatic fade + scale
      await engine.wait(500);
      await new Promise((resolve) => {
        gsap.to(line1, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.0,
          ease: 'power3.out',
          onComplete: resolve,
        });
      });

      await engine.wait(1500);

      await new Promise((resolve) => {
        gsap.to(line2, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.0,
          ease: 'power3.out',
          onComplete: resolve,
        });
      });
    },
  },

  /* -------------------------------------------------------
     Stage 4: Delivery — Ship, MLflow, AI Gateway, CEO answer
     ------------------------------------------------------- */
  aug_delivery: {
    id: 'aug_delivery',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 12, cost: 47, meetings: 0, people: 1, tokenCost: 47 },
    lines: null,
    choices: null,
    next: (state) => {
      state.pathsCompleted.push('augmented');
      if (state.pathsCompleted.length === 1) {
        return 'aug_transition';
      }
      return 'reveal_scorecard';
    },
    pause: 2000,

    async onEnter(engine) {
      // Remove quality gate warm state
      const app = document.getElementById('app');
      app.classList.remove('quality-gate-active');

      // Shift back to dark cinematic
      await screenShift('#1a1520', '#0a0a0f', 1.5);

      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'It ships. All of it.', pause: 1000, charsPerSec: 30 },
        { text: 'Dashboard loads in 800ms.', pause: 800, charsPerSec: 35 },
        { text: 'All six features. Plus two the business user added in UAT.', pause: 1200, charsPerSec: 35 },
      ], 35, 800);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'MLflow traced every agent action.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'AI Gateway tracked every token: $47.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Unity Catalog logged every data access.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Databricks Apps handled auth, hosting, and SSL.', class: 'agent', pause: 1200, charsPerSec: 35 },
      ], 35, 800);

      const block3 = document.createElement('div');
      block3.className = 'terminal-block';
      engine.sceneEl.appendChild(block3);

      await typeLines(block3, [
        { text: 'The CEO asks: "How did this take one day?"', pause: 1200, charsPerSec: 30 },
        { text: 'You open the MLflow experiment.', pause: 800, charsPerSec: 30 },
        { text: 'You show her every decision, every review, every cost.', pause: 800, charsPerSec: 30 },
        { text: 'She can audit the entire build in 20 minutes.', pause: 1500, charsPerSec: 30 },
        { text: '', pause: 500 },
        { text: 'You have a very good answer.', pause: 1500, charsPerSec: 25 },
      ], 30, 800);
    },
  },

  /* -------------------------------------------------------
     Transition — "That was one way."
     ------------------------------------------------------- */
  aug_transition: {
    id: 'aug_transition',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'That was one way.', pause: 1500, charsPerSec: 25 },
      { text: 'Ready to see the other?', pause: 800, charsPerSec: 25 },
    ],
    next: 'act1_doors_return',
    pause: 2000,
  },

};
