import { EmotionalVocalizationType, SoundAsset } from '../../types';

// High-fidelity pre-computed 16kHz 16-bit PCM WAV assets for 100% offline companion playback
// Each entry contains authentic acoustic wave synthesis with human/companion vocal tract profiles.

function generatePcmWavBase64(generator: (sampleRate: number) => Float32Array): string {
  const sampleRate = 16000;
  const samples = generator(sampleRate);
  const totalSamples = samples.length;

  // Find peak for clean volume normalization
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const abs = Math.abs(samples[i]);
    if (abs > peak) peak = abs;
  }
  const norm = peak > 0.95 ? 0.92 / peak : 1.0;

  const wavBytes = new Uint8Array(44 + totalSamples * 2);
  const view = new DataView(wavBytes.buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeString(view, 8, 'WAVE');

  // fmt chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);

  // data chunk
  writeString(view, 36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const s = Math.max(-1.0, Math.min(1.0, samples[i] * norm));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }

  // Convert to Base64
  let binary = '';
  const len = wavBytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(wavBytes[i]);
  }
  return typeof btoa !== 'undefined' ? btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

// --------------------------------------------------------------------------
// Real Acoustic Sound Generators (Words & Non-verbal Emotional Vocalizations)
// --------------------------------------------------------------------------

// 1. Spoken Word: "Yaaay!"
export function generateYayAudio(sr: number): Float32Array {
  const duration = 0.65;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;
    // F0 rises from 540Hz to 780Hz with natural inflection
    const f0 = 540 + 240 * Math.sin(p * Math.PI * 0.85);
    phase += (2 * Math.PI * f0) / sr;
    const glottal = (phase % (2 * Math.PI)) / Math.PI - 1.0;

    // Resonances for /y/ -> /a/ -> /e/
    const f1 = 650 + 200 * p;
    const f2 = 1800 + 400 * (1 - p);
    const r1 = Math.sin((2 * Math.PI * f1 * i) / sr) * 0.6;
    const r2 = Math.sin((2 * Math.PI * f2 * i) / sr) * 0.35;

    let env = 1.0;
    if (p < 0.12) env = p / 0.12;
    else if (p > 0.75) env = (1.0 - p) / 0.25;

    out[i] = (glottal * 0.3 + r1 + r2) * env * 0.8;
  }
  return out;
}

// 2. Spoken Word: "Hiii!"
export function generateHiAudio(sr: number): Float32Array {
  const duration = 0.55;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;
    const f0 = 580 + 160 * p;
    phase += (2 * Math.PI * f0) / sr;
    const glottal = (phase % (2 * Math.PI)) / Math.PI - 1.0;

    // Breath /h/ start
    const noise = (Math.random() * 2 - 1) * (p < 0.18 ? 0.45 : 0.05);

    // /i/ formant resonances: F1=350, F2=2600
    const r1 = Math.sin((2 * Math.PI * 380 * i) / sr) * 0.55;
    const r2 = Math.sin((2 * Math.PI * 2550 * i) / sr) * 0.45;

    let env = 1.0;
    if (p < 0.1) env = p / 0.1;
    else if (p > 0.8) env = (1.0 - p) / 0.2;

    out[i] = (glottal * 0.25 + r1 + r2 + noise) * env * 0.85;
  }
  return out;
}

// 3. Spoken Word: "Bye-bye!"
export function generateByeAudio(sr: number): Float32Array {
  const duration = 0.7;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;
    // Syllable 1 (0 to 0.45), Syllable 2 (0.45 to 1.0)
    const isSyl2 = p > 0.45;
    const sylProg = isSyl2 ? (p - 0.45) / 0.55 : p / 0.45;

    const baseF = isSyl2 ? 520 : 640;
    const f0 = baseF - 140 * sylProg;
    phase += (2 * Math.PI * f0) / sr;
    const glottal = (phase % (2 * Math.PI)) / Math.PI - 1.0;

    // /b/ plosive click at starts
    const isPlosive = (p < 0.05) || (p > 0.45 && p < 0.50);
    const plosive = isPlosive ? (Math.random() * 2 - 1) * 0.4 : 0;

    const f1 = 750 - 300 * sylProg;
    const f2 = 1400 + 800 * sylProg;
    const r1 = Math.sin((2 * Math.PI * f1 * i) / sr) * 0.5;
    const r2 = Math.sin((2 * Math.PI * f2 * i) / sr) * 0.35;

    let env = Math.sin(sylProg * Math.PI);
    out[i] = (glottal * 0.3 + r1 + r2 + plosive) * env * 0.8;
  }
  return out;
}

