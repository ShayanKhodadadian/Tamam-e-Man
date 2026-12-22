import type { ChapterId, MusicChoiceId } from '@/types/game';

/**
 * 100% Procedural Web Audio API Soundscape & Foley Engine.
 * Gracefully yields to real MP3 playback during the post-story Music Choice epilogue.
 */
class StoryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private noteTimer: number | null = null;
  private ringTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private muted = false;
  private externalMusicActive = false;
  private started = false;
  private currentChapter: ChapterId = 'intro';
  private selectedMusic: MusicChoiceId | null = null;
  private stepIdx = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public isStarted(): boolean {
    return this.started;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = this.externalMusicActive ? 0 : 0.55;
      this.ambientGain.connect(this.masterGain);

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;
      this.rainGain.connect(this.masterGain);
      this.setupRainNoise();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.started) {
      this.started = true;
      this.startAmbientLoop();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.42, this.ctx.currentTime, 0.15);
    }
  }

  public toggleMute(): boolean {
    this.unlock();
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setExternalMusicState(active: boolean, choice: MusicChoiceId | null): void {
    this.externalMusicActive = active;
    this.selectedMusic = choice;
    if (!this.ctx || !this.ambientGain || !this.rainGain) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(active ? 0 : 0.55, now, 0.35);
    this.updateRainTarget();
  }

  public setChapterMood(chapter: ChapterId, choice: MusicChoiceId | null = this.selectedMusic): void {
    this.currentChapter = chapter;
    this.selectedMusic = choice;
    this.updateRainTarget();
  }

  private updateRainTarget(): void {
    if (!this.ctx || !this.rainGain) return;
    const now = this.ctx.currentTime;
    let rainTarget = 0;
    if ((this.currentChapter === 'music_choice' || this.currentChapter === 'freeroam') && this.selectedMusic === 'indigo_night') {
      rainTarget = 0.09; // Delicate soft rain backdrop complementing Tamino's Indigo Night
    } else if (this.currentChapter === 'act3') {
      rainTarget = 0.22;
    } else if (this.currentChapter === 'act4') {
      rainTarget = 0.06;
    }
    this.rainGain.gain.setTargetAtTime(rainTarget, now, 0.9);
  }

  private setupRainNoise(): void {
    if (!this.ctx || !this.rainGain) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 1.8;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.7;

    noise.connect(filter);
    filter.connect(this.rainGain);
    noise.start();
    this.rainSource = noise;
  }

  private startAmbientLoop(): void {
    if (this.noteTimer !== null) return;

    const scales: Record<ChapterId, number[]> = {
      intro: [220.0, 261.63, 329.63, 392.0, 440.0, 523.25],
      act1: [246.94, 293.66, 369.99, 440.0, 493.88, 587.33],
      act2: [261.63, 329.63, 392.0, 493.88, 523.25, 659.25],
      act3: [196.0, 233.08, 293.66, 349.23, 392.0, 466.16],
      act4: [220.0, 261.63, 329.63, 392.0, 493.88, 523.25],
      act5: [174.61, 220.0, 261.63, 329.63, 349.23, 440.0],
      act6: [293.66, 369.99, 440.0, 554.37, 587.33, 739.99],
      music_choice: [220.0, 261.63, 329.63, 392.0, 440.0, 523.25],
      freeroam: [293.66, 369.99, 440.0, 554.37, 587.33, 659.25],
    };

    const tick = () => {
      if (
        this.ctx &&
        this.ambientGain &&
        !this.muted &&
        !this.externalMusicActive &&
        this.ctx.state === 'running'
      ) {
        const scale = scales[this.currentChapter] ?? scales.intro;
        const pattern = [0, 2, 4, 3, 1, 4, 5, 2];
        const noteFreq = scale[pattern[this.stepIdx % pattern.length]];
        const bassFreq = scale[0] * 0.5;
        this.playPianoTone(noteFreq, 0.085, 2.8);
        if (this.stepIdx % 4 === 0) {
          this.playWarmPad(bassFreq, 0.06, 5.2);
        }
        this.stepIdx += 1;
      }
      this.noteTimer = window.setTimeout(tick, 1450 + Math.random() * 550);
    };

    tick();
  }

  private playPianoTone(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = 0.22;

    osc.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  private playWarmPad(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.value = 420;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 1.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);

    osc.start(now);
    osc.stop(now + duration + 0.1);
  }

  public playTypeClick(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640 + Math.random() * 240, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.028);

    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playMessageChime(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    this.playPianoTone(587.33, 0.15, 0.9);
    window.setTimeout(() => this.playPianoTone(880, 0.14, 1.3), 130);
  }

  public playFootstep(isSprint = false): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isSprint ? 150 : 110, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);

    gain.gain.setValueAtTime(isSprint ? 0.065 : 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playHeartbeat(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const beat = (offset: number, vol: number) => {
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(72, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.24);
    };
    beat(0, 0.22);
    beat(0.22, 0.14);
  }

  public startHeartbeatLoop(): void {
    this.stopHeartbeatLoop();
    this.playHeartbeat();
    this.heartbeatTimer = window.setInterval(() => this.playHeartbeat(), 920);
  }

  public stopHeartbeatLoop(): void {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  public startPhoneRing(): void {
    this.stopPhoneRing();
    const ringOnce = () => {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const notes = [523.25, 659.25, 783.99, 659.25];
      notes.forEach((f, idx) => {
        window.setTimeout(() => this.playPianoTone(f, 0.13, 0.55), idx * 140);
      });
    };
    ringOnce();
    this.ringTimer = window.setInterval(ringOnce, 2200);
  }

  public stopPhoneRing(): void {
    if (this.ringTimer !== null) {
      window.clearInterval(this.ringTimer);
      this.ringTimer = null;
    }
  }

  public playEmbraceChord(): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const chord = [261.63, 329.63, 392.0, 493.88, 659.25, 783.99];
    chord.forEach((f, i) => {
      window.setTimeout(() => this.playPianoTone(f, 0.13, 4.4), i * 115);
    });
  }

  public dispose(): void {
    this.stopHeartbeatLoop();
    this.stopPhoneRing();
    if (this.noteTimer !== null) {
      window.clearTimeout(this.noteTimer);
      this.noteTimer = null;
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // ignore
      }
    }
  }
}

export const audioEngine = new StoryAudioEngine();
