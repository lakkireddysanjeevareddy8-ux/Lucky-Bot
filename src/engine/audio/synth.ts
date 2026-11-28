import { 
  AudioNote, 
  SoundStyleType, 
  EmotionType, 
  EmotionalVocalizationType,
  AudioClip,
  SoundAsset,
  VoiceEffectParams
} from '../../types';
import { ParsedPromptResult } from '../ai/promptParser';
import { getBuiltinSoundAssets } from './soundBank';

export const DEFAULT_LUCKY_VOICE_EFFECTS: VoiceEffectParams = {
  pitchShiftCents: 500, // +500 cents (cute cartoon robot child pitch)
  formantShift: 1.15,
  robotModulationRate: 18, // 18Hz gentle tremor/ring
  robotModulationDepth: 0.12, // subtle 12% blend to avoid distortion
  compressionRatio: 4.0,
  lowCutHz: 120,
  highBoostGain: 2.5,
  reverbMix: 0.08,
  volume: 1.0
};

// Formant frequency tables (F1, F2, F3 in Hz)
export const VOWEL_FORMANTS: Record<string, { f1: number; f2: number; f3: number }> = {
  a: { f1: 850, f2: 1600, f3: 2850 },
  e: { f1: 530, f2: 2100, f3: 3100 },
  i: { f1: 320, f2: 2600, f3: 3400 },
  o: { f1: 500, f2: 950, f3: 2600 },
  u: { f1: 350, f2: 800, f3: 2450 }
};

export function getVocalizationNotes(vocalization: EmotionalVocalizationType, startTime: number = 0.2): AudioNote[] {
  // Returns legacy notes for synthesizer track
  const notes: AudioNote[] = [];
  notes.push({
    time: startTime,
    duration: 0.35,
    frequency: 660,
    endFrequency: 880,
    type: 'formant',
    volume: 0.7,
    vocalization
  });
  return notes;
}

export function generateAudioTrack(parsed: ParsedPromptResult): AudioNote[] {
  const notes: AudioNote[] = [];
  notes.push({
    time: 0.2,
    duration: 0.4,
    frequency: 660,
    endFrequency: 880,
    type: 'formant',
    volume: 0.7
  });
  return notes;
}

