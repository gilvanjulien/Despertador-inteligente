import { AlarmSoundId } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Map of sound names in Portuguese for the UI
export const ALARM_SOUND_LABELS: Record<AlarmSoundId, { name: string; description: string }> = {
  radar: { name: 'Radar Android', description: 'Pulso clássico enérgico' },
  breeze: { name: 'Brisa Matinal', description: 'Harmonia suave e relaxante' },
  digital: { name: 'Digital Clássico', description: 'Bipe eletrônico despertador' },
  chimes: { name: 'Sinos Zen', description: 'Tons harmônicos tibetanos' },
  rooster: { name: 'Despertar da Natureza', description: 'Alvorada melódica suave' },
  siren: { name: 'Alerta Vibrante', description: 'Tom progressivo para despertar firme' },
  gentle: { name: 'Harpa Suave', description: 'Arpejo acústico sereno' },
};

class AlarmPlaybackController {
  private isPlaying = false;
  private timerId: number | null = null;
  private currentGainNode: GainNode | null = null;
  private vibrateIntervalId: number | null = null;

  start(sound: AlarmSoundId, volume = 0.8, vibrate = true) {
    this.stop();
    this.isPlaying = true;

    if (vibrate && 'vibrate' in navigator) {
      navigator.vibrate([500, 250, 500, 250]);
      this.vibrateIntervalId = window.setInterval(() => {
        if (this.isPlaying && 'vibrate' in navigator) {
          navigator.vibrate([500, 250, 500, 250]);
        }
      }, 2000);
    }

    const playSequence = () => {
      if (!this.isPlaying) return;
      playSynthSound(sound, volume, 2.5);
      this.timerId = window.setTimeout(playSequence, 3200);
    };

    playSequence();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.vibrateIntervalId !== null) {
      window.clearInterval(this.vibrateIntervalId);
      this.vibrateIntervalId = null;
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
    if (this.currentGainNode && audioCtx) {
      try {
        this.currentGainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      } catch {
        // ignore
      }
      this.currentGainNode = null;
    }
  }

  isActive() {
    return this.isPlaying;
  }
}

export const activeAlarmPlayer = new AlarmPlaybackController();

let previewTimer: number | null = null;

export function previewAlarmSound(sound: AlarmSoundId, volume = 0.8) {
  if (previewTimer) {
    window.clearTimeout(previewTimer);
    previewTimer = null;
  }
  playSynthSound(sound, volume, 2.2);
}

export function playChimePrefix(volume = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * 0.4, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    // Note 1: E5 (659.25 Hz)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    osc1.connect(gain);
    osc1.start(now);
    osc1.stop(now + 0.4);

    // Note 2: A5 (880 Hz)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.2);
    osc2.connect(gain);
    osc2.start(now + 0.2);
    osc2.stop(now + 0.8);
  } catch (err) {
    console.error('Failed to play chime prefix', err);
  }
}

export function playTaskNotificationChime(volume = 0.6) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(volume * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      osc.connect(gain);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.35);
    });
  } catch (err) {
    console.error('Failed to play task chime', err);
  }
}

