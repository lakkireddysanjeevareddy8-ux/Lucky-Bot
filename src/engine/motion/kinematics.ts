import { ServoFrame, EmotionType, MotionIntensity, HardwareConfig } from '../../types';
import { ParsedPromptResult } from '../ai/promptParser';

export function generateServoAnimation(
  parsed: ParsedPromptResult, 
  hardwareConfig?: HardwareConfig
): ServoFrame[] {
  const { emotion, duration, intensity, detectedActions } = parsed;
  const fps = 24;
  const totalFrames = Math.round(duration * fps);
  const frames: ServoFrame[] = [];

  const intensityFactor = intensity === 'energetic' ? 1.25 : intensity === 'subtle' ? 0.6 : 1.0;
  const trim = hardwareConfig?.servoCalibration || {
    headTrim: 0,
    leftTrim: 0,
    rightTrim: 0,
    headInvert: false,
    leftInvert: false,
    rightInvert: false,
    maxSpeedDegPerSec: 380,
    maxAccDegPerSec2: 1200
  };

  let prevHead = 90;
  let prevLeft = 30;
  let prevRight = 150;

  for (let i = 0; i <= totalFrames; i++) {
    const time = i / fps;
    const progress = time / duration;

    const microBreathing = Math.sin(time * 2.5) * 1.5;
    let headYaw = 90;
    let leftArm = 30;
    let rightArm = 150;

    if (detectedActions.armsFlap || emotion === 'celebrating' || emotion === 'excited') {
      const flapFreq = intensity === 'energetic' ? 6.5 : 5.0;
      const flapAngle = Math.sin(time * flapFreq) * 36 * intensityFactor;
      leftArm = 90 + flapAngle;
      rightArm = 90 - flapAngle;
      headYaw = 90 + Math.sin(time * (flapFreq / 2)) * 14 * intensityFactor;
    } else if (detectedActions.armsWave) {
      leftArm = 40;
      rightArm = 145 + Math.sin(time * 6.0) * 25;
      headYaw = 80 + Math.sin(time * 3.0) * 8;
    } else if (detectedActions.headScan) {
      headYaw = 90 + Math.sin(progress * Math.PI * 2) * 35 * intensityFactor;
      leftArm = 35 + Math.sin(time * 2.5) * 8;
      rightArm = 145 - Math.sin(time * 2.5) * 8;
    } else {
      switch (emotion) {
        case 'happy':
          headYaw = 90 + Math.sin(time * 3.0) * 12 * intensityFactor;
          leftArm = 60 + Math.sin(time * 4.5) * 22 * intensityFactor;
          rightArm = 120 - Math.sin(time * 4.5) * 22 * intensityFactor;
          break;

        case 'sad':
        case 'crying':
          headYaw = 90 + Math.sin(time * 1.5) * 5;
          leftArm = 140; // hands cover face
          rightArm = 35;
          break;

        case 'angry':
        case 'irritated':
          headYaw = 90 + (Math.sin(time * 8) > 0 ? 14 : -14) * intensityFactor;
          leftArm = 125 + Math.sin(time * 6) * 12;
          rightArm = 55 - Math.sin(time * 6) * 12;
          break;

        case 'curious':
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

    const easeEnvelope = Math.sin(progress * Math.PI);
    let finalHead = 90 + (headYaw - 90) * easeEnvelope;
    let finalLeft = 30 + (leftArm - 30) * easeEnvelope;
    let finalRight = 150 + (rightArm - 150) * easeEnvelope;

    // Apply Inversion if configured
    if (trim.headInvert) finalHead = 180 - finalHead;
    if (trim.leftInvert) finalLeft = 180 - finalLeft;
    if (trim.rightInvert) finalRight = 180 - finalRight;

    // Apply Calibration Trims
    finalHead += trim.headTrim;
    finalLeft += trim.leftTrim;
    finalRight += trim.rightTrim;

    // Strict velocity clamp per frame to guarantee SG90 safety (< 380 deg/s)
    const maxDelta = (trim.maxSpeedDegPerSec || 380) / fps;
    finalHead = clamp(finalHead, prevHead - maxDelta, prevHead + maxDelta);
    finalLeft = clamp(finalLeft, prevLeft - maxDelta, prevLeft + maxDelta);
    finalRight = clamp(finalRight, prevRight - maxDelta, prevRight + maxDelta);

    prevHead = finalHead;
    prevLeft = finalLeft;
    prevRight = finalRight;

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
