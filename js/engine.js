/* ============================================================
   engine.js — Core scene state machine
   ============================================================ */

import {
  typewriter,
  typeLines,
  fadeIn,
  fadeOut,
  sceneFade,
  counterTick,
  screenShift,
  doorReveal,
  staggerReveal,
  spawnStardust,
} from './animations.js';

import { scenes } from './scenes.js';
import { Analytics } from './analytics.js';
import { AudioEngine } from './audio.js';

class GameEngine {
  constructor() {
    this.sceneEl = document.getElementById('scene');
    this.choicesEl = document.getElementById('choices');
    this.progressEl = document.getElementById('progress');
    this.countersEl = document.getElementById('counters');
    this.appEl = document.getElementById('app');

    this.currentSceneId = null;
    // Read URL personalization params early so they're available to scenes
    const params = new URLSearchParams(window.location.search);
    this.accountTag = params.get('account') || null;
    this.industryTag = params.get('industry') || 'default';
    this.debugMode = params.get('debug') === 'true';

    this.gameState = {
      firstPath: null,        // 'traditional' or 'augmented'
      pathsCompleted: [],
      choices: {},             // { sceneId: chosenOption }
      events: [],              // analytics events
      startTime: Date.now(),
      industryTag: this.industryTag,
      accountTag: this.accountTag,
    };
    this.sceneHistory = [];
    this._celebrationFired = false;

    // Analytics
    this.analytics = new Analytics();

    // Audio engine (generative ambient)
    this.audio = new AudioEngine();

    // Keyboard navigation
    this._activeChoices = null;   // { choices, resolve } when presentChoices is waiting
    this._typingActive = false;   // true while typeLines is running
    this._skipTyping = false;     // set true to skip current typing animation
    document.addEventListener('keydown', (e) => this.handleKeyboard(e));

    // Auto-scroll: keep scene scrolled to bottom as content appears
    const observer = new MutationObserver(() => {
      this.sceneEl.scrollTop = this.sceneEl.scrollHeight;
    });
    observer.observe(this.sceneEl, { childList: true, subtree: true, characterData: true });
  }

