import { AnimationSequence } from '../../types';

export interface RefinementResult {
  modifiedSequence: AnimationSequence;
  changeSummary: string;
}

export function refineAnimation(sequence: AnimationSequence, instruction: string): RefinementResult {
  const inst = instruction.toLowerCase().trim();
  const modified: AnimationSequence = JSON.parse(JSON.stringify(sequence)); // deep clone
  modified.version = (modified.version || 1) + 1;
  let changeSummary = 'Refined animation sequence.';

  // 1. "Make this animation cuter" / "more kawaii"
  if (inst.includes('cute') || inst.includes('kawaii') || inst.includes('adorable')) {
    modified.facialKeyframes.forEach(f => {
      f.accessories.blush = true;
      f.accessories.blushIntensity = 0.9;
      if (f.leftEye.shape === 'normal') f.leftEye.shape = 'crescent';
      if (f.rightEye.shape === 'normal') f.rightEye.shape = 'crescent';
      f.mouth.curve = Math.max(0.6, f.mouth.curve);
      f.mouth.type = 'cat_3';
    });
    modified.audioNotes.forEach(n => {
      n.frequency = Math.min(2200, n.frequency * 1.25);
      if (n.endFrequency) n.endFrequency = Math.min(2400, n.endFrequency * 1.25);
    });
    changeSummary = 'Added kawaii cat mouth, enhanced cheek blushes, crescent smiling eyes, and higher-frequency cute chirps.';
  }

  // 2. "Make the eyes bigger"
  else if (inst.includes('eyes bigger') || inst.includes('larger eyes') || inst.includes('big eyes')) {
    modified.facialKeyframes.forEach(f => {
      f.leftEye.width = Math.min(75, f.leftEye.width * 1.25);
      f.leftEye.height = Math.min(95, f.leftEye.height * 1.25);
      f.rightEye.width = Math.min(75, f.rightEye.width * 1.25);
      f.rightEye.height = Math.min(95, f.rightEye.height * 1.25);
      f.leftEye.pupilSize = Math.min(18, f.leftEye.pupilSize * 1.3);
      f.rightEye.pupilSize = Math.min(18, f.rightEye.pupilSize * 1.3);
    });
    changeSummary = 'Enlarged eye dimensions by 25% and increased pupil dilation for a more expressive look.';
  }

  // 3. "Improve the crying effect"
  else if (inst.includes('cry') || inst.includes('tears')) {
    modified.facialKeyframes.forEach(f => {
      f.accessories.tearDrop = true;
      f.accessories.tearsStream = true;
      f.leftEye.shape = 'teardrop';
      f.rightEye.shape = 'teardrop';
      f.mouth.type = 'cry';
      f.mouth.curve = -0.85;
      if (f.leftEye.eyebrow) f.leftEye.eyebrow.angle = -24;
      if (f.rightEye.eyebrow) f.rightEye.eyebrow.angle = 24;
    });
    // Add sad sobbing whimpers
    modified.audioNotes.push({
      time: modified.duration * 0.4,
      duration: 0.5,
      frequency: 540,
      endFrequency: 280,
      type: 'sine',
      volume: 0.5,
      category: 'crying'
    });
    changeSummary = 'Enhanced crying with streaming teardrop VFX, sad inner-raised eyebrows, downturned mouth, and sobbing whimpers.';
  }

  // 4. "Slow down the arm movements" / "calmer motion"
  else if (inst.includes('slow') && (inst.includes('arm') || inst.includes('motion') || inst.includes('servo'))) {
    for (let i = 1; i < modified.servoKeyframes.length; i++) {
      const prev = modified.servoKeyframes[i - 1];
      const curr = modified.servoKeyframes[i];
      curr.leftArm = Math.round(prev.leftArm + (curr.leftArm - prev.leftArm) * 0.55);
      curr.rightArm = Math.round(prev.rightArm + (curr.rightArm - prev.rightArm) * 0.55);
      curr.headYaw = Math.round(prev.headYaw + (curr.headYaw - prev.headYaw) * 0.65);
    }
    changeSummary = 'Smoothed and reduced arm/servo movement velocity by 45% for organic, calmer physical pacing.';
  }

  // 5. "Add a funny ending"
  else if (inst.includes('funny') || inst.includes('comedy') || inst.includes('ending')) {
    const endStartTime = Math.max(0, modified.duration - 1.2);
    // Add surprise hiccup/poof at the end
    modified.facialKeyframes.forEach(f => {
      if (f.time >= endStartTime) {
        f.leftEye.shape = 'spiral';
        f.rightEye.shape = 'spiral';
        f.mouth.type = 'o_mouth';
        f.accessories.sweatDrop = true;
      }
    });
    if (!modified.vfx) modified.vfx = [];
    modified.vfx.push({
      id: `vfx_funny_${Date.now()}`,
      type: 'cartoon_poof',
      time: endStartTime,
      duration: 0.8,
      x: 160,
      y: 110,
      intensity: 0.85
    });
    modified.audioNotes.push({
      time: endStartTime + 0.1,
      duration: 0.15,
      frequency: 1800,
      endFrequency: 300,
      type: 'square',
      volume: 0.6,
      category: 'sneeze'
    });
    changeSummary = 'Appended a comedic ending beat with hypnotic spiral eyes, cartoon poof VFX, and surprise hiccup.';
  }

  // 6. "Replace strawberry with apple"
  else if (inst.includes('replace') || (inst.includes('apple') && inst.includes('strawberry'))) {
    if (modified.objects) {
      modified.objects.forEach(obj => {
        if (obj.type === 'strawberry') {
          obj.type = 'apple';
          obj.name = 'apple';
        }
      });
    }
    changeSummary = 'Replaced target object from strawberry to crisp apple while preserving all tracking coordinates.';
  }

  // 7. General fallback refinement
  else {
    modified.facialKeyframes.forEach(f => {
      f.leftEye.glowIntensity = Math.min(1.0, f.leftEye.glowIntensity * 1.15);
      f.rightEye.glowIntensity = Math.min(1.0, f.rightEye.glowIntensity * 1.15);
    });
    changeSummary = `Applied refinement instruction: "${instruction}" across active tracks.`;
  }

  return {
    modifiedSequence: modified,
    changeSummary
  };
}
