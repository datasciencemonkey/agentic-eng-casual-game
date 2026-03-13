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
} from './animations.js';

import { scenes } from './scenes.js';

class GameEngine {
  constructor() {
    this.sceneEl = document.getElementById('scene');
    this.choicesEl = document.getElementById('choices');
    this.progressEl = document.getElementById('progress');
    this.countersEl = document.getElementById('counters');
    this.appEl = document.getElementById('app');

    this.currentSceneId = null;
    this.gameState = {
      firstPath: null,        // 'traditional' or 'augmented'
      pathsCompleted: [],
      choices: {},             // { sceneId: chosenOption }
      events: [],              // analytics events
      startTime: Date.now(),
    };
    this.sceneHistory = [];
  }

  /**
   * Boot the experience.
   */
  async start() {
    await this.loadScene('act1_opening');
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

    // Update HUD
    this.updateHUD(scene);

    // Fade scene container in
    await fadeIn(this.sceneEl);

    // Run custom onEnter hook if present
    if (scene.onEnter) {
      await scene.onEnter(this);
    }

    // Type lines if present
    if (scene.lines && scene.lines.length > 0) {
      await typeLines(this.sceneEl, scene.lines);
    }

    // Animate counters if scene specifies them
    if (scene.counters) {
      await this.animateCounters(scene.counters);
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

      choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.label;

        btn.addEventListener('click', () => {
          // Disable all buttons immediately
          this.choicesEl.querySelectorAll('.choice-btn').forEach(b => {
            b.disabled = true;
          });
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

    this.countersEl.innerHTML = items.map(item =>
      `<span class="counter-item">` +
        `<span class="counter-label">${item.label}:</span> ` +
        `<span class="counter-value" data-label="${item.label}">${item.prefix}0</span>` +
      `</span>`
    ).join('');

    // Animate each counter in parallel
    const promises = items.map(item => {
      const el = this.countersEl.querySelector(`[data-label="${item.label}"]`);
      return counterTick(el, 0, item.value, 1.5, item.prefix);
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
  }

  /**
   * Simple async wait.
   */
  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ---- Boot ----

document.addEventListener('DOMContentLoaded', () => {
  window.engine = new GameEngine();
  window.engine.start();
});
