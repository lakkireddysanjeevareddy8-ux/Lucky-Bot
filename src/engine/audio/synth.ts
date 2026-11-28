import { AudioNote, SoundStyleType, EmotionType } from '../../types';
import { ParsedPromptResult } from '../ai/promptParser';

export function generateAudioTrack(parsed: ParsedPromptResult): AudioNote[] {
  const { emotion, duration, soundStyle } = parsed;
  const notes: AudioNote[] = [];

  switch (soundStyle) {
    case 'r2_chirps':
      generateR2Chirps(notes, emotion, duration);
      break;
    case 'walle_emotive':
      generateWalleEmotive(notes, emotion, duration);
      break;
    case 'cute_squeaks':
      generateCuteSqueaks(notes, emotion, duration);
      break;
    case '8bit_arcade':
      generate8BitArcade(notes, emotion, duration);
      break;
    case 'soft_melodic':
      generateSoftMelodic(notes, emotion, duration);
      break;
    default:
      generateCuteSqueaks(notes, emotion, duration);
      break;
  }

  return notes;
}

function generateR2Chirps(notes: AudioNote[], emotion: EmotionType, duration: number) {
  const count = Math.min(8, Math.max(3, Math.round(duration * 2)));
  const step = duration / (count + 1);

  for (let i = 0; i < count; i++) {
    const t = 0.2 + i * step;
    const baseFreq = emotion === 'happy' || emotion === 'excited' ? 880 + i * 220 : 550 - i * 40;
    const endFreq = baseFreq + (i % 2 === 0 ? 350 : -250);

    notes.push({
      time: t,
      duration: 0.12,
      frequency: Math.max(120, baseFreq),
      endFrequency: Math.max(120, endFreq),
      type: 'fm_chirp',
      volume: 0.45,
      modFrequency: 45,
      modIndex: 8
    });
  }
}

function generateWalleEmotive(notes: AudioNote[], emotion: EmotionType, duration: number) {
  // Soft, warm, resonant vowel-like tones
  const tMid = duration * 0.35;
  notes.push({
    time: 0.15,
    duration: 0.4,
    frequency: emotion === 'sad' ? 380 : 440,
    endFrequency: emotion === 'sad' ? 320 : 520,
    type: 'sine',
    volume: 0.5
  });

  notes.push({
    time: tMid,
    duration: 0.55,
    frequency: emotion === 'sad' ? 310 : 587,
    endFrequency: emotion === 'sad' ? 240 : 660,
    type: 'triangle',
    volume: 0.55
  });

  if (duration >= 3.0) {
    notes.push({
      time: duration * 0.72,
      duration: 0.35,
      frequency: 440,
      endFrequency: 440,
      type: 'sine',
      volume: 0.35
    });
  }
}

function generateCuteSqueaks(notes: AudioNote[], emotion: EmotionType, duration: number) {
  // Bubbly, high pitched, happy chirps
  const numSqueaks = emotion === 'excited' ? 5 : 3;
  for (let i = 0; i < numSqueaks; i++) {
    const t = 0.2 + (i * duration) / (numSqueaks + 1);
    notes.push({
      time: t,
      duration: 0.1,
      frequency: 1100 + i * 180,
      endFrequency: 1650 + i * 120,
      type: 'sine',
      volume: 0.5
    });
    // Secondary echo blip
    notes.push({
      time: t + 0.12,
      duration: 0.08,
      frequency: 1750,
      endFrequency: 1900,
      type: 'triangle',
      volume: 0.35
    });
  }
}

function generate8BitArcade(notes: AudioNote[], emotion: EmotionType, duration: number) {
  // Retro square wave arpeggios
  const freqs = [440, 554, 659, 880, 1108];
  const step = 0.1;
  const maxNotes = Math.min(12, Math.floor(duration / step));

  for (let i = 0; i < maxNotes; i++) {
    const f = freqs[i % freqs.length];
    notes.push({
      time: 0.1 + i * step,
      duration: 0.08,
      frequency: f,
      type: 'square',
      volume: 0.3
    });
  }
}

function generateSoftMelodic(notes: AudioNote[], emotion: EmotionType, duration: number) {
  // Pentatonic gentle lullaby/calm sequence
  const pentatonic = [330, 392, 440, 523, 659];
  const count = 4;
  for (let i = 0; i < count; i++) {
    notes.push({
      time: 0.2 + (i * (duration - 0.5)) / count,
      duration: 0.35,
      frequency: pentatonic[i % pentatonic.length],
      type: 'sine',
      volume: 0.4
    });
  }
}

