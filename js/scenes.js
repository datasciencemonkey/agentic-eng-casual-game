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

};
