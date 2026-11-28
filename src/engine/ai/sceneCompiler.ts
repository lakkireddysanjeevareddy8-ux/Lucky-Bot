import { 
  SceneBeat, 
  FacialFrame, 
  EyeParams, 
  MouthParams, 
  AccessoryParams, 
  EyebrowParams, 
  ServoFrame, 
  AudioNote, 
  AudioClip,
  ObjectKeyframe, 
  VfxKeyframe, 
  VisualStyleType, 
  HardwareConfig,
  EmotionType,
  EmotionalVocalizationType
} from '../../types';
import { getVocalizationNotes } from '../audio/synth';
import { getBuiltinSoundAssets } from '../audio/soundBank';

export interface CompiledSceneResult {
  duration: number;
  fps: number;
  facialKeyframes: FacialFrame[];
  servoKeyframes: ServoFrame[];
  audioNotes: AudioNote[];
  audioClips: AudioClip[];
  objects: ObjectKeyframe[];
  vfx: VfxKeyframe[];
}

export function compileSceneBeats(
  beats: SceneBeat[],
  duration: number,
  visualStyle: VisualStyleType = 'lucky_signature',
  hardwareConfig?: HardwareConfig
): CompiledSceneResult {
  const fps = 24;
  const totalFrames = Math.max(24, Math.round(duration * fps));
  const facialKeyframes: FacialFrame[] = [];
  const servoKeyframes: ServoFrame[] = [];
  const audioNotes: AudioNote[] = [];
  const audioClips: AudioClip[] = [];
  const compiledObjects: ObjectKeyframe[] = [];
  const compiledVfx: VfxKeyframe[] = [];
  const availableAssets = getBuiltinSoundAssets();

  // 1. Compile Objects across beats
  beats.forEach(beat => {
    beat.objectIntents.forEach((objIntent, objIndex) => {
      const startX = objIntent.startPos[0];
      const startY = objIntent.startPos[1];
      const endX = objIntent.endPos[0];
      const endY = objIntent.endPos[1];

      compiledObjects.push({
        id: `obj_${beat.id}_${objIndex}`,
        type: objIntent.type,
        name: objIntent.type.replace('_', ' '),
        time: beat.startTime,
        duration: beat.duration,
        x: startX,
        y: startY,
        scaleX: 1.0,
        scaleY: 1.0,
        rotation: 0,
        opacity: 1.0,
        state: objIntent.action,
        pathType: objIntent.type === 'mosquito' ? 'erratic_buzz' : 
                  objIntent.type === 'butterfly' ? 'sine_wave' : 
                  objIntent.type === 'ball' ? 'bounce' : 'linear'
      });
    });

    // 2. Compile VFX across beats
    beat.vfxIntents.forEach((vfxIntent, vfxIndex) => {
      compiledVfx.push({
        id: `vfx_${beat.id}_${vfxIndex}`,
        type: vfxIntent.type,
        time: beat.startTime,
        duration: beat.duration,
        x: vfxIntent.position[0],
        y: vfxIntent.position[1],
        intensity: vfxIntent.intensity
      });
    });

    // 3. Compile Real Audio Clips & Audio Notes across beats
    beat.audioIntents.forEach((audIntent) => {
      const clipTime = Math.min(duration - 0.2, beat.startTime + audIntent.timingOffset);
      const matchedAsset = availableAssets.find(a => 
        a.category === audIntent.category || 
        a.emotion === beat.emotion
      ) || availableAssets[0];

      if (matchedAsset) {
        audioClips.push({
          id: `clip_${beat.id}_${clipTime}`,
          assetId: matchedAsset.id,
          name: matchedAsset.name,
          time: clipTime,
          duration: Math.min(beat.duration, matchedAsset.duration),
          trimStart: 0,
          trimEnd: matchedAsset.duration,
          volume: 1.0,
          category: matchedAsset.category,
          audioBase64: matchedAsset.audioBase64,
          transcript: matchedAsset.transcript
        });
      }

      const generatedNotes = compileAudioIntent(audIntent.category, clipTime, beat.emotion);
      audioNotes.push(...generatedNotes);
    });
  });

  // 2. Generate frame-by-frame continuous facial and servo animation
  let currentHead = 90;
  let currentLeft = 30;
  let currentRight = 150;

  for (let frameIdx = 0; frameIdx <= totalFrames; frameIdx++) {
    const time = frameIdx / fps;
    const progress = Math.min(1.0, time / duration);

    // Find active beat
    const activeBeat = beats.find(b => time >= b.startTime && time < b.startTime + b.duration) || beats[beats.length - 1];
    const beatProgress = activeBeat 
      ? Math.max(0, Math.min(1, (time - activeBeat.startTime) / Math.max(0.01, activeBeat.duration)))
      : progress;

    // A. Object position at this specific frame
    let activeObjectCoord: [number, number] | null = null;
    const activeBeatObject = activeBeat?.objectIntents[0];
    if (activeBeatObject) {
      const [x0, y0] = activeBeatObject.startPos;
      const [x1, y1] = activeBeatObject.endPos;
      let objX = x0 + (x1 - x0) * beatProgress;
      let objY = y0 + (y1 - y0) * beatProgress;

      if (activeBeatObject.type === 'mosquito') {
        // High-frequency erratic buzz
        objX += Math.sin(time * 35) * 12 + Math.cos(time * 22) * 8;
        objY += Math.cos(time * 28) * 10 + Math.sin(time * 18) * 6;
      } else if (activeBeatObject.type === 'butterfly') {
        objX += Math.sin(time * 6) * 10;
        objY += Math.sin(time * 12) * 8;
      } else if (activeBeatObject.type === 'ball') {
        objY += Math.abs(Math.sin(time * 8)) * -25;
      }

      activeObjectCoord = [Math.max(10, Math.min(310, objX)), Math.max(10, Math.min(230, objY))];
    }

    // B. Pupil Tracking: Track moving object or expressive direction
    let targetPupilX = 0;
    let targetPupilY = 0;

    if (activeBeat?.facialIntent.pupilTrackingTarget === 'object' && activeObjectCoord) {
      // Map 320x240 screen coord to pupil offsets (-16 to +16)
      targetPupilX = ((activeObjectCoord[0] - 160) / 160) * 15;
      targetPupilY = ((activeObjectCoord[1] - 110) / 110) * 12;
    } else if (activeBeat?.facialIntent.pupilTrackingTarget === 'look_up') {
      targetPupilY = -12;
      targetPupilX = Math.sin(time * 2) * 4;
    } else if (activeBeat?.facialIntent.pupilTrackingTarget === 'look_down') {
      targetPupilY = 10;
    } else if (activeBeat?.facialIntent.pupilTrackingTarget === 'wander') {
      targetPupilX = Math.sin(time * 3) * 8;
      targetPupilY = Math.cos(time * 2.5) * 5;
    } else {
      // Subtle micro-saccades
      targetPupilX = Math.sin(time * 2.8) * 3;
      targetPupilY = Math.cos(time * 2.1) * 2.5;
    }

    // C. Natural Blinking & Double Blinking
    let blinkAmount = 0;
    if (activeBeat?.facialIntent.blinkPattern === 'double_blink') {
      if ((beatProgress > 0.15 && beatProgress < 0.25) || (beatProgress > 0.32 && beatProgress < 0.42)) {
        blinkAmount = Math.sin((beatProgress % 0.15 / 0.10) * Math.PI);
      }
    } else if (activeBeat?.facialIntent.blinkPattern === 'flutter') {
      blinkAmount = Math.abs(Math.sin(time * 16)) * 0.7;
    } else if (activeBeat?.facialIntent.blinkPattern === 'normal') {
      if (beatProgress > 0.45 && beatProgress < 0.55) {
        blinkAmount = Math.sin(((beatProgress - 0.45) / 0.10) * Math.PI);
      }
    }

    // D. Eyebrow articulation
    let eyebrowAngle = 0;
    let eyebrowY = -18;
    let eyebrowCurve = 0;
    if (activeBeat?.facialIntent.eyebrowState === 'furrowed_angry') {
      eyebrowAngle = 26;
      eyebrowY = -10;
      eyebrowCurve = 1.0;
    } else if (activeBeat?.facialIntent.eyebrowState === 'sad_inner_raised') {
      eyebrowAngle = -22;
      eyebrowY = -12;
      eyebrowCurve = -0.5;
    } else if (activeBeat?.facialIntent.eyebrowState === 'raised') {
      eyebrowAngle = 0;
      eyebrowY = -24;
      eyebrowCurve = -0.8;
    } else if (activeBeat?.facialIntent.eyebrowState === 'skeptical_one_up') {
      eyebrowAngle = 12;
      eyebrowY = -14;
    }

    const leftEyebrow: EyebrowParams = {
      visible: true,
      y: eyebrowY,
      angle: eyebrowAngle,
      curve: eyebrowCurve,
      thickness: 3.5,
      length: 38
    };

    const rightEyebrow: EyebrowParams = {
      visible: true,
      y: activeBeat?.facialIntent.eyebrowState === 'skeptical_one_up' ? -26 : eyebrowY,
      angle: -eyebrowAngle,
      curve: eyebrowCurve,
      thickness: 3.5,
      length: 38
    };

    // E. Eye Shapes & Eyelid Angles
    const eyeShape = activeBeat?.facialIntent.eyeShape || 'normal';
    const isWinking = activeBeat?.facialIntent.blinkPattern === 'winking';
    const eyelidTopLeft = Math.min(1, Math.max(0, blinkAmount + (activeBeat?.facialIntent.eyeSquint ? 0.35 : 0)));
    const eyelidTopRight = isWinking ? 0.95 : Math.min(1, Math.max(0, blinkAmount + (activeBeat?.facialIntent.eyeSquint ? 0.35 : 0)));

    const leftEye: EyeParams = {
      x: -65,
      y: 0,
      width: 54,
      height: 72,
      pupilX: targetPupilX,
      pupilY: targetPupilY,
      pupilSize: activeBeat?.emotion === 'surprised' ? 6 : activeBeat?.emotion === 'love' ? 14 : 10,
      eyelidTop: eyelidTopLeft,
      eyelidBottom: activeBeat?.facialIntent.eyeSquint ? 0.3 : 0,
      eyelidAngle: -eyebrowAngle * 0.6,
      glowIntensity: 0.85,
      shape: eyeShape,
      color: '#00f0ff',
      eyebrow: leftEyebrow,
      squashX: activeBeat?.emotion === 'surprised' ? 0.85 : 1.0,
      squashY: activeBeat?.emotion === 'surprised' ? 1.25 : 1.0
    };

    const rightEye: EyeParams = {
      x: 65,
      y: 0,
      width: 54,
      height: 72,
      pupilX: targetPupilX,
      pupilY: targetPupilY,
      pupilSize: activeBeat?.emotion === 'surprised' ? 6 : activeBeat?.emotion === 'love' ? 14 : 10,
      eyelidTop: eyelidTopRight,
      eyelidBottom: activeBeat?.facialIntent.eyeSquint ? 0.3 : 0,
      eyelidAngle: eyebrowAngle * 0.6,
      glowIntensity: 0.85,
      shape: eyeShape,
      color: '#00f0ff',
      eyebrow: rightEyebrow,
      squashX: activeBeat?.emotion === 'surprised' ? 0.85 : 1.0,
      squashY: activeBeat?.emotion === 'surprised' ? 1.25 : 1.0
    };

    // F. Mouth Morphing
    const mouthType = activeBeat?.facialIntent.mouthType || 'smile';
    let mouthCurve = 0.5;
    let mouthHeight = 14;
    let teethVisible = false;
    let puffCheeks = false;

    if (mouthType === 'eat_chew') {
      mouthHeight = 12 + Math.abs(Math.sin(time * 12)) * 14;
      mouthCurve = 0.3;
      puffCheeks = true;
    } else if (mouthType === 'drink_gulp') {
      mouthHeight = 10 + Math.sin(time * 8) * 8;
      mouthCurve = 0.2;
    } else if (mouthType === 'laugh') {
      mouthHeight = 22 + Math.sin(time * 14) * 4;
      mouthCurve = 0.9;
      teethVisible = true;
    } else if (mouthType === 'cry') {
      mouthHeight = 20;
      mouthCurve = -0.85;
    } else if (mouthType === 'frown') {
      mouthCurve = -0.7;
    } else if (mouthType === 'open_smile') {
      mouthHeight = 20;
      mouthCurve = 0.85;
    }

    const mouth: MouthParams = {
      type: mouthType,
      width: 46,
      height: mouthHeight,
      y: 45,
      curve: mouthCurve,
      teethVisible,
      puffCheeks
    };

    // G. Accessories & Screen Shake
    const isCrying = activeBeat?.emotion === 'crying' || activeBeat?.emotion === 'sad';
    const isAngry = activeBeat?.emotion === 'angry' || activeBeat?.emotion === 'irritated';
    const accessories: AccessoryParams = {
      blush: activeBeat?.facialIntent.blush || false,
      blushIntensity: activeBeat?.facialIntent.blush ? 0.8 : 0,
      sweatDrop: activeBeat?.emotion === 'irritated' || activeBeat?.emotion === 'scared',
      tearDrop: isCrying,
      tearsStream: isCrying,
      sparkles: activeBeat?.emotion === 'excited' || activeBeat?.emotion === 'happy',
      questionMark: activeBeat?.emotion === 'curious',
      exclamationMark: activeBeat?.emotion === 'surprised',
      heartOverlay: activeBeat?.emotion === 'love',
      fireEyes: isAngry,
      sleepBubbles: activeBeat?.emotion === 'sleepy',
      screenShake: isAngry ? 0.5 : 0
    };

    facialKeyframes.push({
      time,
      leftEye,
      rightEye,
      mouth,
      accessories
    });

    // H. Servo Kinematics Synthesis from Servo Intents
    let targetHead = 90;
    let targetLeft = 30;
    let targetRight = 150;

    const servoIntent = activeBeat?.servoIntents;
    if (servoIntent) {
      // Head gestures
      if (servoIntent.headGesture === 'track_object' && activeObjectCoord) {
        // Map 0..320 to 50..130 degrees
        targetHead = 90 + ((activeObjectCoord[0] - 160) / 160) * 40;
      } else if (servoIntent.headGesture === 'tilt_left') {
        targetHead = 72;
      } else if (servoIntent.headGesture === 'tilt_right') {
        targetHead = 108;
      } else if (servoIntent.headGesture === 'shake_no') {
        targetHead = 90 + Math.sin(time * 12) * 18;
      } else if (servoIntent.headGesture === 'nod') {
        targetHead = 90 + Math.sin(time * 8) * 8;
      } else if (servoIntent.headGesture === 'droop_sad') {
        targetHead = 85;
      } else if (servoIntent.headGesture === 'jerk_surprised') {
        targetHead = 90 + (Math.sin(time * 16) > 0 ? 10 : -10);
      }

      // Left Arm gestures
      if (servoIntent.leftArmGesture === 'reach_for_object') {
        targetLeft = 110 + Math.sin(time * 8) * 15;
      } else if (servoIntent.leftArmGesture === 'catch_clap') {
        // High speed clap motion towards center
        targetLeft = 105 + Math.sin(time * 16) * 35;
      } else if (servoIntent.leftArmGesture === 'wave') {
        targetLeft = 135 + Math.sin(time * 10) * 25;
      } else if (servoIntent.leftArmGesture === 'cover_eyes') {
        targetLeft = 145;
      } else if (servoIntent.leftArmGesture === 'flail') {
        targetLeft = 80 + Math.sin(time * 18) * 45;
      } else if (servoIntent.leftArmGesture === 'scratch_head') {
        targetLeft = 155 + Math.sin(time * 10) * 10;
      } else if (servoIntent.leftArmGesture === 'ready') {
        targetLeft = 65;
      }

      // Right Arm gestures
      if (servoIntent.rightArmGesture === 'reach_for_object') {
        targetRight = 70 - Math.sin(time * 8) * 15;
      } else if (servoIntent.rightArmGesture === 'catch_clap') {
        targetRight = 75 - Math.sin(time * 16) * 35;
      } else if (servoIntent.rightArmGesture === 'wave') {
        targetRight = 145 + Math.sin(time * 10) * 30;
      } else if (servoIntent.rightArmGesture === 'cover_eyes') {
        targetRight = 35;
      } else if (servoIntent.rightArmGesture === 'flail') {
        targetRight = 100 - Math.sin(time * 18) * 45;
      } else if (servoIntent.rightArmGesture === 'rub_head') {
        targetRight = 25 + Math.sin(time * 8) * 12;
      } else if (servoIntent.rightArmGesture === 'ready') {
        targetRight = 115;
      }
    }

    // Smooth trajectory easing with velocity clamping (limit max delta to ~15 deg/frame = 360 deg/s)
    const maxDegPerFrame = 380 / fps;
    currentHead += clamp(targetHead - currentHead, -maxDegPerFrame, maxDegPerFrame);
    currentLeft += clamp(targetLeft - currentLeft, -maxDegPerFrame, maxDegPerFrame);
    currentRight += clamp(targetRight - currentRight, -maxDegPerFrame, maxDegPerFrame);

    servoKeyframes.push({
      time,
      headYaw: Math.round(clamp(currentHead, 20, 160)),
      leftArm: Math.round(clamp(currentLeft, 15, 165)),
      rightArm: Math.round(clamp(currentRight, 15, 165))
    });
  }

  return {
    duration,
    fps,
    facialKeyframes,
    servoKeyframes,
    audioNotes,
    audioClips,
    objects: compiledObjects,
    vfx: compiledVfx
  };
}

function compileAudioIntent(category: string, time: number, emotion: EmotionType): AudioNote[] {
  // Use living emotional formant vocalizations
  switch (category) {
    case 'laughter':
      return getVocalizationNotes('giggle', time);
    case 'crying':
      return getVocalizationNotes('cry_sob', time);
    case 'eating':
      return getVocalizationNotes('nom_nom', time);
    case 'drinking':
      return getVocalizationNotes('glug_swallow', time);
    case 'grumble':
      return getVocalizationNotes('grrr', time);
    case 'sneeze':
      return getVocalizationNotes('achoo', time);
    case 'question':
      return getVocalizationNotes('huh', time);
    case 'yawn':
      return getVocalizationNotes('yawn', time);
    default:
      if (emotion === 'happy' || emotion === 'celebrating') {
        return getVocalizationNotes('yay', time);
      } else if (emotion === 'excited') {
        return getVocalizationNotes('woohoo', time);
      } else if (emotion === 'surprised') {
        return getVocalizationNotes('gasp', time);
      } else if (emotion === 'thinking') {
        return getVocalizationNotes('hmmm', time);
      } else if (emotion === 'scared') {
        return getVocalizationNotes('eeeek', time);
      }
      return getVocalizationNotes('hi', time);
  }
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
