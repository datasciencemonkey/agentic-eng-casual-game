/* ============================================================
   scenes.js — Scene definitions for "Agentic Engineering P2P"
   ============================================================ */

import { typeLines, typewriter, doorReveal, screenShift, staggerReveal, fadeIn, fadeOut, counterTick } from './animations.js';

/* -------------------------------------------------------
   Helper: build and display a single code-review card,
   wait for the player to APPROVE or FLAG, animate resolve,
   and return the decision string ('approve' | 'flag').
   ------------------------------------------------------- */
function _showReviewCard(engine, card) {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'review-card';
    engine.sceneEl.appendChild(el);

    // Header
    const header = document.createElement('div');
    header.className = 'review-card-header';
    header.textContent = `Review item ${card.index} of 2`;
    el.appendChild(header);

    // Separator
    const sep = document.createElement('div');
    sep.className = 'review-card-separator';
    el.appendChild(sep);

    // Decision title
    const decision = document.createElement('div');
    decision.className = 'review-card-decision';
    decision.textContent = `Agent's decision: ${card.title}`;
    el.appendChild(decision);

    // Code block
    const code = document.createElement('div');
    code.className = 'review-card-code';
    code.textContent = card.code;
    el.appendChild(code);

    // Reasoning
    const reasoning = document.createElement('div');
    reasoning.className = 'review-card-reasoning';
    reasoning.textContent = `Reasoning: "${card.reasoning}"`;
    el.appendChild(reasoning);

    // Action buttons row
    const actions = document.createElement('div');
    actions.className = 'review-card-actions';
    el.appendChild(actions);

    const approveBtn = document.createElement('button');
    approveBtn.className = 'review-btn approve';
    approveBtn.textContent = 'APPROVE';
    actions.appendChild(approveBtn);

    const flagBtn = document.createElement('button');
    flagBtn.className = 'review-btn flag';
    flagBtn.textContent = 'FLAG FOR REVISION';
    actions.appendChild(flagBtn);

    // Keyboard hint
    const keyHint = document.createElement('span');
    keyHint.className = 'review-key-hint';
    keyHint.textContent = '[A] Approve  [F] Flag';
    actions.appendChild(keyHint);

    // Fade card in with GSAP
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: 'power2.out',
    });

    // Handle resolution
    function resolveCard(choice) {
      approveBtn.disabled = true;
      flagBtn.disabled = true;
      approveBtn.removeEventListener('click', onApprove);
      flagBtn.removeEventListener('click', onFlag);
      document.removeEventListener('keydown', onKey);

      const isFlagged = choice === 'flag';
      el.classList.add('resolved');
      if (isFlagged) el.classList.add('flagged');

      // Result icon
      const icon = document.createElement('div');
      icon.style.cssText = `font-size: 0.8rem; margin-top: 8px; font-weight: 600; color: ${isFlagged ? 'var(--warning)' : 'var(--terminal-green)'}; letter-spacing: 0.05em;`;
      icon.textContent = isFlagged ? 'FLAGGED FOR REVISION' : 'APPROVED';
      el.appendChild(icon);

      // Animate card to resolved (collapse height)
      gsap.to(el, {
        opacity: 0.35,
        height: 40,
        padding: '8px 24px',
        overflow: 'hidden',
        marginBottom: 4,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete: () => resolve(choice),
      });
    }

    function onApprove() { resolveCard('approve'); }
    function onFlag() { resolveCard('flag'); }
    function onKey(e) {
      const k = e.key.toLowerCase();
      if (k === 'a') { e.preventDefault(); resolveCard('approve'); }
      if (k === 'f') { e.preventDefault(); resolveCard('flag'); }
    }

    approveBtn.addEventListener('click', onApprove);
    flagBtn.addEventListener('click', onFlag);
    document.addEventListener('keydown', onKey);
  });
}