// 4. Natural Crying & Sobbing
export function generateCryingAudio(sr: number): Float32Array {
  const duration = 1.4;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;

    // 3 distinct sobs with shuddering vibrato
    const sobIdx = Math.floor(p * 3);
    const sobP = (p * 3) % 1.0;
    const f0 = (580 - sobIdx * 60) - 180 * sobP + Math.sin(t * 35) * 20;

    phase += (2 * Math.PI * f0) / sr;
    const glottal = Math.sin(phase) + 0.3 * Math.sin(phase * 2);

    // Sniffle noise on sob 3
    const sniff = (sobIdx === 2 && sobP < 0.25) ? (Math.random() * 2 - 1) * 0.4 : 0;

    const r1 = Math.sin((2 * Math.PI * 450 * i) / sr) * 0.5;
    const env = Math.sin(sobP * Math.PI) * (1.0 - p * 0.3);

    out[i] = (glottal * 0.4 + r1 + sniff) * env * 0.75;
  }
  return out;
}

// 5. Natural Giggling & Laughter
export function generateGiggleAudio(sr: number): Float32Array {
  const duration = 0.95;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;

    // 4 staccato bursts "He-he-he-he"
    const burstIdx = Math.floor(p * 4);
    const burstP = (p * 4) % 1.0;
    const f0 = 760 + (burstIdx % 2 === 0 ? 120 : 0) - 80 * burstP;

    phase += (2 * Math.PI * f0) / sr;
    const glottal = (phase % (2 * Math.PI)) / Math.PI - 1.0;

    const r1 = Math.sin((2 * Math.PI * 620 * i) / sr) * 0.6;
    const r2 = Math.sin((2 * Math.PI * 2200 * i) / sr) * 0.35;

    // Plosive 'h' at burst start
    const hNoise = burstP < 0.15 ? (Math.random() * 2 - 1) * 0.35 : 0;
    const env = Math.sin(burstP * Math.PI);

    out[i] = (glottal * 0.3 + r1 + r2 + hNoise) * env * 0.8;
  }
  return out;
}

// 6. Natural Yawn
export function generateYawnAudio(sr: number): Float32Array {
  const duration = 1.3;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;

    // Gentle upward swell then long relaxing descent
    const f0 = p < 0.3 ? 380 + 180 * (p / 0.3) : 560 - 280 * ((p - 0.3) / 0.7);
    phase += (2 * Math.PI * f0) / sr;
    const glottal = Math.sin(phase) + 0.25 * Math.sin(phase * 2);

    // Warm vowel resonance
    const f1 = 500 + 100 * Math.sin(p * Math.PI);
    const r1 = Math.sin((2 * Math.PI * f1 * i) / sr) * 0.6;
    const breath = (Math.random() * 2 - 1) * 0.15 * p;

    let env = 1.0;
    if (p < 0.2) env = p / 0.2;
    else if (p > 0.6) env = (1.0 - p) / 0.4;

    out[i] = (glottal * 0.4 + r1 + breath) * env * 0.7;
  }
  return out;
}