// Web Audio API Procedural Synthesizer Player
class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public playNote(note: AudioNote) {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const startTime = now;
    const stopTime = startTime + note.duration;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (note.type === 'fm_chirp') {
      // FM Chirp Synthesis
      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();

      modOsc.frequency.setValueAtTime(note.modFrequency || 40, startTime);
      modGain.gain.setValueAtTime(note.modIndex ? note.modIndex * 50 : 200, startTime);

      modOsc.connect(modGain);
      modGain.connect(osc.frequency);
      modOsc.start(startTime);
      modOsc.stop(stopTime);

      osc.type = 'sine';
    } else if (note.type !== 'noise') {
      osc.type = note.type;
    }

    // Frequency sweep / chirp envelope
    osc.frequency.setValueAtTime(note.frequency, startTime);
    if (note.endFrequency) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, note.endFrequency), stopTime);
    }

    // Volume ADSR envelope
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(note.volume * 0.7, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(stopTime);
  }

  public playTrack(notes: AudioNote[]) {
    const ctx = this.getContext();
    const baseTime = ctx.currentTime;

    notes.forEach(note => {
      const startTime = baseTime + note.time;
      const stopTime = startTime + note.duration;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (note.type === 'fm_chirp') {
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();

        modOsc.frequency.setValueAtTime(note.modFrequency || 40, startTime);
        modGain.gain.setValueAtTime(note.modIndex ? note.modIndex * 60 : 250, startTime);

        modOsc.connect(modGain);
        modGain.connect(osc.frequency);
        modOsc.start(startTime);
        modOsc.stop(stopTime);

        osc.type = 'sine';
      } else if (note.type !== 'noise') {
        osc.type = note.type;
      }

      osc.frequency.setValueAtTime(note.frequency, startTime);
      if (note.endFrequency) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, note.endFrequency), stopTime);
      }

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(note.volume * 0.6, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(stopTime);
    });
  }

  // Generate 16-bit 16,000Hz Mono WAV for ESP32 MAX98357A I2S streaming
  public exportWav(notes: AudioNote[], duration: number): Uint8Array {
    const sampleRate = 16000;
    const totalSamples = Math.floor(duration * sampleRate);
    const audioBuffer = new Float32Array(totalSamples);

    notes.forEach(note => {
      const startSample = Math.floor(note.time * sampleRate);
      const noteSamples = Math.floor(note.duration * sampleRate);
      const endSample = Math.min(totalSamples, startSample + noteSamples);

      const f0 = note.frequency;
      const f1 = note.endFrequency || f0;

      let phase = 0;
      for (let s = startSample; s < endSample; s++) {
        const localT = (s - startSample) / sampleRate;
        const noteProgress = localT / note.duration;
        const currentFreq = f0 + (f1 - f0) * noteProgress;

        // ADSR Envelope
        let env = 1.0;
        if (noteProgress < 0.1) env = noteProgress / 0.1;
        else if (noteProgress > 0.7) env = 1.0 - (noteProgress - 0.7) / 0.3;

        let sampleVal = 0;
        phase += (2 * Math.PI * currentFreq) / sampleRate;

        if (note.type === 'square') {
          sampleVal = Math.sin(phase) >= 0 ? 1 : -1;
        } else if (note.type === 'triangle') {
          sampleVal = (2 / Math.PI) * Math.asin(Math.sin(phase));
        } else if (note.type === 'sawtooth') {
          sampleVal = 2 * (phase / (2 * Math.PI) - Math.floor(phase / (2 * Math.PI) + 0.5));
        } else {
          sampleVal = Math.sin(phase);
        }

        audioBuffer[s] += sampleVal * env * note.volume * 0.7;
      }
    });

    // Create 16-bit PCM WAV File Header & Data
    const wavBytes = new Uint8Array(44 + totalSamples * 2);
    const view = new DataView(wavBytes.buffer);

    // RIFF header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + totalSamples * 2, true);
    writeString(view, 8, 'WAVE');

    // fmt subchunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
    view.setUint16(22, 1, true); // NumChannels (1 = Mono)
    view.setUint32(24, sampleRate, true); // SampleRate (16000)
    view.setUint32(28, sampleRate * 2, true); // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
    view.setUint16(32, 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample (16-bit)

    // data subchunk
    writeString(view, 36, 'data');
    view.setUint32(40, totalSamples * 2, true);

    // Write PCM 16-bit samples
    let offset = 44;
    for (let i = 0; i < totalSamples; i++) {
      let s = Math.max(-1, Math.min(1, audioBuffer[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return wavBytes;
  }
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

export const proceduralAudio = new ProceduralAudioEngine();
