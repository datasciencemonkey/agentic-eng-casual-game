/* ============================================================
   scenes.js — Scene definitions for "Is Dev a Simulation?"
   ============================================================ */

import { typeLines, doorReveal } from './animations.js';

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

};