  /**
   * Handle keyboard shortcuts for navigation.
   *  Enter/Space — skip typing animation (if active)
   *  1/2        — select choice by number (if choices visible)
   */
  handleKeyboard(e) {
    const key = e.key;

    // Enter or Space: skip typing if active
    if (key === 'Enter' || key === ' ') {
      if (this._typingActive) {
        e.preventDefault();
        this._skipTyping = true;
        return;
      }
    }

    // 1 or 2: select choice
    if (this._activeChoices) {
      const idx = key === '1' ? 0 : key === '2' ? 1 : -1;
      if (idx >= 0 && idx < this._activeChoices.choices.length) {
        e.preventDefault();
        // Disable all buttons
        this.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
          b.disabled = true;
        });
        const choice = this._activeChoices.choices[idx];
        const resolve = this._activeChoices.resolve;
        this._activeChoices = null;
        resolve(choice);
      }
    }
  }

  /**
   * Boot the experience.
   */
  async start() {
    const optedOut = localStorage.getItem('analytics_optout') === '1';
    const banner = document.getElementById('consent-banner');
    const optoutBtn = document.getElementById('consent-optout');

    if (optedOut) {
      // User previously opted out — no analytics, no banner
      if (banner) banner.classList.add('consent-hidden');
    } else {
      // Start analytics session
      await this.analytics.startSession(this.accountTag, this.industryTag);

      // Show banner, auto-dismiss after 10s
      if (banner) {
        this._bannerTimeout = setTimeout(() => {
          banner.classList.add('consent-hidden');
        }, 10000);
      }

      // Wire opt-out button
      if (optoutBtn) {
        optoutBtn.addEventListener('click', () => {
          localStorage.setItem('analytics_optout', '1');
          this.analytics.destroy();
          if (banner) banner.classList.add('consent-hidden');
          if (this._bannerTimeout) clearTimeout(this._bannerTimeout);
        });
      }
    }

    if (this.debugMode) {
      this.showDebugPanel();
    }

    // Init audio on first user click (required by browser autoplay policy)
    document.addEventListener('click', () => {
      this.audio.init();
    }, { once: true });

    // Wire mute toggle button
    const muteBtn = document.getElementById('mute-toggle');
    if (muteBtn) {
      muteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Don't count as "first click" for other handlers
        this.audio.init(); // Ensure initialized
        const muted = this.audio.toggleMute();
        muteBtn.textContent = muted ? '\u{1F507}' : '\u{1F50A}';
        muteBtn.classList.toggle('unmuted', !muted);
      });
    }

    // Wire navigation arrows
    this._navArrows = document.getElementById('nav-arrows');
    this._navPrev = document.getElementById('nav-prev');
    this._navNext = document.getElementById('nav-next');
    if (this._navPrev) {
      this._navPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        this.goBack();
      });
    }
    if (this._navNext) {
      this._navNext.addEventListener('click', (e) => {
        e.stopPropagation();
        this.skipForward();
      });
    }

    // Flush analytics and send engagement on page unload
    window.addEventListener('beforeunload', () => {
      this.analytics.updateEngagement({
        total_time_seconds: Math.round((Date.now() - this.gameState.startTime) / 1000),
        paths_completed: this.gameState.pathsCompleted,
        replay_count: this.gameState.replayCount || 0,
        reached_reveal: this.gameState.pathsCompleted.length > 0,
        clicked_cta: this.gameState.clickedCta || null,
        rating: this.gameState.rating || null,
      });
      this.analytics.destroy();
    });

    // Ambient stardust particles
    spawnStardust();

    await this.loadScene('title_card');
  }

  /**
   * Load and execute a scene by ID.
   */
  async loadScene(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) {
      console.error(`Scene not found: ${sceneId}`);
      return;
    }

    // Fade out current scene content
    if (this.currentSceneId) {
      await fadeOut(this.sceneEl);
      await fadeOut(this.choicesEl, 0.3);
    }

    this.currentSceneId = sceneId;
    this.sceneHistory.push(sceneId);
    this.sceneEl.innerHTML = '';
    this.choicesEl.innerHTML = '';
    // Reset font scaling from previous scene
    this.sceneEl.style.fontSize = '';

    // Update HUD
    this.updateHUD(scene);
    this.updateBreadcrumb(sceneId);

    // Set audio mood for this scene
    this.setAudioMood(sceneId);
    this.updateOrb(sceneId);
    this.updateNavArrows();
    this.updateDebugPanel();

    // Animate counters FIRST (before lines type, so context is visible)
    if (scene.counters) {
      this.animateCounters(scene.counters); // fire and forget — don't await
    }

    // Fade scene container in
    await fadeIn(this.sceneEl);

    // Run custom onEnter hook if present
    if (scene.onEnter) {
      await scene.onEnter(this);
    }

    // Type lines if present (supports static arrays or functions returning arrays)
    const sceneLines = typeof scene.lines === 'function'
      ? scene.lines(this.gameState)
      : scene.lines;
    if (sceneLines && sceneLines.length > 0) {
      this._typingActive = true;
      this._skipTyping = false;
      await typeLines(this.sceneEl, sceneLines, 50, 600, () => this._skipTyping);
      this._typingActive = false;
      this._skipTyping = false;
    }

    // Present choices or auto-advance
    if (scene.choices) {
      const chosen = await this.presentChoices(scene.choices);
      this.gameState.choices[sceneId] = chosen.id;
      this.trackEvent('choice_made', { scene: sceneId, choice: chosen.id });
      await this.loadScene(chosen.next);
    } else if (scene.next) {
      // Auto-advance after optional pause
      if (scene.pause) {
        await this.wait(scene.pause);
      }
      const nextId = typeof scene.next === 'function'
        ? scene.next(this.gameState)
        : scene.next;
      await this.loadScene(nextId);
    }
    // If no next and no choices, scene is terminal (e.g., CTA)
  }

  /**
   * Display choice buttons and wait for user selection.
   */
  presentChoices(choices) {
    return new Promise((resolve) => {
      this.choicesEl.innerHTML = '';

      // Orb enters waiting state
      this.orbWaiting();

      // Store for keyboard handler
      this._activeChoices = { choices, resolve: (choice) => {
        this._activeChoices = null;
        this.orbFlash();
        resolve(choice);
      }};

      choices.forEach((choice, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.label;

        // Show keyboard hint
        const hint = document.createElement('span');
        hint.className = 'key-hint';
        hint.textContent = ` [${idx + 1}]`;
        btn.appendChild(hint);

        btn.addEventListener('click', () => {
          this.audio.playClick();
          // Disable all buttons immediately
          this.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
            b.disabled = true;
          });
          this._activeChoices = null;
          this.orbFlash();
          resolve(choice);
        });

        this.choicesEl.appendChild(btn);
      });

      fadeIn(this.choicesEl);
    });
  }

  /**
   * Update the HUD progress display.
   */
  updateHUD(scene) {
    if (scene.chapter) {
      this.progressEl.textContent =
        `Chapter ${scene.chapter} of 4 \u2014 ${scene.chapterTitle || ''}`;
    }
  }

  /**
   * Update the vertical ladder to reflect the current scene.
   */
  updateBreadcrumb(sceneId) {
    const ladder = document.getElementById('ladder');
    if (!ladder) return;

    const breadcrumbMap = {
      'title_card': null,
      'act1_opening': null,
      'act1_scenario': null,
      'act1_estimate': 'idea',
      'act1_doors': 'idea',
      'trad_scoping_intro': 'scope',
      'trad_scoping_fasttrack': 'scope',
      'trad_scoping_thorough': 'scope',
      'trad_scoping_converge': 'scope',
      'trad_building_intro': 'build',
      'trad_building_inhouse': 'build',
      'trad_building_thirdparty': 'build',
      'trad_building_converge': 'build',
      'trad_quality': 'review',
      'trad_delivery': 'ship',
      'trad_transition': 'ship',
      'act1_doors_return': 'idea',
      'aug_scoping_intro': 'scope',
      'aug_scoping_catalog': 'scope',
      'aug_scoping_choice': 'scope',
      'aug_scoping_agentpick': 'scope',
      'aug_scoping_specify': 'scope',
      'aug_scoping_converge': 'scope',
      'aug_building_intro': 'build',
      'aug_building_flag': 'build',
      'aug_building_stats': 'build',
      'aug_quality_intro': 'review',
      'aug_quality_review': 'review',
      'aug_quality_stamp': 'review',
      'aug_quality_uat': 'uat',
      'aug_quality_tagline': 'uat',
      'aug_delivery': 'uat',
      'aug_transition': 'ship',
      'reveal_pregap': 'prod',
      'reveal_scorecard': 'prod',
      'reveal_hidden': 'prod',
      'reveal_message': 'prod',
      'reveal_annotations': 'prod',
      'agentic_options': 'prod',
      'epilogue_intro': 'prod',
      'epilogue_day30': 'prod',
      'epilogue_close': 'prod',
      'cta_screen': 'prod',
    };

    const step = breadcrumbMap[sceneId] || null;

    if (!step) {
      ladder.classList.remove('visible');
      return;
    }
    ladder.classList.add('visible');

    // Reset celebration flag when returning to idea
    if (step === 'idea') {
      this._celebrationFired = false;
    }

    const steps = ['idea', 'scope', 'build', 'review', 'ship', 'uat', 'prod'];
    const activeIdx = steps.indexOf(step);
    const totalSteps = steps.length - 1; // 6 intervals for 7 steps

    // Update step labels
    const stepEls = ladder.querySelectorAll('.ladder-step');
    stepEls.forEach((el) => {
      const idx = parseInt(el.dataset.index);
      el.classList.remove('completed', 'active');
      if (idx < activeIdx) el.classList.add('completed');
      else if (idx === activeIdx) el.classList.add('active');
    });

    // Animate the progress bar and marker (horizontal: left 0% to 100%)
    const progressPct = (activeIdx / totalSteps) * 100;

    const progressEl = ladder.querySelector('.ladder-progress');
    const markerEl = ladder.querySelector('.ladder-marker');

    gsap.to(progressEl, {
      width: progressPct + '%',
      duration: 1.0,
      ease: 'power2.inOut',
    });

    gsap.to(markerEl, {
      left: progressPct + '%',
      duration: 1.0,
      ease: 'power2.inOut',
      onComplete: () => {
        // Pulse the marker on arrival
        gsap.fromTo(markerEl,
          { scale: 1.8, boxShadow: '0 0 25px rgba(0, 229, 255, 0.8)' },
          { scale: 1, boxShadow: '0 0 15px rgba(0, 229, 255, 0.6)', duration: 0.5, ease: 'back.out(2)' }
        );

        // If we reached Prod, fire the celebration!
        if (step === 'prod' && !this._celebrationFired) {
          this._celebrationFired = true;
          this.fireCelebration();
        }
      }
    });
  }

  /**
   * Fire a celebration burst of particles from the Prod step.
   */
  fireCelebration() {
    const container = document.getElementById('celebration');
    if (!container) return;
    container.classList.remove('hidden');

    const colors = ['#00e5ff', '#4caf50', '#ff9800', '#ffffff', '#7c4dff', '#00e676'];
    const particleCount = 60;

    // Get the position of the "Prod" step for burst origin
    const prodStep = document.querySelector('.ladder-step[data-step="prod"]');
    const rect = prodStep ? prodStep.getBoundingClientRect() : { left: 60, top: window.innerHeight * 0.2, width: 60, height: 20 };
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'confetti-particle';
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 4 + Math.random() * 8;
      const isSquare = Math.random() > 0.5;

      particle.style.cssText = `
        left: ${originX}px;
        top: ${originY}px;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: ${isSquare ? '2px' : '50%'};
        box-shadow: 0 0 6px ${color};
      `;
      container.appendChild(particle);

      // Random trajectory
      const angle = Math.random() * Math.PI * 2;
      const velocity = 150 + Math.random() * 400;
      const destX = Math.cos(angle) * velocity;
      const destY = Math.sin(angle) * velocity;
      const rotation = Math.random() * 720 - 360;

      gsap.to(particle, {
        x: destX,
        y: destY,
        rotation: rotation,
        opacity: 0,
        scale: 0.3,
        duration: 1.5 + Math.random() * 1,
        ease: 'power2.out',
        delay: Math.random() * 0.3,
        onComplete: () => particle.remove(),
      });
    }

    // Clean up container after all particles done
    setTimeout(() => {
      container.classList.add('hidden');
      container.innerHTML = '';
    }, 3500);
  }

  /**
   * Set the ambient audio mood based on the current scene.
   */
  setAudioMood(sceneId) {
    const moodMap = {
      'title_card': 'opening',
      'act1_opening': 'opening',
      'act1_scenario': 'opening',
      'act1_estimate': 'opening',
      'act1_doors': 'opening',
      'trad_scoping_intro': 'traditional',
      'trad_scoping_fasttrack': 'traditional',
      'trad_scoping_thorough': 'traditional',
      'trad_scoping_converge': 'traditional',
      'trad_building_intro': 'traditional',
      'trad_building_inhouse': 'traditional_frustration',
      'trad_building_thirdparty': 'traditional_frustration',
      'trad_building_converge': 'traditional_frustration',
      'trad_quality': 'traditional_frustration',
      'trad_delivery': 'traditional',
      'trad_transition': 'opening',
      'act1_doors_return': 'opening',
      'aug_scoping_intro': 'augmented',
      'aug_scoping_catalog': 'augmented',
      'aug_scoping_choice': 'augmented',
      'aug_scoping_agentpick': 'augmented',
      'aug_scoping_specify': 'augmented',
      'aug_scoping_converge': 'augmented',
      'aug_building_intro': 'augmented',
      'aug_building_flag': 'augmented',
      'aug_building_stats': 'augmented',
      'aug_quality_intro': 'quality_gate',
      'aug_quality_review': 'quality_gate',
      'aug_quality_stamp': 'quality_gate',
      'aug_quality_uat': 'quality_gate',
      'aug_quality_tagline': 'quality_gate',
      'aug_delivery': 'augmented',
      'aug_transition': 'opening',
      'reveal_pregap': 'silence',
      'reveal_scorecard': 'reveal',
      'reveal_hidden': 'reveal',
      'reveal_message': 'reveal',
      'reveal_annotations': 'reveal',
      'agentic_options': 'epilogue',
      'epilogue_intro': 'epilogue',
      'epilogue_day30': 'epilogue',
      'epilogue_close': 'epilogue',
      'cta_screen': 'epilogue',
    };
    const mood = moodMap[sceneId] || 'opening';
    this.audio.setMood(mood);
  }

  /**
   * Render and animate counter values in the HUD.
   */
  async animateCounters(counters) {
    const items = [];

    if (counters.days !== undefined)
      items.push({ label: 'Days', value: counters.days, prefix: '' });
    if (counters.hours !== undefined)
      items.push({ label: 'Hours', value: counters.hours, prefix: '' });
    if (counters.cost !== undefined)
      items.push({ label: 'Cost', value: counters.cost, prefix: '$' });
    if (counters.meetings !== undefined)
      items.push({ label: 'Meetings', value: counters.meetings, prefix: '' });
    if (counters.people !== undefined)
      items.push({ label: 'People', value: counters.people, prefix: '' });
    if (counters.tokenCost !== undefined)
      items.push({ label: 'AI Cost', value: counters.tokenCost, prefix: '$' });

    // Read previous counter values before rebuilding DOM
    const prevValues = {};
    if (this._lastCounters) {
      Object.assign(prevValues, this._lastCounters);
    }

    this.countersEl.innerHTML = items.map(item => {
      const fromVal = prevValues[item.label] || 0;
      return `<span class="counter-item">` +
        `<span class="counter-label">${item.label}:</span> ` +
        `<span class="counter-value" data-label="${item.label}">${item.prefix}${Math.round(fromVal).toLocaleString()}</span>` +
      `</span>`;
    }).join('');

    // Store current targets for next scene
    this._lastCounters = {};
    items.forEach(item => { this._lastCounters[item.label] = item.value; });

    // Animate each counter from previous value to new value
    const promises = items.map(item => {
      const el = this.countersEl.querySelector(`[data-label="${item.label}"]`);
      const fromVal = prevValues[item.label] || 0;
      return counterTick(el, fromVal, item.value, 1.5, item.prefix);
    });

    await Promise.all(promises);
  }

  /**
   * Record an analytics event.
   */
  trackEvent(type, data) {
    this.gameState.events.push({
      type,
      data,
      timestamp: Date.now(),
    });
    this.analytics.trackEvent(type, data);
    this.updateDebugPanel();
  }

  /**
   * Simple async wait.
   */
  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /* ---- Navigation Arrows ---- */

  /**
   * Go back to the previous scene in history.
   */
  goBack() {
    if (this.sceneHistory.length < 2) return;
    // Remove current scene
    this.sceneHistory.pop();
    // Get the previous scene
    const prevId = this.sceneHistory.pop(); // pop so loadScene will re-push it
    this.loadScene(prevId);
  }

  /**
   * Skip forward — if typing, skip it. Otherwise advance to next scene.
   */
  skipForward() {
    if (this._typingActive) {
      this._skipTyping = true;
      return;
    }
    // Try to advance to the next scene
    const scene = scenes[this.currentSceneId];
    if (!scene) return;
    if (scene.next) {
      const nextId = typeof scene.next === 'function'
        ? scene.next(this.gameState)
        : scene.next;
      if (nextId) this.loadScene(nextId);
    }
  }

  /**
   * Show/hide nav arrows and enable/disable based on scene state.
   */
  updateNavArrows() {
    if (!this._navArrows) return;
    // Hide on title card
    if (this.currentSceneId === 'title_card') {
      this._navArrows.classList.remove('visible');
      return;
    }
    this._navArrows.classList.add('visible');
    // Disable back if no history
    this._navPrev.disabled = this.sceneHistory.length < 2;
  }

  /* ---- Guide Orb ---- */

  /**
   * Set the orb's base state for a given scene.
   */
  updateOrb(sceneId) {
    const orb = document.getElementById('guide-orb');
    if (!orb) return;

    // Reset classes
    orb.className = '';

    // Determine orb state based on scene
    if (sceneId.startsWith('trad_')) {
      orb.classList.add('orb-idle', 'orb-muted');
    } else if (sceneId.startsWith('aug_quality')) {
      orb.classList.add('orb-idle', 'orb-warm');
    } else if (sceneId.startsWith('aug_')) {
      orb.classList.add('orb-idle');
    } else if (sceneId.startsWith('reveal_') || sceneId === 'reveal_pregap') {
      orb.classList.add('orb-dim');
    } else if (sceneId.startsWith('epilogue_') || sceneId === 'cta_screen') {
      orb.classList.add('orb-idle', 'orb-warm');
    } else {
      orb.classList.add('orb-idle');
    }
  }

  /**
   * Switch orb to "waiting for input" state — quicker pulse, drift up.
   */
  orbWaiting() {
    const orb = document.getElementById('guide-orb');
    if (!orb) return;
    orb.classList.remove('orb-idle');
    orb.classList.add('orb-waiting', 'orb-drift-up');
  }

  /**
   * Flash the orb on player action, then return to idle.
   */
  orbFlash() {
    const orb = document.getElementById('guide-orb');
    if (!orb) return;
    orb.classList.remove('orb-waiting', 'orb-drift-up');
    orb.classList.add('orb-flash');
    setTimeout(() => {
      orb.classList.remove('orb-flash');
      orb.classList.add('orb-idle');
    }, 400);
  }

  /**
   * Show a debug panel in the bottom-left corner (activated by ?debug=true).
   */
  showDebugPanel() {
    const panel = document.createElement('div');
    panel.id = 'debug-panel';
    panel.style.cssText = [
      'position: fixed',
      'bottom: 12px',
      'left: 12px',
      'background: rgba(0, 0, 0, 0.75)',
      'color: #0f0',
      'font-family: "JetBrains Mono", monospace',
      'font-size: 11px',
      'padding: 10px 14px',
      'border-radius: 6px',
      'z-index: 9999',
      'pointer-events: none',
      'line-height: 1.6',
      'max-width: 320px',
      'border: 1px solid rgba(0, 255, 0, 0.2)',
    ].join('; ');
    document.body.appendChild(panel);
    this.debugPanel = panel;
    this.updateDebugPanel();
  }

  /**
   * Update the debug panel contents.
   */
  updateDebugPanel() {
    if (!this.debugPanel) return;
    const sid = this.analytics.sessionId || 'pending...';
    const shortId = sid.length > 12 ? sid.slice(0, 8) + '...' : sid;
    this.debugPanel.innerHTML = [
      `<b>DEBUG</b>`,
      `session: ${shortId}`,
      `scene: ${this.currentSceneId || 'none'}`,
      `events: ${this.gameState.events.length}`,
      `queue: ${this.analytics.queue.length}`,
    ].join('<br>');
  }
}

// ---- Boot ----

document.addEventListener('DOMContentLoaded', () => {
  window.engine = new GameEngine();
  window.engine.start();
});
