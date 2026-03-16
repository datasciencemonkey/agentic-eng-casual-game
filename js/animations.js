/* ============================================================
   animations.js — GSAP-based cinematic animation helpers
   ============================================================ */

/**
 * Fade an element in (opacity 0 -> 1).
 */
export function fadeIn(el, duration = 0.6) {
  return new Promise((resolve) => {
    gsap.fromTo(el, { opacity: 0 }, {
      opacity: 1,
      duration,
      ease: 'power2.out',
      onComplete: resolve,
    });
  });
}

/**
 * Fade an element out (opacity 1 -> 0).
 */
export function fadeOut(el, duration = 0.6) {
  return new Promise((resolve) => {
    gsap.to(el, {
      opacity: 0,
      duration,
      ease: 'power2.in',
      onComplete: resolve,
    });
  });
}

/**
 * Typewriter effect — reveals text character by character.
 * Returns a promise that resolves when typing is complete.
 * @param {Function} [shouldSkip] — optional callback; if it returns true, remaining text is revealed instantly.
 */
export function typewriter(el, text, charsPerSec = 40, shouldSkip = null) {
  return new Promise((resolve) => {
    el.textContent = '';
    const chars = text.split('');
    const intervalMs = 1000 / charsPerSec;
    let i = 0;

    function tick() {
      // Check skip flag
      if (shouldSkip && shouldSkip()) {
        el.textContent = text;
        resolve();
        return;
      }
      if (i < chars.length) {
        el.textContent += chars[i];
        i++;
        setTimeout(tick, intervalMs);
      } else {
        resolve();
      }
    }

    tick();
  });
}

/**
 * Type multiple lines sequentially with pauses between them.
 * Each line gets its own <div class="terminal-line"> wrapper.
 *
 * Lines can be strings or objects:
 *   { text: "...", class: "agent" | "warning" | "human", pause: 1500 }
 *
 * @param {Function} [shouldSkip] — optional callback; if truthy, remaining lines are revealed instantly.
 * Returns a promise when all lines are typed.
 */
export function typeLines(el, lines, charsPerSec = 50, pauseBetween = 600, shouldSkip = null) {
  return new Promise(async (resolve) => {
    for (const line of lines) {
      const text = typeof line === 'string' ? line : line.text;
      const cls = typeof line === 'string' ? '' : (line.class || '');
      const pause = typeof line === 'string' ? pauseBetween : (line.pause ?? pauseBetween);
      const speed = typeof line === 'string' ? charsPerSec : (line.charsPerSec ?? charsPerSec);

      const lineEl = document.createElement('div');
      lineEl.className = 'terminal-line' + (cls ? ` ${cls}` : '');
      el.appendChild(lineEl);

      // Fade the line container in
      gsap.set(lineEl, { opacity: 1 });

      // If skip is requested, reveal instantly
      if (shouldSkip && shouldSkip()) {
        lineEl.textContent = text;
      } else {
        // Type the text (pass skip callback through)
        await typewriter(lineEl, text, speed, shouldSkip);
      }

      // Pause before next line (skip pause if skipping)
      if (pause > 0 && !(shouldSkip && shouldSkip())) {
        await new Promise(r => setTimeout(r, pause));
      }
    }
    resolve();
  });
}

/**
 * Animate a numeric counter from `from` to `to`.
 * Supports an optional prefix (e.g., '$').
 */
export function counterTick(el, from, to, duration = 1.5, prefix = '') {
  return new Promise((resolve) => {
    const obj = { val: from };
    gsap.to(obj, {
      val: to,
      duration,
      ease: 'power2.out',
      onUpdate() {
        const display = Math.round(obj.val);
        el.textContent = prefix + display.toLocaleString();
      },
      onComplete: resolve,
    });
  });
}

/**
 * Subtle repeating glow pulse on an element's border/shadow.
 */
export function glowPulse(el) {
  return gsap.to(el, {
    boxShadow: '0 0 30px rgba(0, 229, 255, 0.25), inset 0 0 30px rgba(0, 229, 255, 0.05)',
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });
}

/**
 * Animate the app background from one color to another.
 */
export function screenShift(fromColor, toColor, duration = 1.5) {
  const app = document.getElementById('app');
  return new Promise((resolve) => {
    gsap.fromTo(app,
      { backgroundColor: fromColor },
      {
        backgroundColor: toColor,
        duration,
        ease: 'power2.inOut',
        onComplete: resolve,
      }
    );
  });
}

/**
 * Cross-fade: fade out one element, fade in another.
 */
export function sceneFade(outEl, inEl, duration = 0.4) {
  return new Promise(async (resolve) => {
    await fadeOut(outEl, duration);
    outEl.innerHTML = '';
    await fadeIn(inEl, duration);
    resolve();
  });
}

/**
 * Stagger-reveal a set of elements: fade + slide up.
 */
export function staggerReveal(els, stagger = 0.15) {
  return new Promise((resolve) => {
    gsap.fromTo(els,
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger,
        ease: 'power2.out',
        onComplete: resolve,
      }
    );
  });
}

/**
 * Spawn ambient stardust particles — tiny dots that drift upward with CSS animations.
 * Called once on boot; particles loop infinitely via CSS.
 */
export function spawnStardust(count = 25) {
  const container = document.getElementById('stardust');
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'stardust-particle';

    const size = 1 + Math.random() * 2;                    // 1–3px
    const left = Math.random() * 100;                       // 0–100%
    const duration = 12 + Math.random() * 13;               // 12–25s
    const delay = Math.random() * 15;                       // 0–15s stagger
    const opacity = 0.3 + Math.random() * 0.4;             // 0.3–0.7
    const sway = -40 + Math.random() * 80;                  // -40 to +40px
    const isCyan = Math.random() < 0.2;

    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.left = `${left}%`;
    p.style.animationDuration = `${duration}s`;
    p.style.animationDelay = `${delay}s`;
    p.style.setProperty('--dust-opacity', opacity);
    p.style.setProperty('--dust-sway', `${sway}px`);
    if (isCyan) p.style.background = '#00e5ff';

    container.appendChild(p);
  }
}

/**
 * Door reveal — two panels scale in from center with slight bounce.
 * Expects container to have two child elements (left door, right door).
 */
export function doorReveal(container) {
  const doors = container.children;
  if (doors.length < 2) return Promise.resolve();

  return new Promise((resolve) => {
    gsap.set(doors[0], { scaleX: 0, transformOrigin: 'right center' });
    gsap.set(doors[1], { scaleX: 0, transformOrigin: 'left center' });

    const tl = gsap.timeline({ onComplete: resolve });
    tl.to(doors[0], { scaleX: 1, duration: 0.8, ease: 'back.out(1.2)' }, 0)
      .to(doors[1], { scaleX: 1, duration: 0.8, ease: 'back.out(1.2)' }, 0);
  });
}