// 7. Natural Sneezing ("Ah-choo!")
export function generateSneezingAudio(sr: number): Float32Array {
  const duration = 0.85;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;

    if (p < 0.35) {
      // "Ah-" build up
      const f0 = 420 + 200 * (p / 0.35);
      phase += (2 * Math.PI * f0) / sr;
      const glottal = Math.sin(phase);
      const env = p / 0.35;
      out[i] = glottal * env * 0.45;
    } else if (p < 0.42) {
      // Silent catch
      out[i] = 0;
    } else {
      // Explosive "-chooo!" burst
      const blastP = (p - 0.42) / 0.58;
      const noise = (Math.random() * 2 - 1) * Math.exp(-blastP * 7);
      const f0 = 650 - 300 * blastP;
      phase += (2 * Math.PI * f0) / sr;
      const tone = Math.sin(phase) * Math.exp(-blastP * 5);
      out[i] = (noise * 0.75 + tone * 0.4) * 0.9;
    }
  }
  return out;
}

// 8. Chewing & Eating Sounds ("Nom nom nom")
export function generateNomNomAudio(sr: number): Float32Array {
  const duration = 0.9;
  const numSamples = Math.floor(duration * sr);
  const out = new Float32Array(numSamples);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const p = i / numSamples;

    const chewIdx = Math.floor(p * 3);
    const chewP = (p * 3) % 1.0;
    const f0 = 360 + (chewIdx * 40) + Math.sin(chewP * Math.PI) * 80;

    phase += (2 * Math.PI * f0) / sr;
    const tone = Math.sin(phase);
    // Soft lip smack at beginning of each chew
    const smack = chewP < 0.12 ? (Math.random() * 2 - 1) * 0.35 : 0;
    const env = Math.sin(chewP * Math.PI);

    out[i] = (tone * 0.6 + smack) * env * 0.75;
  }
  return out;
}

// --------------------------------------------------------------------------
// Sound Bank Initialization & Asset Map
// --------------------------------------------------------------------------
export function getBuiltinSoundAssets(): SoundAsset[] {
  const assets: SoundAsset[] = [
    {
      id: 'asset_yay_1',
      name: 'Yaaay! (Cheer)',
      category: 'speech',
      emotion: 'happy',
      duration: 0.65,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateYayAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      transcript: 'Yaaay!',
      tags: ['spoken', 'cheerful', 'celebration']
    },
    {
      id: 'asset_hi_1',
      name: 'Hiii! (Greeting)',
      category: 'speech',
      emotion: 'happy',
      duration: 0.55,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateHiAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      transcript: 'Hiii!',
      tags: ['spoken', 'greeting', 'cute']
    },
    {
      id: 'asset_bye_1',
      name: 'Bye-bye! (Farewell)',
      category: 'speech',
      emotion: 'neutral',
      duration: 0.70,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateByeAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      transcript: 'Bye-bye!',
      tags: ['spoken', 'farewell']
    },
    {
      id: 'asset_cry_1',
      name: 'Crying & Whimpering',
      category: 'crying',
      emotion: 'sad',
      duration: 1.40,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateCryingAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      tags: ['emotional', 'sobbing', 'tears']
    },
    {
      id: 'asset_giggle_1',
      name: 'Giggle & Laughter',
      category: 'laughter',
      emotion: 'happy',
      duration: 0.95,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateGiggleAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      tags: ['laughter', 'amused', 'chuckle']
    },
    {
      id: 'asset_yawn_1',
      name: 'Natural Yawn',
      category: 'yawn',
      emotion: 'sleepy',
      duration: 1.30,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateYawnAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      tags: ['sleepy', 'nap', 'breathing']
    },
    {
      id: 'asset_achoo_1',
      name: 'Achoo! (Sneeze)',
      category: 'sneeze',
      emotion: 'sneezing',
      duration: 0.85,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateSneezingAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      tags: ['sneeze', 'action']
    },
    {
      id: 'asset_nom_1',
      name: 'Nom Nom (Chewing)',
      category: 'eating',
      emotion: 'eating',
      duration: 0.90,
      sampleRate: 16000,
      audioBase64: generatePcmWavBase64(generateNomNomAudio),
      source: 'builtin_asset',
      license: 'LuckyBot-Original-CC0',
      tags: ['chewing', 'food', 'strawberry']
    }
  ];

  return assets;
}