// --------------------------------------------------------------------------
// Web Audio API Sample-Based Clip Engine with Real DSP Processing
// --------------------------------------------------------------------------
class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private limiterNode: DynamicsCompressorNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private soundAssetCache: Map<string, AudioBuffer> = new Map();

  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Limiter to prevent clipping on speaker
      this.limiterNode = this.ctx.createDynamicsCompressor();
      this.limiterNode.threshold.setValueAtTime(-2, this.ctx.currentTime);
      this.limiterNode.knee.setValueAtTime(6, this.ctx.currentTime);
      this.limiterNode.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.limiterNode.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.limiterNode.release.setValueAtTime(0.15, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);

      this.limiterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Pre-load and decode built-in real audio assets
  public async initSoundBank(): Promise<SoundAsset[]> {
    const assets = getBuiltinSoundAssets();
    for (const asset of assets) {
      if (asset.audioBase64 && !this.soundAssetCache.has(asset.id)) {
        try {
          const buf = await this.decodeBase64Wav(asset.audioBase64);
          this.soundAssetCache.set(asset.id, buf);
        } catch (e) {
          console.warn('Failed to pre-decode asset:', asset.id, e);
        }
      }
    }
    return assets;
  }

  // Play an actual real audio asset or clip with Lucky Bot DSP voice effects
  public async playSoundAsset(
    asset: SoundAsset | AudioClip, 
    effects: VoiceEffectParams = DEFAULT_LUCKY_VOICE_EFFECTS,
    applyEffects: boolean = true
  ) {
    const ctx = this.getContext();
    let buffer: AudioBuffer | null = null;

    if ('assetId' in asset) {
      buffer = this.soundAssetCache.get(asset.assetId) || null;
    } else if (this.soundAssetCache.has(asset.id)) {
      buffer = this.soundAssetCache.get(asset.id) || null;
    }

    if (!buffer && asset.audioBase64) {
      buffer = await this.decodeBase64Wav(asset.audioBase64);
      const cacheKey = 'assetId' in asset ? asset.assetId : asset.id;
      this.soundAssetCache.set(cacheKey, buffer);
    }

    if (!buffer) {
      console.warn('Sound asset buffer unavailable for playback:', asset);
      return;
    }

    this.playProcessedBuffer(buffer, effects, applyEffects);
  }

  // Plays a decoded buffer through the Lucky Bot DSP audio processing chain
  public playProcessedBuffer(
    buffer: AudioBuffer,
    fx: VoiceEffectParams = DEFAULT_LUCKY_VOICE_EFFECTS,
    applyEffects: boolean = true
  ) {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Pitch shifting via playback rate (semitones: cents / 100)
    if (applyEffects && fx.pitchShiftCents) {
      const rate = Math.pow(2, fx.pitchShiftCents / 1200);
      source.playbackRate.setValueAtTime(rate, now);
    }

    let lastNode: AudioNode = source;

    if (applyEffects) {
      // 1. High-pass filter (remove low rumble)
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(fx.lowCutHz || 120, now);
      lastNode.connect(hp);
      lastNode = hp;

      // 2. High-shelf boost (presence)
      const hs = ctx.createBiquadFilter();
      hs.type = 'highshelf';
      hs.frequency.setValueAtTime(3200, now);
      hs.gain.setValueAtTime(fx.highBoostGain || 2.5, now);
      lastNode.connect(hs);
      lastNode = hs;

      // 3. Gentle Robot Modulation (tremolo / ring mod blend)
      if (fx.robotModulationDepth > 0) {
        const modGain = ctx.createGain();
        const modOsc = ctx.createOscillator();
        modOsc.frequency.setValueAtTime(fx.robotModulationRate || 18, now);
        
        // Depth scale
        const depth = Math.min(0.4, fx.robotModulationDepth);
        modGain.gain.setValueAtTime(1.0 - depth, now);
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(depth, now);
        modOsc.connect(lfoGain.gain);
        modOsc.start(now);
        modOsc.stop(now + buffer.duration + 0.5);

        lastNode.connect(modGain);
        lastNode = modGain;
      }
    }

    // Output Gain
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(fx.volume || 1.0, now);
    lastNode.connect(gainNode);

    if (this.limiterNode) {
      gainNode.connect(this.limiterNode);
    } else {
      gainNode.connect(ctx.destination);
    }

    source.start(now);
  }

  // Play full multitrack timeline clips
  public playClipsTrack(clips: AudioClip[]) {
    const ctx = this.getContext();
    const baseTime = ctx.currentTime;

    clips.forEach(clip => {
      const startTime = baseTime + clip.time;
      const buffer = this.soundAssetCache.get(clip.assetId);
      if (buffer) {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(clip.volume || 1.0, startTime);
        source.connect(gain);
        if (this.limiterNode) gain.connect(this.limiterNode);
        source.start(startTime, clip.trimStart || 0, clip.duration);
      }
    });
  }

  // Play legacy oscillator notes (fallback/SFX)
  public playNote(note: AudioNote) {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(note.frequency, now);
    gain.gain.setValueAtTime(note.volume * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.duration);
    osc.connect(gain);
    if (this.limiterNode) gain.connect(this.limiterNode);
    osc.start(now);
    osc.stop(now + note.duration);
  }

  public playTrack(notes: AudioNote[]) {
    notes.forEach(n => this.playNote(n));
  }

  // Decode Base64 WAV into live AudioBuffer
  public async decodeBase64Wav(base64: string): Promise<AudioBuffer> {
    const ctx = this.getContext();
    const binary = typeof atob !== 'undefined' ? atob(base64) : Buffer.from(base64, 'base64').toString('binary');
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return await ctx.decodeAudioData(bytes.buffer as ArrayBuffer);
  }

  // Microphone recording
  public async startRecording(): Promise<boolean> {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return false;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };
      this.mediaRecorder.start();
      return true;
    } catch (e) {
      console.warn('Recording error:', e);
      return false;
    }
  }

  public stopRecording(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(null);
        return;
      }
      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.recordedChunks, { type: 'audio/wav' });
        this.mediaRecorder?.stream.getTracks().forEach(t => t.stop());
        this.mediaRecorder = null;
        resolve(audioBlob);
      };
      this.mediaRecorder.stop();
    });
  }

  public async decodeAudioData(arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
    const ctx = this.getContext();
    return await ctx.decodeAudioData(arrayBuffer);
  }

  // Export actual mixed audio as 16-bit 16kHz Mono PCM WAV
  public exportWav(
    notes: AudioNote[], 
    duration: number, 
    clips: AudioClip[] = []
  ): Uint8Array {
    const sampleRate = 16000;
    const totalSamples = Math.floor(duration * sampleRate);
    const audioBuffer = new Float32Array(totalSamples);

    // 1. Render Audio Clips (Real Audio Samples)
    clips.forEach(clip => {
      const buffer = this.soundAssetCache.get(clip.assetId);
      if (buffer) {
        const channelData = buffer.getChannelData(0);
        const startSample = Math.floor(clip.time * sampleRate);
        const clipSamples = Math.min(
          totalSamples - startSample, 
          Math.floor((clip.duration || buffer.duration) * sampleRate)
        );

        const rate = buffer.sampleRate / sampleRate;
        for (let s = 0; s < clipSamples; s++) {
          const srcIdx = Math.floor(s * rate);
          if (srcIdx < channelData.length && startSample + s < totalSamples) {
            audioBuffer[startSample + s] += channelData[srcIdx] * (clip.volume || 1.0);
          }
        }
      }
    });

    // 2. Render legacy notes if present
    notes.forEach(note => {
      const startSample = Math.floor(note.time * sampleRate);
      const noteSamples = Math.floor(note.duration * sampleRate);
      const endSample = Math.min(totalSamples, startSample + noteSamples);
      let phase = 0;
      for (let s = startSample; s < endSample; s++) {
        phase += (2 * Math.PI * note.frequency) / sampleRate;
        const sampleVal = Math.sin(phase);
        audioBuffer[s] += sampleVal * note.volume * 0.4;
      }
    });

    // Peak Normalization & Limiting
    let peak = 0;
    for (let i = 0; i < totalSamples; i++) {
      const abs = Math.abs(audioBuffer[i]);
      if (abs > peak) peak = abs;
    }
    const normFactor = peak > 0.95 ? 0.92 / peak : 1.0;

    // Encode standard 16-bit PCM WAV
    const wavBytes = new Uint8Array(44 + totalSamples * 2);
    const view = new DataView(wavBytes.buffer);

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + totalSamples * 2, true);
    writeString(view, 8, 'WAVE');

    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);

    writeString(view, 36, 'data');
    view.setUint32(40, totalSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < totalSamples; i++) {
      const s = Math.max(-1, Math.min(1, audioBuffer[i] * normFactor));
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
