/* ============================================================
   audio.js — Music playback + synthesized SFX

   Three MP3 tracks crossfade based on narrative mood.
   SFX (stamp, click, reject, success) remain Web Audio API.
   ============================================================ */

const TRACKS = {
  guardian:    'audio/guardian.mp3',
  clean:      'audio/clean-technology.mp3',
  inspiring:  'audio/inspiring-cinematic.mp3',
};

// Map moods to tracks
const MOOD_TRACK = {
  opening:                'guardian',
  traditional:            'guardian',
  traditional_frustration:'guardian',
  augmented:              'clean',
  quality_gate:           'clean',
  reveal:                 null,      // silence
  silence:                null,      // silence
  epilogue:               'inspiring',
};

const CROSSFADE_MS = 2000;
const MUSIC_VOLUME = 0.25;

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.initialized = false;
    this.currentMood = null;
    this.currentTrackName = null;

    // Audio elements for each track (HTML5 Audio for simplicity + looping)
    this.players = {};
    this.activePlayer = null;
  }

  init() {
    if (this.initialized) return;

    // Create AudioContext for SFX
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Pre-create HTML5 Audio elements for each track
    for (const [name, src] of Object.entries(TRACKS)) {
      const audio = new Audio(src);
      audio.loop = true;
      audio.volume = 0;
      audio.preload = 'auto';
      this.players[name] = audio;
    }

    this.initialized = true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.initialized) return this.muted;

    if (this.muted) {
      // Fade out active player
      if (this.activePlayer) {
        this._fadePlayer(this.activePlayer, this.activePlayer.volume, 0, CROSSFADE_MS);
      }
    } else {
      // Fade in active player
      if (this.activePlayer) {
        this._fadePlayer(this.activePlayer, 0, MUSIC_VOLUME, CROSSFADE_MS);
      }
    }
    return this.muted;
  }

  setMood(mood) {
    if (!this.initialized || this.currentMood === mood) return;
    this.currentMood = mood;

    const targetTrackName = MOOD_TRACK[mood] || 'guardian';

    if (targetTrackName === this.currentTrackName) return;

    // Crossfade: fade out old, fade in new
    const oldPlayer = this.activePlayer;
    const newPlayer = targetTrackName ? this.players[targetTrackName] : null;

    // Fade out old track
    if (oldPlayer) {
      this._fadePlayer(oldPlayer, oldPlayer.volume, 0, CROSSFADE_MS, () => {
        oldPlayer.pause();
      });
    }

    // Fade in new track
    if (newPlayer && !this.muted) {
      newPlayer.currentTime = newPlayer.currentTime || 0; // resume where it was
      newPlayer.volume = 0;
      newPlayer.play().catch(() => {}); // ignore autoplay errors
      this._fadePlayer(newPlayer, 0, MUSIC_VOLUME, CROSSFADE_MS);
    } else if (newPlayer && this.muted) {
      // Start playing but at 0 volume (so it's ready when unmuted)
      newPlayer.volume = 0;
      newPlayer.play().catch(() => {});
    }

    this.activePlayer = newPlayer;
    this.currentTrackName = targetTrackName;
  }

  _fadePlayer(player, from, to, durationMs, onDone) {
    const steps = 30;
    const stepMs = durationMs / steps;
    const delta = (to - from) / steps;
    let step = 0;

    player.volume = Math.max(0, Math.min(1, from));

    const interval = setInterval(() => {
      step++;
      const vol = from + delta * step;
      player.volume = Math.max(0, Math.min(1, vol));

      if (step >= steps) {
        clearInterval(interval);
        player.volume = Math.max(0, Math.min(1, to));
        if (onDone) onDone();
      }
    }, stepMs);
  }

  // ---- SFX (Web Audio API — synthesized, no files) ----

  playStampThud() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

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

  playSuccess() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 523;
    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0.1, t);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(t);
    osc1.stop(t + 0.35);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 659;
    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.1, t + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(t + 0.1);
    osc2.stop(t + 0.45);
  }

  destroy() {
    // Stop all players
    for (const player of Object.values(this.players)) {
      player.pause();
      player.src = '';
    }
    if (this.ctx) {
      this.ctx.close();
    }
  }
}