function playSynthSound(sound: AlarmSoundId, volume = 0.8, duration = 2.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    masterGain.gain.setValueAtTime(Math.max(0.05, Math.min(volume, 1)), now);

    switch (sound) {
      case 'radar': {
        // Alternating Android Radar pulses
        for (let i = 0; i < 4; i++) {
          const startTime = now + i * 0.55;
          const oscHigh = ctx.createOscillator();
          const oscLow = ctx.createOscillator();
          const pulseGain = ctx.createGain();

          pulseGain.connect(masterGain);
          pulseGain.gain.setValueAtTime(0, startTime);
          pulseGain.gain.linearRampToValueAtTime(0.7, startTime + 0.04);
          pulseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.45);

          oscHigh.type = 'sine';
          oscHigh.frequency.setValueAtTime(880, startTime); // A5

          oscLow.type = 'sine';
          oscLow.frequency.setValueAtTime(587.33, startTime); // D5

          oscHigh.connect(pulseGain);
          oscLow.connect(pulseGain);

          oscHigh.start(startTime);
          oscLow.start(startTime);
          oscHigh.stop(startTime + 0.45);
          oscLow.stop(startTime + 0.45);
        }
        break;
      }

      case 'breeze': {
        // Warm chord progression (Fmaj7 -> Cmaj7)
        const chord = [349.23, 440.0, 523.25, 659.25]; // F4, A4, C5, E5
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const chordGain = ctx.createGain();
          chordGain.connect(masterGain);

          const startTime = now + idx * 0.15;
          chordGain.gain.setValueAtTime(0, startTime);
          chordGain.gain.linearRampToValueAtTime(0.25, startTime + 0.4);
          chordGain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.0);

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, startTime);
          osc.connect(chordGain);
          osc.start(startTime);
          osc.stop(startTime + 2.1);
        });
        break;
      }

      case 'digital': {
        // Crisp dual-beeps (beep-beep ... beep-beep)
        const beeps = [0, 0.15, 0.6, 0.75, 1.2, 1.35];
        beeps.forEach((offset) => {
          const osc = ctx.createOscillator();
          const beepGain = ctx.createGain();
          beepGain.connect(masterGain);

          const startTime = now + offset;
          beepGain.gain.setValueAtTime(0.6, startTime);
          beepGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.09);

          osc.type = 'square';
          osc.frequency.setValueAtTime(1046.5, startTime); // C6
          osc.connect(beepGain);
          osc.start(startTime);
          osc.stop(startTime + 0.1);
        });
        break;
      }

      case 'chimes': {
        // Tibetan resonant chimes
        const freqs = [528, 792, 1056, 1584]; // Solfeggio & harmonics
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const chimeGain = ctx.createGain();
          chimeGain.connect(masterGain);

          const startTime = now + i * 0.25;
          chimeGain.gain.setValueAtTime(0, startTime);
          chimeGain.gain.linearRampToValueAtTime(0.4 / (i + 1), startTime + 0.02);
          chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.2);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          osc.connect(chimeGain);
          osc.start(startTime);
          osc.stop(startTime + 2.3);
        });
        break;
      }

      case 'rooster': {
        // Melodic morning fanfare
        const notes = [
          { f: 523.25, t: 0.0, d: 0.18 }, // C5
          { f: 659.25, t: 0.2, d: 0.18 }, // E5
          { f: 783.99, t: 0.4, d: 0.22 }, // G5
          { f: 1046.5, t: 0.65, d: 0.7 }, // C6
        ];
        notes.forEach((n) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          noteGain.connect(masterGain);

          const startTime = now + n.t;
          noteGain.gain.setValueAtTime(0, startTime);
          noteGain.gain.linearRampToValueAtTime(0.5, startTime + 0.04);
          noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + n.d);

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(n.f, startTime);
          osc.connect(noteGain);
          osc.start(startTime);
          osc.stop(startTime + n.d + 0.05);
        });
        break;
      }

      case 'siren': {
        // Progressive rising alert
        const osc = ctx.createOscillator();
        const sirenGain = ctx.createGain();
        sirenGain.connect(masterGain);

        sirenGain.gain.setValueAtTime(0.2, now);
        sirenGain.gain.linearRampToValueAtTime(0.7, now + 0.8);
        sirenGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(880, now + 0.5);
        osc.frequency.linearRampToValueAtTime(440, now + 1.0);
        osc.frequency.linearRampToValueAtTime(980, now + 1.6);
        osc.frequency.linearRampToValueAtTime(500, now + duration);

        osc.connect(sirenGain);
        osc.start(now);
        osc.stop(now + duration);
        break;
      }

      case 'gentle':
      default: {
        // Gentle acoustic harp ascending
        const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          noteGain.connect(masterGain);

          const startTime = now + idx * 0.16;
          noteGain.gain.setValueAtTime(0, startTime);
          noteGain.gain.linearRampToValueAtTime(0.35, startTime + 0.03);
          noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.2);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          osc.connect(noteGain);
          osc.start(startTime);
          osc.stop(startTime + 1.3);
        });
        break;
      }
    }
  } catch (err) {
    console.error('Error generating alarm sound', err);
  }
}
