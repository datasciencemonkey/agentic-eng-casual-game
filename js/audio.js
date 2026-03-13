/* ============================================================
   audio.js — Generative ambient audio engine (Web Audio API)
   No external audio files — all sound is synthesized.
   ============================================================ */

export class AudioEngine {
  constructor() {
    this.ctx = null;          // AudioContext — created on first user interaction
    this.masterGain = null;
    this.droneOsc1 = null;    // Low drone oscillator
    this.droneOsc2 = null;    // Higher harmonic
    this.noiseNode = null;    // Filtered noise for texture
    this.noiseGain = null;
    this.filterNode = null;   // Lowpass filter on noise
    this.lfoNode = null;      // LFO for subtle pulse
    this.lfoGain = null;
    this.muted = true;        // Start muted by default
    this.initialized = false;
    this.currentMood = null;
  }

  init() {
    // Called on first user click — creates AudioContext
    // Browser autoplay policy requires user gesture
    if (this.initialized) return;

    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.15;
    this.masterGain.connect(this.ctx.destination);

    // --- Drone oscillator 1 (low, ~55Hz, sine) ---
    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = 55; // A1
    const drone1Gain = this.ctx.createGain();
    drone1Gain.gain.value = 0.3;
    this.droneOsc1.connect(drone1Gain);
    drone1Gain.connect(this.masterGain);
    this.droneOsc1.start();

    // --- Drone oscillator 2 (harmonic, ~82Hz, triangle) ---
    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 82.5; // E2 — perfect fifth above
    const drone2Gain = this.ctx.createGain();
    drone2Gain.gain.value = 0.15;
    this.droneOsc2.connect(drone2Gain);
    drone2Gain.connect(this.masterGain);
    this.drone2Gain = drone2Gain;
    this.droneOsc2.start();

    // --- Filtered noise for texture ---
    this.noiseNode = this._createNoiseNode();
    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.frequency.value = 400;
    this.filterNode.Q.value = 1;
    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0.04;
    this.noiseNode.connect(this.filterNode);
    this.filterNode.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);

    // --- LFO for subtle pulse ---
    this.lfoNode = this.ctx.createOscillator();
    this.lfoNode.type = 'sine';
    this.lfoNode.frequency.value = 0.15; // Very slow pulse
    this.lfoGain = this.ctx.createGain();
    this.lfoGain.gain.value = 0.05;
    this.lfoNode.connect(this.lfoGain);
    this.lfoGain.connect(this.masterGain.gain); // Modulate master volume
    this.lfoNode.start();

    this.initialized = true;
  }

  _createNoiseNode() {
    // White noise buffer
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const node = this.ctx.createBufferSource();
    node.buffer = buffer;
    node.loop = true;
    node.start();
    return node;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.initialized) return this.muted;
    const target = this.muted ? 0 : 0.15;
    this.masterGain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 0.5);
    return this.muted;
  }

  setMood(mood) {
    // Transition audio parameters to match the narrative mood
    if (!this.initialized || this.currentMood === mood) return;
    this.currentMood = mood;
    const t = this.ctx.currentTime;
    const ramp = 2.0; // 2-second transitions

    switch (mood) {
      case 'opening':
        // Mysterious, expectant — low drone, minimal noise
        this.droneOsc1.frequency.linearRampToValueAtTime(55, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(82.5, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(400, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.04, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.15, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.05, t + ramp);
        break;

      case 'traditional':
        // Darker, more tension — lower drone, more noise, faster pulse
        this.droneOsc1.frequency.linearRampToValueAtTime(49, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(73.5, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(600, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.06, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.25, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.08, t + ramp);
        break;

      case 'traditional_frustration':
        // Calendar tetris, bug triage — quicker pulse, more noise
        this.droneOsc1.frequency.linearRampToValueAtTime(46.5, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(69.5, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(800, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.08, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.4, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.1, t + ramp);
        break;

      case 'augmented':
        // Clean, forward — higher register, less noise, gentle pulse
        this.droneOsc1.frequency.linearRampToValueAtTime(65.5, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(98, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(300, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.02, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.12, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.03, t + ramp);
        break;

      case 'quality_gate':
        // Warm, human — filter opens, warmer harmonics
        this.droneOsc1.frequency.linearRampToValueAtTime(73.5, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(110, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(900, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.03, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.08, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.02, t + ramp);
        break;

      case 'reveal':
        // Dramatic — drone drops out, near silence
        this.droneOsc1.frequency.linearRampToValueAtTime(41, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(41, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(200, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.01, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.05, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.01, t + ramp);
        break;

      case 'silence':
        // Full silence for reveal pause
        this.masterGain.gain.linearRampToValueAtTime(0, t + 1.5);
        return; // Don't restore — next mood change will set volume

      case 'epilogue':
        // Resolving, gentle — major interval, minimal texture
        if (this.masterGain.gain.value < 0.01 && !this.muted) {
          this.masterGain.gain.linearRampToValueAtTime(0.12, t + 1.5);
        }
        this.droneOsc1.frequency.linearRampToValueAtTime(65.5, t + ramp);
        this.droneOsc2.frequency.linearRampToValueAtTime(82.5, t + ramp);
        this.filterNode.frequency.linearRampToValueAtTime(350, t + ramp);
        this.noiseGain.gain.linearRampToValueAtTime(0.015, t + ramp);
        this.lfoNode.frequency.linearRampToValueAtTime(0.06, t + ramp);
        this.lfoGain.gain.linearRampToValueAtTime(0.015, t + ramp);
        break;
    }

    // Restore master volume if not muted (in case we came from 'silence')
    if (!this.muted && mood !== 'silence') {
      this.masterGain.gain.linearRampToValueAtTime(0.15, t + ramp);
    }
  }

  // Stamp thud sound effect — short, punchy, satisfying
  playStampThud() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    // Low-frequency impact
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.4);

    // Noise burst for "paper" texture
    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 800;
    noiseFilter.Q.value = 2;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start(t);
  }

  // Click/selection sound — subtle, short
  playClick() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.05);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  // Error/reject sound — for calendar tetris wrong clicks
  playReject() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.linearRampToValueAtTime(150, t + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  // Success sound — for correct calendar click, approval
  playSuccess() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    // Two-note ascending chime
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 523; // C5
    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0.1, t);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(t);
    osc1.stop(t + 0.35);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 659; // E5
    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.1, t + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(t + 0.1);
    osc2.stop(t + 0.45);
  }

  destroy() {
    if (this.ctx) {
      this.ctx.close();
    }
  }
}
