export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterVol = 0.7;
    this.musicVol = 0.5;
    this.sfxVol = 0.8;
    this.ambientInterval = null;
    this.tickInterval = null;
    this.ambientGain = null;
    this.initialized = false;
    this.isGameplayActive = false;
  }

  setGameplayActive(active) {
    this.isGameplayActive = Boolean(active);
  }

  init() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.masterVol;
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.musicVol * 0.25;
    this.ambientGain.connect(this.masterGain);

    this.initialized = true;
    this.startAmbientDrone();
    this.startClockTick();
  }

  resume() {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolumes({ master, music, sfx }) {
    if (master !== undefined) this.masterVol = master;
    if (music !== undefined) this.musicVol = music;
    if (sfx !== undefined) this.sfxVol = sfx;

    if (this.masterGain) this.masterGain.gain.value = this.masterVol;
    if (this.ambientGain) this.ambientGain.gain.value = this.musicVol * 0.25;
  }

  startAmbientDrone() {
    if (!this.ctx) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.value = 55; // Low A1
    osc2.type = 'triangle';
    osc2.frequency.value = 82.41; // E2

    filter.type = 'lowpass';
    filter.frequency.value = 180;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.ambientGain);

    osc1.start();
    osc2.start();
  }

  startClockTick() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    let tickToggle = false;
    this.tickInterval = setInterval(() => {
      if (!this.isGameplayActive || !this.ctx || this.ctx.state !== 'running') return;
      tickToggle = !tickToggle;
      this.playTone(tickToggle ? 920 : 780, 0.025, 'triangle', 0.05);
    }, 1000);
  }

  playTone(freq, duration = 0.2, type = 'sine', volume = 0.2) {
    if (!this.ctx || this.sfxVol <= 0.001 || this.masterVol <= 0.001) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    const startVol = Math.max(0.0005, volume * this.sfxVol);
    gain.gain.setValueAtTime(startVol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playFootstep(running = false) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const freq = running ? 115 : 85;
    this.playTone(freq + Math.random() * 20, 0.07, 'sine', 0.14);
  }

  playDoorCreak() {
    if (!this.ctx || this.sfxVol <= 0.001 || this.masterVol <= 0.001) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.25);
    osc.frequency.linearRampToValueAtTime(110, now + 0.55);
    gain.gain.setValueAtTime(Math.max(0.0005, 0.06 * this.sfxVol), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  playLocked() {
    this.playTone(130, 0.09, 'square', 0.12);
    setTimeout(() => this.playTone(105, 0.12, 'square', 0.12), 90);
  }

  playPickup() {
    this.playTone(523.25, 0.12, 'sine', 0.16);
    setTimeout(() => this.playTone(659.25, 0.18, 'sine', 0.18), 85);
  }

  playPuzzleSuccess() {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.28, 'triangle', 0.2), idx * 100);
    });
  }

  playPuzzleFail() {
    this.playTone(180, 0.2, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(140, 0.25, 'sawtooth', 0.15), 140);
  }

  playThunder() {
    if (!this.ctx || this.ctx.state !== 'running' || this.sfxVol <= 0.001 || this.masterVol <= 0.001) return;
    const bufferSize = this.ctx.sampleRate * 1.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.5));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 160;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.45 * this.sfxVol;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }
}
