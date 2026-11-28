import { ServoFrame, EmotionType, MotionIntensity } from '../../types';
import { ParsedPromptResult } from '../ai/promptParser';

export function generateServoAnimation(parsed: ParsedPromptResult): ServoFrame[] {
  const { emotion, duration, intensity, detectedActions } = parsed;
  const fps = 24;
  const totalFrames = Math.round(duration * fps);
  const frames: ServoFrame[] = [];

  // Intensity multiplier
  const intensityFactor = intensity === 'energetic' ? 1.3 : intensity === 'subtle' ? 0.6 : 1.0;

  // Servo Neutral Base Angles:
  // Head: 90° center (range 30° to 150°)
  // Left Arm: 90° horizontal, or 20° resting down (range 15° to 165°)
  // Right Arm: 90° horizontal, or 160° resting down (range 15° to 165°)

  for (let i = 0; i <= totalFrames; i++) {
    const time = i / fps;
    const progress = time / duration; // 0.0 to 1.0

    // Organic micro-breathing idle jitter (gives life to the robot even when still)
    const microBreathing = Math.sin(time * 2.5) * 1.5;

    let headYaw = 90;
    let leftArm = 30;
    let rightArm = 150;

    if (detectedActions.armsFlap || emotion === 'celebrating' || emotion === 'excited') {
      // Enthusiastic Arm Flapping with safe physical speed
      const flapFreq = intensity === 'energetic' ? 6.5 : 5.0;
      const flapAngle = Math.sin(time * flapFreq) * 36 * intensityFactor;
      leftArm = 90 + flapAngle;
      rightArm = 90 - flapAngle;
      headYaw = 90 + Math.sin(time * (flapFreq / 2)) * 14 * intensityFactor;
    } else if (detectedActions.armsWave) {
      // Waving with Right Arm
      leftArm = 40;
      rightArm = 145 + Math.sin(time * 6.0) * 25;
      headYaw = 80 + Math.sin(time * 3.0) * 8;
    } else if (detectedActions.headScan) {
      // Scanning Left and Right
      headYaw = 90 + Math.sin(progress * Math.PI * 2) * 35 * intensityFactor;
      leftArm = 35 + Math.sin(time * 2.5) * 8;
      rightArm = 145 - Math.sin(time * 2.5) * 8;
    } else {
      // Emotion-specific motion profiles
      switch (emotion) {
        case 'happy':
          headYaw = 90 + Math.sin(time * 3.0) * 12 * intensityFactor;
          leftArm = 60 + Math.sin(time * 4.5) * 22 * intensityFactor;
          rightArm = 120 - Math.sin(time * 4.5) * 22 * intensityFactor;
          break;

        case 'sad':
          // Head droops slightly, arms down and sluggish
          headYaw = 90 + Math.sin(time * 1.5) * 5;
          leftArm = 18 + Math.sin(time * 1.2) * 4;
          rightArm = 162 - Math.sin(time * 1.2) * 4;
          break;

        case 'angry':
          // Rapid jerky head shakes, arms held high and aggressive
          headYaw = 90 + (Math.sin(time * 8) > 0 ? 14 : -14) * intensityFactor;
          leftArm = 125 + Math.sin(time * 6) * 12;
          rightArm = 55 - Math.sin(time * 6) * 12;
          break;

        case 'curious':
          // Inquisitive head tilt
          headYaw = 90 + (progress < 0.6 ? 22 : -12);
          leftArm = 55;
          rightArm = 135;
          break;

        case 'dizzy':
          headYaw = 90 + Math.sin(time * 4) * 35;
          leftArm = 85 + Math.sin(time * 4.5) * 30;
          rightArm = 95 + Math.cos(time * 4) * 30;
          break;

        case 'sleepy':
          headYaw = 90 + Math.sin(time * 1.0) * 8;
          leftArm = 20 + microBreathing;
          rightArm = 160 - microBreathing;
          break;

        case 'love':
          headYaw = 90 + Math.sin(time * 2.5) * 10;
          leftArm = 80 + Math.sin(time * 3.0) * 16;
          rightArm = 100 - Math.sin(time * 3.0) * 16;
          break;

        default:
          headYaw = 90 + Math.sin(time * 2.0) * 10;
          leftArm = 35 + microBreathing;
          rightArm = 145 - microBreathing;
          break;
      }
    }

    // Smooth entry and exit to ensure graceful starts and ends at neutral
    const easeEnvelope = Math.sin(progress * Math.PI);
    let finalHead = 90 + (headYaw - 90) * easeEnvelope;
    let finalLeft = 30 + (leftArm - 30) * easeEnvelope;
    let finalRight = 150 + (rightArm - 150) * easeEnvelope;

    // Velocity Clamping against previous frame to guarantee SG90 safety (< 420 deg/s)
    if (frames.length > 0) {
      const prev = frames[frames.length - 1];
      const maxDelta = 400 / fps; // max ~16.6 degrees per frame
      finalHead = clamp(finalHead, prev.headYaw - maxDelta, prev.headYaw + maxDelta);
      finalLeft = clamp(finalLeft, prev.leftArm - maxDelta, prev.leftArm + maxDelta);
      finalRight = clamp(finalRight, prev.rightArm - maxDelta, prev.rightArm + maxDelta);
    }

    frames.push({
      time,
      headYaw: Math.round(clamp(finalHead, 20, 160)),
      leftArm: Math.round(clamp(finalLeft, 15, 165)),
      rightArm: Math.round(clamp(finalRight, 15, 165))
    });
  }

  return frames;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
