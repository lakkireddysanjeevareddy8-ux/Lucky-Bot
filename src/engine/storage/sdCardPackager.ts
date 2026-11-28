import JSZip from 'jszip';
import { AnimationSequence, SoundAsset, SdCardManifest, SdLicenseEntry } from '../../types';
import { getBuiltinSoundAssets } from '../audio/soundBank';
import { getAllSoundAssetsFromDB } from './db';

/**
 * Generates an exportable FAT32 microSD Card content package formatted as:
 * /animations/
 * /sounds/voices/
 * /sounds/emotions/
 * /sounds/effects/
 * /motions/
 * /stories/
 * /assets/
 * /behaviours/
 * manifest.json
 * licenses.json
 */
export async function generateSdCardPackage(
  animations: AnimationSequence[],
  customAssets?: SoundAsset[]
): Promise<{ zipBlob: Blob; manifest: SdCardManifest; totalBytes: number }> {
  const zip = new JSZip();

  // Folders
  const animFolder = zip.folder('animations');
  const soundVoices = zip.folder('sounds/voices');
  const soundEmotions = zip.folder('sounds/emotions');
  const soundEffects = zip.folder('sounds/effects');
  const motionsFolder = zip.folder('motions');
  const storiesFolder = zip.folder('stories');
  const assetsFolder = zip.folder('assets');
  const behavioursFolder = zip.folder('behaviours');

  // Gather all sound assets (built-in + custom from IndexedDB)
  const builtin = getBuiltinSoundAssets();
  const dbCustom = customAssets || (await getAllSoundAssetsFromDB());
  const soundMap = new Map<string, SoundAsset>();

  builtin.forEach(s => soundMap.set(s.id, s));
  dbCustom.forEach(s => soundMap.set(s.id, s));

  // Determine needed sound assets across all animations to reuse shared files without duplicate storage
  const neededSoundIds = new Set<string>();
  animations.forEach(anim => {
    if (anim.audioClips) {
      anim.audioClips.forEach(c => neededSoundIds.add(c.assetId));
    }
  });

  // Ensure primary emotional voice assets are included as baseline
  builtin.forEach(b => neededSoundIds.add(b.id));

  let totalAudioBytes = 0;
  const manifestSounds: SdCardManifest['sounds'] = [];
  const licenses: SdLicenseEntry[] = [];

  for (const soundId of neededSoundIds) {
    const asset = soundMap.get(soundId);
    if (!asset || !asset.audioBase64) continue;

    // Decode base64 to binary byte array
    const binaryStr = typeof atob !== 'undefined' ? atob(asset.audioBase64) : Buffer.from(asset.audioBase64, 'base64').toString('binary');
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    totalAudioBytes += bytes.byteLength;

    // Subfolder based on category
    let subfolder = soundEffects;
    let folderPath = 'sounds/effects';
    if (asset.category === 'speech') {
      subfolder = soundVoices;
      folderPath = 'sounds/voices';
    } else if (asset.category === 'crying' || asset.category === 'laughter' || asset.category === 'yawn' || asset.category === 'sneeze' || asset.category === 'vocalization') {
      subfolder = soundEmotions;
      folderPath = 'sounds/emotions';
    }

    const fileName = `${asset.id}.wav`;
    const fullPath = `/${folderPath}/${fileName}`;
    subfolder?.file(fileName, bytes);

    manifestSounds.push({
      id: asset.id,
      name: asset.name,
      category: asset.category,
      filePath: fullPath,
      format: 'WAV_16BIT_16KHZ_MONO',
      sizeBytes: bytes.byteLength,
      license: asset.license || 'CC0-PublicDomain'
    });

    licenses.push({
      soundId: asset.id,
      name: asset.name,
      category: asset.category,
      source: asset.source,
      license: asset.license || 'CC0-PublicDomain',
      creator: 'Lucky Bot Audio Engineering Team',
      notes: '16-bit 16kHz Mono PCM for MAX98357A streaming'
    });
  }

  // 2. Package animations & motions
  const manifestAnimations: SdCardManifest['animations'] = [];
  animations.forEach(anim => {
    const animData = {
      id: anim.id,
      name: anim.name,
      duration: anim.duration,
      fps: anim.fps,
      emotion: anim.emotion,
      visualStyle: anim.visualStyle,
      servoFramesCount: anim.servoKeyframes.length,
      facialFramesCount: anim.facialKeyframes.length,
      audioClips: anim.audioClips || [],
      objects: anim.objects || [],
      vfx: anim.vfx || []
    };

    const animFileName = `${anim.id}.json`;
    animFolder?.file(animFileName, JSON.stringify(animData, null, 2));

    // Motion track as raw binary array of [time, yaw, leftArm, rightArm] for fast DMA stream
    const motionBytes = new Uint8Array(anim.servoKeyframes.length * 4);
    anim.servoKeyframes.forEach((f, idx) => {
      const o = idx * 4;
      motionBytes[o] = Math.min(255, Math.floor(f.time * 10)); // 0.1s steps
      motionBytes[o + 1] = Math.round(f.headYaw);
      motionBytes[o + 2] = Math.round(f.leftArm);
      motionBytes[o + 3] = Math.round(f.rightArm);
    });
    motionsFolder?.file(`${anim.id}.bin`, motionBytes);

    const soundRefs = (anim.audioClips || []).map(c => `sounds/${c.category === 'speech' ? 'voices' : 'emotions'}/${c.assetId}.wav`);

    manifestAnimations.push({
      id: anim.id,
      name: anim.name,
      filePath: `/animations/${animFileName}`,
      duration: anim.duration,
      fps: anim.fps,
      emotion: anim.emotion,
      soundFiles: soundRefs
    });
  });

  // 3. Manifest.json
  const manifest: SdCardManifest = {
    version: '3.0.0',
    robotName: 'Lucky Bot Companion',
    exportedAt: new Date().toISOString(),
    storage: {
      totalRequiredBytes: totalAudioBytes + 65536,
      totalRequiredMB: parseFloat(((totalAudioBytes + 65536) / (1024 * 1024)).toFixed(2)),
      sdCardCapacityGB: 16.0
    },
    animations: manifestAnimations,
    sounds: manifestSounds,
    behaviors: []
  };

  zip.file('manifest.json', JSON.stringify(manifest, null, 2));
  zip.file('licenses.json', JSON.stringify(licenses, null, 2));

  // Generate downloadable ZIP blob
  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });

  return {
    zipBlob,
    manifest,
    totalBytes: totalAudioBytes + 65536
  };
}
