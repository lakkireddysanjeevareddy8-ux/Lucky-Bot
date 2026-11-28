import { AnimationSequence, QualityValidationReport } from '../../types';

export function validateAnimationQuality(seq: AnimationSequence): QualityValidationReport {
  const warnings: string[] = [];
  const recommendations: string[] = [];
  let score = 100;

  // 1. Servo Velocity Check (SG90 limit: ~450 deg/s without gear strain)
  let maxServoVelocity = 0;
  for (let i = 1; i < seq.servoKeyframes.length; i++) {
    const prev = seq.servoKeyframes[i - 1];
    const curr = seq.servoKeyframes[i];
    const dt = curr.time - prev.time;
    if (dt > 0) {
      const vHead = Math.abs(curr.headYaw - prev.headYaw) / dt;
      const vLeft = Math.abs(curr.leftArm - prev.leftArm) / dt;
      const vRight = Math.abs(curr.rightArm - prev.rightArm) / dt;
      const maxV = Math.max(vHead, vLeft, vRight);
      if (maxV > maxServoVelocity) maxServoVelocity = maxV;
    }
  }

  const servoSpeedValid = maxServoVelocity <= 480;
  if (!servoSpeedValid) {
    score -= 15;
    warnings.push(`Peak servo angular velocity (${Math.round(maxServoVelocity)}°/s) exceeds recommended SG90 safety limit (480°/s).`);
    recommendations.push('Add trajectory smoothing or ease-in-out curve in Motion Studio to prevent gear wear and power spikes.');
  }

  // 2. Audio Headroom & Clipping Check
  let maxAudioAmp = 0;
  seq.audioNotes.forEach(note => {
    if (note.volume > maxAudioAmp) maxAudioAmp = note.volume;
  });
  const audioClipping = maxAudioAmp > 0.95;
  if (audioClipping) {
    score -= 10;
    warnings.push('Peak audio output volume approaches 1.0, which may cause digital clipping on the MAX98357A I2S amplifier.');
    recommendations.push('Keep individual note volume below 0.85 in Sound Studio.');
  }

  // 3. Frame Rate & Hardware Memory Estimation
  const frameCount = seq.facialKeyframes.length;
  // Raw 320x240 RGB565 frame is 320 * 240 * 2 = 153,600 bytes.
  // With procedural/vector encoding or delta RLE, each frame is ~1.8 KB.
  const estimatedFlashBytes = Math.round(frameCount * 1850 + seq.audioNotes.length * 64);
  const estimatedPsramBytes = 320 * 240 * 2 * 2; // Double buffered frame buffer in PSRAM = 307.2 KB

  // ESP32-S3 SPI TFT display throughput
  const estimatedFps = Math.min(seq.fps, 28);

  // 4. Emotional Coherence Check
  const hasMatchingFacialEmotion = seq.storyboard.some(b => b.emotion === seq.emotion);
  const emotionalSyncScore = hasMatchingFacialEmotion ? 95 : 80;

  if (seq.duration > 8.0) {
    warnings.push('Sequence duration exceeds 8 seconds. For companion robots, short punchy animations (2-4s) maintain high responsiveness.');
  }

  return {
    score: Math.max(0, score),
    passed: score >= 75 && servoSpeedValid,
    servoSpeedValid,
    servoMaxVelocity: Math.round(maxServoVelocity),
    audioClipping,
    maxAudioAmplitude: maxAudioAmp,
    estimatedFps,
    estimatedFlashBytes,
    estimatedPsramBytes,
    emotionalSyncScore,
    warnings,
    recommendations
  };
}