export const scenes = {

  /* -------------------------------------------------------
     Title Card — branding intro before cold open
     ------------------------------------------------------- */
  title_card: {
    id: 'title_card',
    chapter: null, // no chapter display for title
    lines: null,
    choices: null,
    next: 'act1_opening',
    pause: 3000,
    async onEnter(engine) {
      // Hide HUD for title card
      engine.progressEl.textContent = '';
      engine.countersEl.innerHTML = '';

      const container = document.createElement('div');
      container.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;text-align:center;';

      const title = document.createElement('div');
      title.className = 'game-title';
      title.textContent = 'AGENTIC ENGINEERING P2P';
      container.appendChild(title);

      const subtitle = document.createElement('div');
      subtitle.className = 'game-subtitle';
      subtitle.textContent = 'How Agentic Engineering is Changing Application Development';
      container.appendChild(subtitle);

      engine.sceneEl.appendChild(container);

      // Animate in
      gsap.fromTo(title, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' });
      await new Promise(r => setTimeout(r, 600));
      gsap.fromTo(subtitle, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' });
    }
  },

  /* -------------------------------------------------------
     Act 1, Scene 1 — Cold open: four slow-burn questions
     ------------------------------------------------------- */
  act1_opening: {
    id: 'act1_opening',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: [
      { text: "You've shipped 200 projects.", pause: 2500, charsPerSec: 30 },
      { text: "How many shipped on time?", pause: 2000, charsPerSec: 30 },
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
    next: 'act1_estimate',
    pause: 1500,

    async onEnter(engine) {
      // Create a terminal block container
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      // Type the scenario lines inside the terminal block
      const scenarioLines = [
        { text: 'SCENARIO LOADED.', pause: 800 },
        { text: 'Your CEO walks out of a board meeting.', pause: 800 },
        { text: 'She wants a customer insights app for your B2B partners.', pause: 800 },
        { text: 'Connected to your data lake. Governed. In production.', pause: 800 },
        { text: '"How fast can we move?"', pause: 1200 },
      ];

      await typeLines(block, scenarioLines, 40, 800);

      // Add the time hint below the terminal block
      const hint = document.createElement('div');
      hint.className = 'time-hint';
      hint.textContent = 'This takes about 5 minutes per path.';
      engine.sceneEl.appendChild(hint);
      hint.style.opacity = '0';
      gsap.to(hint, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    },
  },

  /* -------------------------------------------------------
     Act 1, Scene 2b — Estimation Bet (before door selection)
     ------------------------------------------------------- */
  act1_estimate: {
    id: 'act1_estimate',
    chapter: 1,
    chapterTitle: 'The Brief',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // Type the question
      await typeLines(engine.sceneEl, [
        { text: 'How long would this take your team today? Lock in your estimate.', pause: 800, charsPerSec: 30 },
      ], 30, 800);

      // Build estimate buttons in the choices container
      const estimates = [
        { id: '3_months', label: '3 months', days: 90, cost: 180000 },
        { id: '6_months', label: '6 months', days: 180, cost: 380000 },
        { id: '1_year', label: 'A year', days: 365, cost: 750000 },
      ];

      engine.choicesEl.innerHTML = '';
      engine.orbWaiting();
      estimates.forEach((est, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = est.label;

        const hint = document.createElement('span');
        hint.className = 'key-hint';
        hint.textContent = ` [${idx + 1}]`;
        btn.appendChild(hint);

        btn.addEventListener('click', async () => {
          // Disable all buttons
          engine.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
            b.disabled = true;
          });
          engine._activeChoices = null;
          engine.orbFlash();

          // Store estimate on gameState
          engine.gameState.playerEstimate = {
            label: est.label,
            days: est.days,
            cost: est.cost,
          };

          engine.trackEvent('estimate_made', { estimate: est.label });

          // Type "Noted." with a pause
          const notedEl = document.createElement('div');
          notedEl.className = 'terminal-line';
          engine.sceneEl.appendChild(notedEl);
          gsap.set(notedEl, { opacity: 1 });
          await typewriter(notedEl, 'Logged. We\'ll come back to that.', 30);

          await engine.wait(1000);

          engine.loadScene('act1_doors');
        });

        engine.choicesEl.appendChild(btn);
      });

      // Enable keyboard selection for 3 choices
      engine._activeChoices = {
        choices: estimates,
        resolve: async (est) => {
          engine.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
            b.disabled = true;
          });
          engine.orbFlash();

          engine.gameState.playerEstimate = {
            label: est.label,
            days: est.days,
            cost: est.cost,
          };

          engine.trackEvent('estimate_made', { estimate: est.label });

          const notedEl = document.createElement('div');
          notedEl.className = 'terminal-line';
          engine.sceneEl.appendChild(notedEl);
          gsap.set(notedEl, { opacity: 1 });
          await typewriter(notedEl, 'Logged. We\'ll come back to that.', 30);

          await engine.wait(1000);

          engine.loadScene('act1_doors');
        },
      };

      await fadeIn(engine.choicesEl);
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
        '<div class="door-subtitle">Hire smart. Plan hard. Hope it ships.</div>';

      // Right door — augmented path
      const rightDoor = document.createElement('div');
      rightDoor.className = 'door';
      rightDoor.innerHTML =
        '<div class="door-title">[ HUMAN + AGENTIC CAPITAL ]</div>' +
        '<div class="door-subtitle">Hire smart. Amplify with agents. Ship today.</div>';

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

      // Orb enters waiting state for door selection
      engine.orbWaiting();

      // Click handlers
      leftDoor.addEventListener('click', () => {
        engine.audio.playClick();
        engine.orbFlash();
        engine.gameState.firstPath = 'traditional';
        engine.trackEvent('door_chosen', { path: 'traditional' });
        engine.loadScene('trad_scoping_intro');
      });

      rightDoor.addEventListener('click', () => {
        engine.audio.playClick();
        engine.orbFlash();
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
    lines: null,
    choices: null,

    async onEnter(engine) {
      // --- 1. Type the intro lines ---
      const introLines = [
        { text: 'You assemble the team.', pause: 600 },
        { text: '1 PM. 2 backend devs. 1 frontend dev. 1 data engineer. 1 QA.', pause: 600 },
        { text: 'Six calendars. One shared goal. Zero shared context.', pause: 800 },
        { text: 'First available slot for a kickoff? Next Thursday.', pause: 600 },
      ];

      engine._typingActive = true;
      engine._skipTyping = false;
      await typeLines(engine.sceneEl, introLines, 40, 800, () => engine._skipTyping);
      engine._typingActive = false;
      engine._skipTyping = false;

      // --- 2. Build the calendar grid ---
      const schedule = {
        people: ['PM', 'BE-1', 'BE-2', 'FE', 'DE', 'QA'],
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        // true = occupied, false = free
        grid: [
          [true,  true,  true,  false, true ],
          [true,  false, true,  false, true ],
          [false, true,  true,  false, true ],
          [true,  true,  false, false, true ],
          [true,  true,  true,  false, false],
          [true,  false, true,  false, true ],
        ],
        labels: [
          ['Sprint Plan', '1:1s',     'Sprint',  '',  'Retro'],
          ['Code Rev',    '',         'Deploy',  '',  'Sprint'],
          ['',            'Design',   'Sprint',  '',  'Code Rev'],
          ['Standup',     'Sprint',   '',        '',  'Design'],
          ['Pipeline',    'Pipeline', 'Sprint',  '',  ''],
          ['Testing',     '',         'Testing', '',  'Sprint'],
        ],
      };

      const gridEl = document.createElement('div');
      gridEl.className = 'calendar-grid';
      gridEl.style.opacity = '0';

      // Top-left corner (empty)
      const corner = document.createElement('div');
      corner.className = 'cal-corner';
      gridEl.appendChild(corner);

      // Column headers (day names) — clickable
      const headerEls = [];
      schedule.days.forEach((day) => {
        const hdr = document.createElement('div');
        hdr.className = 'cal-header';
        hdr.textContent = day;
        hdr.dataset.day = day;
        gridEl.appendChild(hdr);
        headerEls.push(hdr);
      });

      // Build rows: label + 5 cells per person
      const cellsByCol = [[], [], [], [], []]; // indexed by day column
      schedule.people.forEach((person, pIdx) => {
        // Row label
        const label = document.createElement('div');
        label.className = 'cal-label';
        label.textContent = person;
        gridEl.appendChild(label);

        // Cells
        schedule.days.forEach((day, dIdx) => {
          const cell = document.createElement('div');
          const occupied = schedule.grid[pIdx][dIdx];
          cell.className = 'cal-cell ' + (occupied ? 'cal-occupied' : 'cal-free');
          cell.textContent = occupied ? schedule.labels[pIdx][dIdx] : 'FREE';
          cell.dataset.day = day;
          cell.dataset.occupied = occupied ? '1' : '0';
          gridEl.appendChild(cell);
          cellsByCol[dIdx].push(cell);
        });
      });

      engine.sceneEl.appendChild(gridEl);

      // Hint text
      const hintEl = document.createElement('div');
      hintEl.className = 'cal-hint-text';
      hintEl.textContent = 'Click a day to schedule the kickoff.';
      engine.sceneEl.appendChild(hintEl);

      // Attempts counter
      const attemptsEl = document.createElement('div');
      attemptsEl.className = 'cal-attempts';
      attemptsEl.textContent = '';
      engine.sceneEl.appendChild(attemptsEl);

      // Fade the grid in
      await fadeIn(gridEl);

      // Orb: waiting for calendar selection
      engine.orbWaiting();

      // --- 3. Wait for the player to find Thursday ---
      let attempts = 0;

      await new Promise((resolve) => {
        headerEls.forEach((hdr, dIdx) => {
          hdr.addEventListener('click', () => {
            const day = hdr.dataset.day;
            const colCells = cellsByCol[dIdx];

            if (day === 'Thu') {
              // --- Success ---
              engine.audio.playSuccess();
              engine.orbFlash();
              colCells.forEach((c) => {
                c.classList.add('selected');
                c.classList.remove('hint-pulse');
              });
              hdr.style.color = 'var(--terminal-green)';
              hdr.style.fontWeight = '700';

              engine.gameState.calendarAttempts = attempts;
              engine.trackEvent('calendar_attempts', { attempts });

              // Type success message
              const msgEl = document.createElement('div');
              msgEl.className = 'terminal-line';
              engine.sceneEl.appendChild(msgEl);
              gsap.set(msgEl, { opacity: 1 });
              typewriter(msgEl, 'Thursday it is. Only slot that works.', 40).then(() => {
                engine.wait(800).then(resolve);
              });
            } else {
              // --- Fail: flash occupied cells ---
              engine.audio.playReject();
              attempts++;
              attemptsEl.textContent = 'Scheduling attempts: ' + attempts;

              colCells.forEach((c) => {
                if (c.dataset.occupied === '1') {
                  c.classList.remove('flash-red');
                  // Force reflow to restart animation
                  void c.offsetWidth;
                  c.classList.add('flash-red');
                  c.addEventListener('animationend', () => {
                    c.classList.remove('flash-red');
                  }, { once: true });
                }
              });

              // After 3 failed attempts, hint at Thursday
              if (attempts >= 3) {
                cellsByCol[3].forEach((c) => {
                  if (c.dataset.occupied === '0') {
                    c.classList.add('hint-pulse');
                  }
                });
              }
            }
          });
        });
      });

      // --- 4. Fade out the grid, present choice buttons ---
      await fadeOut(gridEl, 0.5);
      gridEl.remove();
      attemptsEl.remove();

      // Build choice buttons manually (like the door scene)
      const choices = [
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
      ];

      engine.choicesEl.innerHTML = '';
      engine.orbWaiting();

      const choicePromise = new Promise((resolve) => {
        engine._activeChoices = { choices, resolve: (choice) => {
          engine._activeChoices = null;
          engine.orbFlash();
          resolve(choice);
        }};

        choices.forEach((choice, idx) => {
          const btn = document.createElement('button');
          btn.className = 'choice-btn';
          btn.textContent = choice.label;

          const hint = document.createElement('span');
          hint.className = 'key-hint';
          hint.textContent = ` [${idx + 1}]`;
          btn.appendChild(hint);

          btn.addEventListener('click', () => {
            engine.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
              b.disabled = true;
            });
            engine._activeChoices = null;
            engine.orbFlash();
            resolve(choice);
          });

          engine.choicesEl.appendChild(btn);
        });

        fadeIn(engine.choicesEl);
      });

      const chosen = await choicePromise;
      engine.gameState.choices['trad_scoping_intro'] = chosen.id;
      engine.trackEvent('choice_made', { scene: 'trad_scoping_intro', choice: chosen.id });
      await engine.loadScene(chosen.next);
    },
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
      { text: 'Requirements are "final."', pause: 800 },
      { text: '(They never are.)', class: 'red-shade', pause: 1500 },
    ],
    next: 'trad_building_intro',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Stage 2: Building — Intro
     ------------------------------------------------------- */
  trad_building_intro: {
    id: 'trad_building_intro',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'Your team starts building.', pause: 600 },
      { text: 'But first: authentication.', pause: 600 },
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
    lines: (gameState) => {
      const base = [];

      // Consequence echo: reference the scoping choice
      const scopeChoice = gameState.choices?.trad_scoping_intro;
      if (scopeChoice === 'fast_track') {
        base.push({ text: 'The three stakeholder addendums from Week 1? Two of them just became P0 bugs.', class: 'echo warning', pause: 600 });
      } else if (scopeChoice === 'thorough') {
        base.push({ text: 'The 58 Slack threads from discovery? Someone archived the channel. Three decisions are now untraceable.', class: 'echo warning', pause: 600 });
      }

      base.push(
        { text: 'The data pipeline works on test data. Production is 40x larger.', pause: 600 },
        { text: 'An SI sends a revised SOW. +$140K. +8 weeks.', pause: 600 },
      );

      return base;
    },
    next: 'trad_quality',
    pause: 1000,
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate (Day 96–130)
     ------------------------------------------------------- */
  trad_quality: {
    id: 'trad_quality',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { days: 130, cost: 340000, meetings: 21, people: 6 },
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // --- Intro typing ---
      const introLines = [
        { text: 'Code review begins. Reviewer 1 is on PTO. Reviewer 2 has 47 open PRs.', pause: 1000 },
        { text: 'Review takes 3 weeks.', pause: 1000 },
        { text: 'QA finds 22 bugs. Here are 4 that need your call:', pause: 1200 },
      ];
      await typeLines(engine.sceneEl, introLines, 40, 800, () => engine._skipTyping);

      // --- Bug data ---
      const bugs = [
        { severity: 'critical', desc: 'Auth tokens don\u2019t expire after logout', fixCost: 4 },
        { severity: 'critical', desc: 'Dashboard shows wrong customer for cached sessions', fixCost: 3 },
        { severity: 'unclear',  desc: '\u201CTotal revenue\u201D includes canceled orders', fixCost: 2 },
        { severity: 'critical', desc: 'PII visible in server error logs', fixCost: 3 },
      ];

      let fixed = 0;
      let shipped = 0;
      let daysAdded = 0;
      let resolved = 0;

      // --- Counters ---
      const countersDiv = document.createElement('div');
      countersDiv.className = 'bug-counters';
      countersDiv.innerHTML =
        '<span class="bug-counter-days">Days added: <strong id="bug-days">0</strong></span>' +
        '<span class="bug-counter-risk">Risk flags: <strong id="bug-risk">0</strong></span>';
      engine.sceneEl.appendChild(countersDiv);

      // --- Inbox container ---
      const inbox = document.createElement('div');
      inbox.className = 'bug-inbox';
      engine.sceneEl.appendChild(inbox);

      // Build rows
      bugs.forEach((bug, i) => {
        const row = document.createElement('div');
        row.className = 'bug-row';
        row.dataset.index = i;

        row.innerHTML =
          `<span class="bug-severity ${bug.severity}">${bug.severity}</span>` +
          `<span class="bug-desc">${bug.desc}</span>` +
          `<span class="bug-actions">` +
            `<button class="bug-btn fix" data-action="fix" data-index="${i}">Fix (+${bug.fixCost}d)</button>` +
            `<button class="bug-btn ship" data-action="ship" data-index="${i}">Ship It</button>` +
          `</span>`;

        inbox.appendChild(row);
      });

      // Stagger-reveal rows
      const rows = inbox.querySelectorAll('.bug-row');
      gsap.set(rows, { opacity: 0, y: 12 });
      await staggerReveal(rows, 0.1);

      // Orb: waiting for bug triage
      engine.orbWaiting();

      // --- Delegated click handler ---
      const allResolved = new Promise((resolveAll) => {
        inbox.addEventListener('click', (e) => {
          const btn = e.target.closest('.bug-btn');
          if (!btn || btn.disabled) return;

          const idx = Number(btn.dataset.index);
          const action = btn.dataset.action;
          const row = inbox.querySelector(`.bug-row[data-index="${idx}"]`);

          // Disable both buttons in this row
          row.querySelectorAll('.bug-btn').forEach(b => { b.disabled = true; });

          // Mark row resolved
          row.classList.add('resolved');

          // Update counters
          if (action === 'fix') {
            fixed++;
            daysAdded += bugs[idx].fixCost;
            const daysEl = document.getElementById('bug-days');
            counterTick(daysEl, daysAdded - bugs[idx].fixCost, daysAdded, 0.6);
          } else {
            shipped++;
            const riskEl = document.getElementById('bug-risk');
            counterTick(riskEl, shipped - 1, shipped, 0.6);
          }

          resolved++;
          if (resolved === bugs.length) {
            engine.orbFlash();
            resolveAll();
          }
        });
      });

      // Wait for all 6 bugs to be triaged
      await allResolved;
      await engine.wait(800);

      // --- Outcome ---
      let outcomeText;
      if (fixed >= 3) {
        outcomeText = 'Responsible choice. Two more sprints added. The PM estimates 3 more weeks.';
      } else if (shipped >= 3) {
        outcomeText = 'Bold call. You ship on time. Legal calls on Day 3 about the auth tokens.';
      } else {
        outcomeText = 'Compromise. Some bugs ship, some get fixed. Nobody\u2019s fully happy.';
      }

      const outLines = [
        { text: outcomeText, pause: 1000 },
        { text: 'UAT with business users. \u201CThis isn\u2019t what we asked for.\u201D', pause: 800 },
      ];
      await typeLines(engine.sceneEl, outLines, 40, 800, () => engine._skipTyping);

      // --- Store results ---
      engine.gameState.bugTriage = { fixed, shipped, daysAdded };
      engine.trackEvent('bug_triage', { fixed, shipped, daysAdded });

      await engine.wait(1500);
      engine.loadScene('trad_delivery');
    },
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
      return 'reveal_pregap';
    },
    pause: 1500,
  },

  /* -------------------------------------------------------
     Transition — "That was one way."
     ------------------------------------------------------- */
  trad_transition: {
    id: 'trad_transition',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: [
      { text: 'That was one way.', pause: 1000 },
      { text: 'Ready to see another?', pause: 600 },
    ],
    next: 'act1_doors_return',
    pause: 1500,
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
          '<div class="door-subtitle">Hire smart. Amplify with agents. Ship today.</div>';
        door.addEventListener('click', () => {
          engine.audio.playClick();
          engine.orbFlash();
          engine.trackEvent('door_chosen', { path: 'augmented' });
          engine.loadScene('aug_scoping_intro');
        });
      } else {
        // They played augmented — show traditional door
        door.innerHTML =
          '<div class="door-title">[ HUMAN CAPITAL ]</div>' +
          '<div class="door-subtitle">Hire smart. Plan hard. Hope it ships.</div>';
        door.addEventListener('click', () => {
          engine.audio.playClick();
          engine.orbFlash();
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

      // Orb: waiting for door selection
      engine.orbWaiting();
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
      { text: 'Same CEO. Same ask. Same data.', pause: 1000, charsPerSec: 25 },
      { text: 'Different toolchain.', pause: 1500, charsPerSec: 25 },
      { text: 'You open a terminal. One engineer. One agent.', pause: 800, charsPerSec: 25 },
    ],
    next: 'aug_scoping_catalog',
    pause: 1000,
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
    pause: 1000,

    async onEnter(engine) {
      // The human prompt
      const promptBlock = document.createElement('div');
      promptBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(promptBlock);

      await typeLines(promptBlock, [
        {
          text: '"Build a customer insights app. Connect to the data lake. Serve it on Databricks Apps. Ship it governed."',
          class: 'human',
          pause: 1000,
          charsPerSec: 35,
        },
      ], 35, 1000);

      // The catalog scan — slow, deliberate
      const catalogBlock = document.createElement('div');
      catalogBlock.className = 'terminal-block catalog-scan';
      engine.sceneEl.appendChild(catalogBlock);

      await typeLines(catalogBlock, [
        { text: 'Scanning Unity Catalog...', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: 'Found schema: customer_360', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: '  - customer_metrics (42 columns, daily refresh)', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: '  - churn_predictions (ML model output, updated hourly)', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: '  - purchase_history (3.2B rows, partitioned by date)', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: 'Checking permissions... \u2713 read access via data_analyst role', class: 'agent', pause: 800, charsPerSec: 40 },
        { text: "Column 'email' tagged PII \u2014 will use masked view", class: 'agent', pause: 800, charsPerSec: 40 },
      ], 40, 800);

      // Agent asks about churn view
      const dialogBlock = document.createElement('div');
      dialogBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(dialogBlock);

      await typeLines(dialogBlock, [
        { text: 'I found churn predictions alongside purchase history.', class: 'agent', pause: 800, charsPerSec: 35 },
        { text: 'Should the app include a churn risk view?', class: 'agent', pause: 1000, charsPerSec: 35 },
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
    pause: 800,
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
    pause: 800,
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
      { text: 'Scoping complete.', pause: 600, charsPerSec: 30 },
      { text: 'Hours elapsed: 2. Meetings: 0.', pause: 600, charsPerSec: 30 },
      { text: 'Every decision logged in MLflow.', pause: 800, charsPerSec: 30 },
    ],
    next: 'aug_building_intro',
    pause: 1000,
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
    pause: 1000,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'Auth? Databricks Apps handles it. SSO out of the box.', class: 'agent', pause: 600, charsPerSec: 35 },
        { text: 'No procurement. No DPA. No security review of a third-party vendor.', class: 'agent', pause: 600, charsPerSec: 35 },
      ], 35, 600);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'Data access? Unity Catalog.', class: 'agent', pause: 600, charsPerSec: 35 },
        { text: 'Same governance your data team already configured.', class: 'agent', pause: 600, charsPerSec: 35 },
        { text: "The agent doesn't bypass policy. It operates within it.", class: 'agent', pause: 800, charsPerSec: 35 },
      ], 35, 600);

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
    next: 'aug_building_stats',
    pause: 1000,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        {
          text: '\u26a0 Agent flagged an issue:',
          class: 'warning',
          pause: 800,
          charsPerSec: 30,
        },
        {
          text: 'The churn_predictions table has a 30-day lookback window.',
          class: 'agent',
          pause: 800,
          charsPerSec: 30,
        },
        {
          text: 'But purchase_history suggests a 90-day sales cycle',
          class: 'agent',
          pause: 600,
          charsPerSec: 30,
        },
        {
          text: 'for accounts over $50K. Using 30-day lookback may',
          class: 'agent',
          pause: 600,
          charsPerSec: 30,
        },
        {
          text: 'undercount at-risk accounts by ~40%.',
          class: 'agent',
          pause: 1000,
          charsPerSec: 30,
        },
        {
          text: 'Extend lookback to 90 days for the filtered ARR segment. Shall I proceed?',
          class: 'agent',
          pause: 1000,
          charsPerSec: 30,
        },
        {
          text: '"Yes. Good catch."',
          class: 'human',
          pause: 800,
          charsPerSec: 30,
        },
      ], 30, 800);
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
    lines: (gameState) => {
      const base = [];

      // Consequence echo: reference the tech stack choice
      const stackChoice = gameState.choices?.aug_scoping_choice;
      if (stackChoice === 'agent_pick') {
        base.push({ text: 'Agent chose FastAPI because your existing data lake connectors are Python-native \u2014 saved 2 days of SDK integration.', class: 'echo agent', pause: 1200, charsPerSec: 35 });
      } else if (stackChoice === 'specify') {
        base.push({ text: 'Your FastAPI choice aligned with the SDK ecosystem. Zero compatibility friction.', class: 'echo agent', pause: 1200, charsPerSec: 35 });
      }

      base.push(
        { text: 'AI Gateway cost so far: $31.', pause: 800, charsPerSec: 35 },
        { text: 'Lines of code generated: 4,200.', pause: 800, charsPerSec: 35 },
        { text: 'Lines reviewed by you: 4,200.', pause: 800, charsPerSec: 35 },
        { text: 'Test coverage: 94%.', pause: 1200, charsPerSec: 35 },
      );

      return base;
    },
    next: 'aug_quality_intro',
    pause: 1000,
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
    pause: 1500,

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
        { text: 'The agent is done building.', pause: 1500, charsPerSec: 25 },
        { text: "Now it's your turn.", pause: 1000, charsPerSec: 25 },
      ], 25, 1000);
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — Interactive Code Review
     ------------------------------------------------------- */
  aug_quality_review: {
    id: 'aug_quality_review',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // --- Intro text ---
      const introBlock = document.createElement('div');
      introBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(introBlock);

      await typeLines(introBlock, [
        { text: 'You open the diff. 4,200 lines across 23 files.', pause: 1200, charsPerSec: 35 },
        { text: 'The agent highlights 2 decisions for your review:', class: 'agent', pause: 800, charsPerSec: 35 },
      ], 35, 800);

      // --- Review card data ---
      const cards = [
        {
          index: 1,
          title: 'Connection pooling (max 20)',
          code: "pool = create_pool(\n    max_connections=20,\n    timeout=30\n)",
          reasoning: 'Stays within warehouse concurrency limits. Prevents connection exhaustion under parallel query load.',
          correctAction: 'approve',
        },
        {
          index: 2,
          title: 'Default dashboard view window',
          code: "const DEFAULT_RANGE = '7d';\nconst dateFilter = getRange(DEFAULT_RANGE);",
          reasoning: 'Set to 7-day window for fast initial load. Reduces query scan to most recent partition.',
          correctAction: 'flag',
        },
      ];

      const decisions = [];

      // Orb: waiting for code review decisions
      engine.orbWaiting();

      // --- Show cards one at a time ---
      for (const card of cards) {
        const decision = await _showReviewCard(engine, card);
        decisions.push(decision);
        engine.trackEvent('code_review', { card: card.index, decision });
      }

      // Orb: all reviews done
      engine.orbFlash();

      // --- Outcome text (inline, not in a separate terminal block) ---
      await engine.wait(600);

      const caughtBug = decisions[1] === 'flag';
      engine.gameState.caughtDateBug = caughtBug;
      engine.gameState.reviewDecisions = decisions;

      if (caughtBug) {
        await typeLines(engine.sceneEl, [
          { text: 'Good catch. Your business users think in monthly cycles.', pause: 1000, charsPerSec: 35 },
          { text: 'Default changed to 30 days. Quarterly toggle added.', class: 'agent', pause: 800, charsPerSec: 35 },
          { text: 'Agent revised. 4 minutes.', class: 'agent', pause: 1200, charsPerSec: 35 },
        ], 35, 800);
      } else {
        await typeLines(engine.sceneEl, [
          { text: 'All approved. The agent proceeds.', pause: 1000, charsPerSec: 40 },
          { text: '(A month later, the business team asks why the default shows one week.)', pause: 1000, charsPerSec: 40 },
          { text: 'Agent revised. 4 minutes.', class: 'agent', pause: 800, charsPerSec: 40 },
        ], 35, 800);
      }

      // Advance to stamp scene
      await engine.wait(1000);
      await engine.loadScene('aug_quality_stamp');
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — Approval Stamp
     ------------------------------------------------------- */
  aug_quality_stamp: {
    id: 'aug_quality_stamp',
    chapter: 2,
    chapterTitle: 'The Build',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // Build stamp UI
      const container = document.createElement('div');
      container.className = 'stamp-container';
      engine.sceneEl.appendChild(container);

      const stampBtn = document.createElement('button');
      stampBtn.className = 'stamp-btn';
      stampBtn.textContent = 'APPROVED';
      container.appendChild(stampBtn);

      const hint = document.createElement('div');
      hint.className = 'stamp-hint';
      hint.textContent = 'Click to certify this build for UAT';
      container.appendChild(hint);

      // Fade in the stamp container
      await new Promise((resolve) => {
        gsap.to(container, {
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          onComplete: resolve,
        });
      });

      // Orb: waiting for stamp
      engine.orbWaiting();

      // Wait for click or Enter key
      await new Promise((resolve) => {
        function onStamp() {
          stampBtn.removeEventListener('click', onStamp);
          document.removeEventListener('keydown', onKey);
          resolve();
        }
        function onKey(e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onStamp();
          }
        }
        stampBtn.addEventListener('click', onStamp);
        document.addEventListener('keydown', onKey);
      });

      // --- Stamp "thud" animation + sound ---
      engine.orbFlash();
      engine.audio.playStampThud();
      stampBtn.classList.add('stamped');
      stampBtn.style.cursor = 'default';
      hint.style.display = 'none';

      // Scale thud: 1.2 -> 1.0 with bounce
      await new Promise((resolve) => {
        gsap.fromTo(stampBtn,
          { scale: 1.2 },
          {
            scale: 1.0,
            duration: 0.5,
            ease: 'back.out(2)',
            onComplete: resolve,
          }
        );
      });

      // Flash pulse on border
      await new Promise((resolve) => {
        gsap.fromTo(stampBtn,
          { boxShadow: '0 0 60px rgba(76, 175, 80, 0.7), inset 0 0 40px rgba(76, 175, 80, 0.15)' },
          {
            boxShadow: '0 0 40px rgba(76, 175, 80, 0.4)',
            duration: 0.8,
            ease: 'power2.out',
            onComplete: resolve,
          }
        );
      });

      // Show CERTIFIED text below
      const certified = document.createElement('div');
      certified.style.cssText = 'font-size: 0.85rem; color: var(--terminal-green); letter-spacing: 0.1em; text-transform: uppercase; margin-top: 16px; font-weight: 600; opacity: 0;';
      certified.textContent = 'CERTIFIED';
      container.appendChild(certified);

      await new Promise((resolve) => {
        gsap.to(certified, {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          onComplete: resolve,
        });
      });

      // Type the closing line
      await engine.wait(800);
      const closingBlock = document.createElement('div');
      closingBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(closingBlock);

      await typeLines(closingBlock, [
        { text: 'The agent built it. You decided it was ready.', pause: 1500, charsPerSec: 30 },
      ], 30, 800);

      engine.trackEvent('stamp_certified', {
        caughtDateBug: engine.gameState.caughtDateBug,
      });

      // Advance to UAT
      await engine.loadScene('aug_quality_uat');
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — UAT with business user
     ------------------------------------------------------- */
  aug_quality_uat: {
    id: 'aug_quality_uat',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 10, cost: 40, meetings: 0, people: 1, tokenCost: 40 },
    lines: null,
    choices: null,
    next: 'aug_quality_tagline',
    pause: 1000,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'You walk a business user through the app.', pause: 600, charsPerSec: 35 },
        { text: 'Live data. Real dashboards. Their actual customers.', pause: 800, charsPerSec: 35 },
      ], 35, 600);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: '"Can you add a filter for region?"', class: 'human', pause: 800, charsPerSec: 35 },
        { text: 'You tell the agent. Done in 4 minutes.', class: 'agent', pause: 800, charsPerSec: 35 },
      ], 35, 600);

      const block3 = document.createElement('div');
      block3.className = 'terminal-block';
      engine.sceneEl.appendChild(block3);

      await typeLines(block3, [
        { text: '"What about an export to PDF for the board deck?"', class: 'human', pause: 800, charsPerSec: 35 },
        { text: 'Agent adds it. 6 minutes. Including print-friendly styling.', class: 'agent', pause: 1000, charsPerSec: 35 },
      ], 35, 600);

      const block4 = document.createElement('div');
      block4.className = 'terminal-block';
      engine.sceneEl.appendChild(block4);

      await typeLines(block4, [
        { text: 'The business user says:', pause: 600, charsPerSec: 35 },
        { text: '"This is exactly what we asked for."', pause: 1000, charsPerSec: 30 },
        { text: '', pause: 400 },
        { text: '(Because you were in the room when they asked,', pause: 600, charsPerSec: 30 },
        { text: ' and in the terminal when it was built.)', pause: 800, charsPerSec: 30 },
      ], 30, 600);
    },
  },

  /* -------------------------------------------------------
     Stage 3: Quality Gate — THE TAGLINE
     ------------------------------------------------------- */
  aug_quality_tagline: {
    id: 'aug_quality_tagline',
    chapter: 2,
    chapterTitle: 'The Build',
    counters: { hours: 11, cost: 44, meetings: 0, people: 1, tokenCost: 44 },
    lines: null,
    choices: null,
    next: 'aug_delivery',
    pause: 2000,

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
      return 'reveal_pregap';
    },
    pause: 1500,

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
        { text: 'It ships. All of it.', pause: 600, charsPerSec: 35 },
        { text: 'Dashboard loads in 800ms. All six features — plus two from UAT.', pause: 600, charsPerSec: 40 },
        { text: 'Lakehouse insights reverse ETL\'d into Lakebase. Sub-ms lookups at scale.', class: 'agent', pause: 600, charsPerSec: 40 },
        { text: 'Agents branch and checkpoint databases — safe rollbacks, instant restore.', class: 'agent', pause: 600, charsPerSec: 40 },
        { text: 'MLflow traced every action. AI Gateway tracked every token: $47.', class: 'agent', pause: 600, charsPerSec: 40 },
        { text: 'Unity Catalog logged every data access. Databricks Apps handled auth and SSL.', class: 'agent', pause: 600, charsPerSec: 40 },
      ], 40, 500);

      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'The CEO asks: "How did this take one day?"', pause: 600, charsPerSec: 35 },
        { text: 'You open the MLflow experiment. Every decision, every review, every cost.', pause: 600, charsPerSec: 40 },
        { text: 'You have a very good answer.', pause: 800, charsPerSec: 25 },
      ], 35, 500);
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
      { text: 'That was one way.', pause: 1000, charsPerSec: 25 },
      { text: 'Ready to see the other?', pause: 600, charsPerSec: 25 },
    ],
    next: 'act1_doors_return',
    pause: 1500,
  },

  /* =============================================================
     ACT 3 — THE REVEAL
     ============================================================= */

  /* -------------------------------------------------------
     Scene: Reveal Pause — dramatic silence before scorecard
     ------------------------------------------------------- */
  reveal_pregap: {
    id: 'reveal_pregap',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: 'reveal_scorecard',
    pause: 5000,

    async onEnter(engine) {
      // Clear HUD counters for clean look
      engine.countersEl.innerHTML = '';

      const container = document.createElement('div');
      container.className = 'tagline-container';
      engine.sceneEl.appendChild(container);

      const line1 = document.createElement('div');
      line1.className = 'tagline-line';
      line1.textContent = 'You played both paths.';
      container.appendChild(line1);

      const line2 = document.createElement('div');
      line2.className = 'tagline-line';
      line2.textContent = 'How far apart do you think they landed?';
      container.appendChild(line2);

      // Animate line 1
      await new Promise(r => gsap.to(line1, {
        opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', onComplete: r
      }));

      await engine.wait(1500);

      // Animate line 2
      await new Promise(r => gsap.to(line2, {
        opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', onComplete: r
      }));

      // 5 seconds of silence — the SA asks the room
    },
  },

  /* -------------------------------------------------------
     Scene: Scorecard — side-by-side comparison
     ------------------------------------------------------- */
  reveal_scorecard: {
    id: 'reveal_scorecard',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: 'reveal_hidden',

    async onEnter(engine) {
      // Widen scene container for scorecard
      engine.sceneEl.style.maxWidth = '1100px';
      engine.sceneEl.style.alignItems = 'center';

      // Clear HUD counters — this is a clean reveal
      engine.countersEl.innerHTML = '';

      // -- Show player estimate annotation if available --
      if (engine.gameState.playerEstimate) {
        const annotation = document.createElement('div');
        annotation.className = 'estimate-annotation';
        annotation.textContent = `Your estimate: ${engine.gameState.playerEstimate.label}`;
        engine.sceneEl.appendChild(annotation);
        gsap.to(annotation, { opacity: 1, duration: 0.6, ease: 'power2.out' });
      }

      // -- Build scorecard DOM --
      const scorecard = document.createElement('div');
      scorecard.className = 'scorecard';

      // Header row
      const header = document.createElement('div');
      header.className = 'scorecard-header';
      header.innerHTML =
        '<span></span>' +
        '<span>Human Capital Only</span>' +
        '<span>Human + Agentic Capital</span>';
      scorecard.appendChild(header);

      // Row data: [label, tradValue, augValue, isTotal, tradNumeric, augNumeric, tradPrefix, augPrefix]
      const rows = [
        { label: 'Requirements',      trad: '23 days',     aug: '2 days',       tradNum: 23,     augNum: 2,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' days' },
        { label: 'Architecture',      trad: '18 days',     aug: '0',            tradNum: 18,     augNum: 0,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: '' },
        { label: 'Development',       trad: '42 days',     aug: '8 hours',      tradNum: 42,     augNum: 8,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' hours' },
        { label: 'Testing',           trad: '31 days',     aug: '2 hours',      tradNum: 31,     augNum: 2,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' hours' },
        { label: 'Deployment Prep',   trad: '15 days',     aug: '1 hour',       tradNum: 15,     augNum: 1,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' hour' },
        { label: 'UAT & Compliance',  trad: '18 days',     aug: '1 day',        tradNum: 18,     augNum: 1,     tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' day' },
      ];

      const totalRows = [
        { label: 'TOTAL TIME',     trad: '147 days',   aug: '3.5 days',     tradNum: 147,     augNum: 3.5,    tradPre: '', augPre: '', tradSuf: ' days', augSuf: ' days' },
        { label: 'TOTAL COST',     trad: '$380,000',   aug: '$2,507',       tradNum: 380000,  augNum: 2507,   tradPre: '$', augPre: '$', tradSuf: '', augSuf: '' },
        { label: 'PEOPLE',         trad: '6',          aug: '1 + agent',    tradNum: 6,       augNum: null,   tradPre: '', augPre: '', tradSuf: '', augSuf: '' },
        { label: 'MEETINGS',       trad: '23',         aug: '0',            tradNum: 23,      augNum: 0,      tradPre: '', augPre: '', tradSuf: '', augSuf: '' },
      ];

      const textRows = [
        { label: 'AUDIT TRAIL',     trad: 'Partial',                              aug: 'Complete' },
        { label: 'TEST COVERAGE',   trad: '61%',                                  aug: '94%' },
        { label: 'CEO CONFIDENCE',  trad: '"Why did this\ntake 5 months?"',        aug: '"Show me the\nMLflow traces."' },
      ];

      // Create metric rows
      const allRowEls = [];

      for (const r of rows) {
        const row = document.createElement('div');
        row.className = 'scorecard-row';
        row.innerHTML =
          `<span class="label">${r.label}</span>` +
          `<span class="trad-val" data-num="${r.tradNum}" data-pre="${r.tradPre}" data-suf="${r.tradSuf}">0</span>` +
          `<span class="aug-val" data-num="${r.augNum}" data-pre="${r.augPre}" data-suf="${r.augSuf}">0</span>`;
        scorecard.appendChild(row);
        allRowEls.push({ el: row, data: r, type: 'numeric' });
      }

      // Separator
      const sep = document.createElement('div');
      sep.className = 'scorecard-separator';
      scorecard.appendChild(sep);

      // Total rows
      for (const r of totalRows) {
        const row = document.createElement('div');
        row.className = 'scorecard-row total';
        row.innerHTML =
          `<span class="label">${r.label}</span>` +
          `<span class="trad-val" data-num="${r.tradNum}" data-pre="${r.tradPre}" data-suf="${r.tradSuf}">0</span>` +
          `<span class="aug-val" data-num="${r.augNum !== null ? r.augNum : ''}" data-pre="${r.augPre}" data-suf="${r.augSuf}" data-text="${r.aug}">0</span>`;
        scorecard.appendChild(row);
        allRowEls.push({ el: row, data: r, type: 'total' });
      }

      // Text rows (fade in only)
      for (const r of textRows) {
        const row = document.createElement('div');
        row.className = 'scorecard-row total';
        const tradText = r.trad.replace(/\n/g, '<br>');
        const augText = r.aug.replace(/\n/g, '<br>');
        row.innerHTML =
          `<span class="label">${r.label}</span>` +
          `<span class="trad-val">${tradText}</span>` +
          `<span class="aug-val">${augText}</span>`;
        scorecard.appendChild(row);
        allRowEls.push({ el: row, data: r, type: 'text' });
      }

      engine.sceneEl.appendChild(scorecard);

      // -- Animate rows one by one --
      const STAGGER = 200;

      for (let i = 0; i < allRowEls.length; i++) {
        const { el, data, type } = allRowEls[i];

        // Show separator before totals
        if (i === rows.length) {
          await new Promise((resolve) => {
            gsap.to(sep, { opacity: 1, duration: 0.3, onComplete: resolve });
          });
        }

        // Fade + slide the row in
        await new Promise((resolve) => {
          gsap.fromTo(el,
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', onComplete: resolve }
          );
        });

        // Animate numeric values with counterTick
        if (type === 'numeric' || type === 'total') {
          const tradEl = el.querySelector('.trad-val');
          const augEl = el.querySelector('.aug-val');
          const tradNum = parseFloat(tradEl.dataset.num);
          const augNum = augEl.dataset.num !== '' ? parseFloat(augEl.dataset.num) : null;
          const tradPre = tradEl.dataset.pre;
          const augPre = augEl.dataset.pre;
          const tradSuf = tradEl.dataset.suf;
          const augSuf = augEl.dataset.suf;

          // For text-based augmented values (e.g., "1 + agent"), just set text
          const augText = augEl.dataset.text;

          const tickPromises = [];

          // Trad counter
          if (!isNaN(tradNum)) {
            tickPromises.push(
              counterTick(tradEl, 0, tradNum, 0.8, tradPre).then(() => {
                tradEl.textContent = tradPre + tradNum.toLocaleString() + tradSuf;
              })
            );
          }

          // Aug counter
          if (augNum !== null && !isNaN(augNum)) {
            tickPromises.push(
              counterTick(augEl, 0, augNum, 0.8, augPre).then(() => {
                augEl.textContent = augPre + (augNum % 1 !== 0 ? augNum : augNum.toLocaleString()) + augSuf;
              })
            );
          } else if (augText) {
            augEl.textContent = augText;
          }

          await Promise.all(tickPromises);
        }

        // Stagger between rows
        if (i < allRowEls.length - 1) {
          await engine.wait(STAGGER);
        }
      }

      // -- 3 seconds of silence — let the numbers sit --
      await engine.wait(3000);

      // Reset scene max-width for next scenes
      engine.sceneEl.style.maxWidth = '';
      engine.sceneEl.style.alignItems = '';
    },
  },

  /* -------------------------------------------------------
     Scene: Hidden Scorecard — throughput comparison
     ------------------------------------------------------- */
  reveal_hidden: {
    id: 'reveal_hidden',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: 'reveal_message',

    async onEnter(engine) {
      engine.sceneEl.style.maxWidth = '960px';
      engine.sceneEl.style.alignItems = 'center';

      // Type the hook line
      const hookBlock = document.createElement('div');
      hookBlock.className = 'terminal-block';
      engine.sceneEl.appendChild(hookBlock);

      await typeLines(hookBlock, [
        { text: "But here's what the scorecard doesn't show:", pause: 1500, charsPerSec: 30 },
      ], 30, 1500);

      // Build acceleration message
      const block2 = document.createElement('div');
      block2.className = 'terminal-block';
      engine.sceneEl.appendChild(block2);

      await typeLines(block2, [
        { text: 'Same team. Same quarter. Different throughput.', pause: 1200, charsPerSec: 30 },
        { text: 'Traditional: 1 project shipped.', pause: 800, charsPerSec: 30 },
        { text: 'Augmented: 6+ projects shipped. Same people. No new hires.', pause: 1200, charsPerSec: 30 },
      ], 30, 800);

      // Pause 2 seconds
      await engine.wait(2000);

      engine.sceneEl.style.maxWidth = '';
      engine.sceneEl.style.alignItems = '';
    },
  },

  /* -------------------------------------------------------
     Scene: Reveal Message — the tagline gut punch
     ------------------------------------------------------- */
  reveal_message: {
    id: 'reveal_message',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: 'reveal_annotations',
    pause: 2800,

    async onEnter(engine) {
      const msg = document.createElement('div');
      msg.className = 'reveal-message';
      msg.textContent = 'Same team. 6x the throughput. Faster to production.';
      engine.sceneEl.appendChild(msg);

      // Dramatic scale + fade entrance
      gsap.set(msg, { opacity: 0, scale: 0.9 });
      await new Promise((resolve) => {
        gsap.to(msg, {
          opacity: 1,
          scale: 1,
          duration: 1.5,
          ease: 'power3.out',
          onComplete: resolve,
        });
      });
    },
  },

  /* -------------------------------------------------------
     Scene: Personalized Annotations — "YOUR DECISIONS"
     ------------------------------------------------------- */
  reveal_annotations: {
    id: 'reveal_annotations',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      const gs = engine.gameState;

      // Build annotations based on player choices
      const annotations = [];

      // Scoping choice
      const scopeChoice = gs.choices?.trad_scoping_intro;
      if (scopeChoice === 'fast_track') {
        annotations.push('You fast-tracked scoping. It saved 12 days but cost 3 addendum meetings. The augmented path needed neither.');
      } else if (scopeChoice === 'thorough') {
        annotations.push('You chose thorough discovery. 21 days of interviews. The augmented path scoped in 2 hours.');
      }

      // Auth choice
      const authChoice = gs.choices?.trad_building_intro;
      if (authChoice === 'auth_inhouse') {
        annotations.push('You built auth in-house. 6 weeks and 3 vulnerabilities. Databricks Apps SSO: zero weeks, zero vulnerabilities.');
      } else if (authChoice === 'auth_thirdparty') {
        annotations.push('You chose third-party auth. 4 weeks of procurement. Databricks Apps SSO: zero procurement, zero weeks.');
      }

      // Code review (augmented path)
      if (gs.caughtDateBug === true) {
        annotations.push('You caught the 7-day default in code review. That\'s the quality gate working as designed.');
      } else if (gs.caughtDateBug === false) {
        annotations.push('You approved the 7-day default. The business team noticed a month later. In the augmented path, the feedback loop is minutes, not months.');
      }

      // Bug triage (traditional path — gracefully handle undefined)
      if (gs.bugTriage) {
        const { fixed, shipped } = gs.bugTriage;
        annotations.push(`You fixed ${fixed} bugs and shipped ${shipped}. The augmented path shipped zero bugs at 94% test coverage.`);
      }

      // Estimate
      if (gs.playerEstimate) {
        const est = gs.playerEstimate;
        annotations.push(`You estimated ${est.label}. The traditional path took 147 days. The augmented path took 3.5 days.`);
      }

      // If no annotations were generated, skip gracefully
      if (annotations.length === 0) {
        return;
      }

      // Container
      const container = document.createElement('div');
      container.className = 'annotations-container';
      engine.sceneEl.appendChild(container);

      // Header
      const header = document.createElement('div');
      header.className = 'annotations-header';
      header.textContent = 'YOUR DECISIONS';
      container.appendChild(header);
      gsap.set(header, { opacity: 0 });
      await new Promise((resolve) => {
        gsap.to(header, { opacity: 1, duration: 0.8, ease: 'power2.out', onComplete: resolve });
      });

      await engine.wait(800);

      // Build annotation rows
      const rowEls = [];
      for (const text of annotations) {
        const row = document.createElement('div');
        row.className = 'annotation-row';
        row.textContent = text;
        container.appendChild(row);
        rowEls.push(row);
      }

      // Stagger reveal
      await staggerReveal(rowEls, 0.3);

      // Continue button
      await engine.wait(1000);
      const continueBtn = document.createElement('button');
      continueBtn.className = 'choice-btn';
      continueBtn.textContent = 'Continue \u2192';
      continueBtn.style.marginTop = '24px';
      continueBtn.style.alignSelf = 'center';
      engine.sceneEl.appendChild(continueBtn);
      gsap.fromTo(continueBtn, { opacity: 0 }, { opacity: 1, duration: 0.5 });

      continueBtn.addEventListener('click', () => {
        engine.audio.playClick();
        engine.loadScene('agentic_options');
      });
    },
  },

  /* -------------------------------------------------------
     Scene: Agentic Capital Options — "What if you had a choice?"
     ------------------------------------------------------- */
  agentic_options: {
    id: 'agentic_options',
    chapter: 3,
    chapterTitle: 'The Truth',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // Type the intro question
      await typeLines(engine.sceneEl, [
        { text: 'What if you had a choice when deploying agentic capital?', pause: 1500, charsPerSec: 35 },
      ], 35, 600);

      // Build 4 option cards
      const container = document.createElement('div');
      container.className = 'agentic-options-grid';
      engine.sceneEl.appendChild(container);

      const options = [
        {
          id: 'genie-code',
          title: 'Genie Code',
          desc: 'Pipelines, dashboards, notebooks \u2014 native to Databricks.',
          url: 'https://www.databricks.com/product/genie-code',
        },
        {
          id: 'coda',
          title: 'CoDA',
          desc: 'Claude Code, Codex, Gemini on Databricks Apps \u2014 build and deploy applications.',
          url: 'https://datasciencemonkey.github.io/coding-agents-databricks-apps/',
        },
        {
          id: 'other-agents',
          title: 'Other Coding Agents',
          desc: 'Cursor, Windsurf, or any agent \u2014 governed by Unity Catalog + AI Gateway.',
          url: 'https://docs.databricks.com/aws/en/ai-gateway/coding-agent-integration-beta',
        },
        {
          id: 'genie-spaces',
          title: 'Genie Spaces',
          desc: 'Natural language SQL exploration \u2014 talk to your data.',
          url: 'https://www.databricks.com/product/ai-bi',
        },
      ];

      options.forEach(opt => {
        const card = document.createElement('a');
        card.className = 'agentic-option-card';
        card.href = opt.url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const title = document.createElement('div');
        title.className = 'agentic-option-title';
        title.textContent = opt.title;
        card.appendChild(title);

        const desc = document.createElement('div');
        desc.className = 'agentic-option-desc';
        desc.textContent = opt.desc;
        card.appendChild(desc);

        container.appendChild(card);
      });

      // Stagger reveal the cards
      const cards = container.querySelectorAll('.agentic-option-card');
      gsap.set(cards, { opacity: 0, y: 20 });
      await new Promise(r => {
        gsap.to(cards, {
          opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: 'power2.out', onComplete: r
        });
      });

      // Add a "Continue" button below
      await engine.wait(2000);
      const continueBtn = document.createElement('button');
      continueBtn.className = 'choice-btn';
      continueBtn.textContent = 'Continue \u2192';
      continueBtn.style.marginTop = '24px';
      engine.sceneEl.appendChild(continueBtn);
      gsap.fromTo(continueBtn, { opacity: 0 }, { opacity: 1, duration: 0.5 });

      continueBtn.addEventListener('click', () => {
        engine.audio.playClick();
        engine.loadScene('epilogue_intro');
      });
    },
  },

  /* =============================================================
     ACT 3.5 — DAY TWO (Epilogue)
     ============================================================= */

  /* -------------------------------------------------------
     Epilogue Intro — "What Happens Next"
     ------------------------------------------------------- */
  epilogue_intro: {
    id: 'epilogue_intro',
    chapter: 4,
    chapterTitle: 'What Happens Next',
    lines: [
      { text: 'Day 1 was fast. But you\'ve seen fast demos before.', pause: 1500, charsPerSec: 25 },
      { text: 'What happens on Day 30?', pause: 1500, charsPerSec: 25 },
    ],
    next: 'epilogue_day30',
    pause: 1500,
  },

  /* -------------------------------------------------------
     Epilogue — Day 30
     ------------------------------------------------------- */
  epilogue_day30: {
    id: 'epilogue_day30',
    chapter: 4,
    chapterTitle: 'What Happens Next',
    lines: null,
    choices: null,
    next: 'epilogue_close',
    pause: 1500,

    async onEnter(engine) {
      const block = document.createElement('div');
      block.className = 'terminal-block';
      engine.sceneEl.appendChild(block);

      await typeLines(block, [
        { text: 'Day 30:', pause: 800, charsPerSec: 30 },
        { text: 'The data schema changes. A new column is added to customer_metrics.', pause: 800, charsPerSec: 30 },
        { text: 'Unity Catalog lineage flags every downstream dependency.', pause: 800, charsPerSec: 30 },
        { text: 'The agent branches the Lakebase database. Tests the migration in isolation.', class: 'agent', pause: 800, charsPerSec: 30 },
        { text: 'Passes. Merges the branch. Instant restore if anything drifts.', class: 'agent', pause: 800, charsPerSec: 30 },
        { text: 'You review and approve. Downtime: 0.', pause: 1000, charsPerSec: 30 },
      ], 30, 800);
    },
  },

  /* -------------------------------------------------------
     Epilogue — Close ("Same seven steps…")
     ------------------------------------------------------- */
  epilogue_close: {
    id: 'epilogue_close',
    chapter: 4,
    chapterTitle: 'What Happens Next',
    lines: null,
    choices: null,
    next: 'cta_screen',
    pause: 1500,

    async onEnter(engine) {
      const container = document.createElement('div');
      container.className = 'epilogue-close-text';
      engine.sceneEl.appendChild(container);

      await typeLines(container, [
        { text: 'Same seven steps. Same quality gates. Same human in charge.', pause: 1500, charsPerSec: 20 },
      ], 20, 0);

      await engine.wait(1500);

      await typeLines(container, [
        { text: 'Agentic teams just get there first.', pause: 0, charsPerSec: 20 },
      ], 20, 0);
    },
  },

  /* -------------------------------------------------------
     CTA Screen — terminal-command CTAs + replay prompt
     ------------------------------------------------------- */
  cta_screen: {
    id: 'cta_screen',
    lines: null,
    choices: null,
    next: null,

    async onEnter(engine) {
      // Brief pause (black screen)
      await engine.wait(1500);

      // Build CTA container
      const container = document.createElement('div');
      container.className = 'cta-container';
      engine.sceneEl.appendChild(container);

      // 5-Star Rating Widget
      const ratingBlock = document.createElement('div');
      ratingBlock.className = 'rating-block';

      const ratingLabel = document.createElement('div');
      ratingLabel.className = 'rating-label';
      ratingLabel.textContent = 'How was this experience?';
      ratingBlock.appendChild(ratingLabel);

      const starsRow = document.createElement('div');
      starsRow.className = 'rating-stars';
      let ratingLocked = false;

      for (let i = 1; i <= 5; i++) {
        const star = document.createElement('span');
        star.className = 'star';
        star.dataset.value = i;
        star.textContent = '\u2606';  // hollow star

        star.addEventListener('mouseenter', () => {
          if (ratingLocked) return;
          starsRow.querySelectorAll('.star').forEach(s => {
            const v = parseInt(s.dataset.value);
            s.textContent = v <= i ? '\u2605' : '\u2606';
            s.classList.toggle('filled', v <= i);
          });
        });

        star.addEventListener('click', () => {
          if (ratingLocked) return;
          ratingLocked = true;
          engine.gameState.rating = i;
          engine.trackEvent('rating_given', { rating: i });

          starsRow.querySelectorAll('.star').forEach(s => {
            const v = parseInt(s.dataset.value);
            s.textContent = v <= i ? '\u2605' : '\u2606';
            s.classList.toggle('filled', v <= i);
            s.classList.add('locked');
          });

          // Brief pulse on selected stars
          starsRow.querySelectorAll('.star.filled').forEach(s => {
            gsap.fromTo(s, { scale: 1.3 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
          });

          ratingLabel.textContent = 'Thanks!';
        });

        starsRow.appendChild(star);
      }

      starsRow.addEventListener('mouseleave', () => {
        if (ratingLocked) return;
        starsRow.querySelectorAll('.star').forEach(s => {
          s.textContent = '\u2606';
          s.classList.remove('filled');
        });
      });

      ratingBlock.appendChild(starsRow);
      container.appendChild(ratingBlock);

      // Header
      const header = document.createElement('div');
      header.className = 'cta-header';
      header.textContent = '> WHAT NEXT?';
      container.appendChild(header);

      // CTA definitions
      const gameUrl = window.location.href;
      const ctaDefs = [
        {
          command: 'see-it-live',
          description: 'Watch the full build, uncut.',
          href: 'https://youtu.be/jyqxLer-Nz0',
          trackId: 'see-it-live',
        },
        {
          command: 'genie-code',
          description: 'See Genie Code in action.',
          href: 'https://www.youtube.com/watch?v=heouBA5U1bE',
          trackId: 'genie-code',
        },
        {
          command: 'try-it-yourself',
          description: 'Run this scenario in a Databricks workspace.',
          href: 'https://datasciencemonkey.github.io/coding-agents-databricks-apps/',
          trackId: 'try-it-yourself',
        },
        {
          command: 'ai-dev-kit',
          description: 'Try the open-source AI Dev Kit for Databricks.',
          href: 'https://github.com/databricks-solutions/ai-dev-kit',
          trackId: 'ai-dev-kit',
        },
        {
          command: 'hands-on-workshop',
          description: 'Get started with a hands-on workshop.',
          href: 'https://events.databricks.com/vibetovalue?i=57j7NhljhZjJ5UBvkx3gXfUeAqm1EzhD',
          trackId: 'hands-on-workshop',
        },
        {
          command: 'share',
          description: 'Send this to your engineering leadership.',
          href: `mailto:?subject=${encodeURIComponent('5-minute proof point on agentic delivery \u2014 watch before Thursday')}&body=${encodeURIComponent('Play this before our Thursday meeting:\n\n' + gameUrl)}`,
          trackId: 'share',
        },
      ];

      // Build CTA items
      const ctaEls = [];
      for (const cta of ctaDefs) {
        const item = document.createElement('div');
        item.className = 'cta-item';

        const cmd = document.createElement('span');
        cmd.className = 'cta-command';
        cmd.textContent = cta.command;

        const arrow = document.createElement('span');
        arrow.className = 'cta-arrow';
        arrow.textContent = '\u2192';

        const desc = document.createElement('span');
        desc.className = 'cta-description';
        desc.textContent = cta.description;

        item.appendChild(cmd);
        item.appendChild(arrow);
        item.appendChild(desc);

        item.addEventListener('click', () => {
          engine.trackEvent('cta_clicked', { cta: cta.trackId });
          if (cta.trackId === 'share') {
            window.location.href = cta.href;
          } else {
            window.open(cta.href, '_blank');
          }
        });

        container.appendChild(item);
        ctaEls.push(item);
      }

      // Footer
      const footer = document.createElement('div');
      footer.className = 'cta-footer';
      footer.textContent = 'Any model. Any agent framework. One governed runtime.';
      container.appendChild(footer);

      // Stagger-reveal CTAs
      await staggerReveal(ctaEls, 0.3);

      // Fade in footer
      gsap.to(footer, { opacity: 1, duration: 0.8, ease: 'power2.out' });

      // Replay prompt logic
      await engine.wait(2000);

      const replay = document.createElement('div');
      replay.className = 'replay-prompt';
      container.appendChild(replay);

      if (engine.gameState.pathsCompleted.length === 1) {
        replay.innerHTML =
          'You\'ve seen one path. Play the other? The contrast is the point. ' +
          '<span class="replay-link">Play again.</span>';
      } else {
        replay.innerHTML =
          'Different choices. Same structural constraints. ' +
          'The bottleneck was never the intent. It was always execution. But not anymore!';
      }

      // Replay link handler
      const replayLink = replay.querySelector('.replay-link');
      if (replayLink) {
        replayLink.addEventListener('click', () => {
          engine.trackEvent('replay_clicked', {});
          engine.loadScene('act1_doors_return');
        });
      }

      // Fade in the replay prompt
      gsap.to(replay, { opacity: 1, duration: 0.8, ease: 'power2.out' });
    },
  },

};
