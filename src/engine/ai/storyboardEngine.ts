import { StoryboardBeat, EmotionType } from '../../types';
import { ParsedPromptResult } from './promptParser';

export function generateStoryboard(parsed: ParsedPromptResult): StoryboardBeat[] {
  const { emotion, duration, intensity, detectedActions } = parsed;

  const beats: StoryboardBeat[] = [];
  const beatCount = duration >= 4.0 ? 4 : 3;
  const beatDuration = duration / beatCount;

  // Beat 1: Anticipation / Alertness
  beats.push({
    id: 'beat-1',
    time: 0,
    duration: beatDuration,
    title: 'Beat 1: Awakening & Anticipation',
    emotion: emotion === 'surprised' || emotion === 'scared' ? 'surprised' : 'curious',
    description: 'Lucky Bot detects stimuli, head awakens from resting position, pupils dilate to focus on the target.',
    facialSummary: 'Eyes widen slightly with soft upward blink; subtle curiosity tilt.',
    motionSummary: detectedActions.headTilt 
      ? 'Head rotates smoothly 15° to the right; arms initiate low readiness position.'
      : 'Head centers with slight upward tilt; arms lift slightly to 80°.',
    audioSummary: 'Soft dual-tone anticipation chirp rising in frequency (440Hz -> 680Hz).'
  });

  // Beat 2: Core Expressive Action / Climax Build
  beats.push({
    id: 'beat-2',
    time: beatDuration,
    duration: beatDuration,
    title: 'Beat 2: Core Expressive Action',
    emotion: emotion,
    description: `Lucky Bot delivers peak ${emotion} expression with full body engagement and dynamic facial transformation.`,
    facialSummary: getFacialDescription(emotion, detectedActions),
    motionSummary: getMotionDescription(emotion, intensity, detectedActions),
    audioSummary: getAudioDescription(emotion, parsed.soundStyle)
  });

  // Beat 3 (if 4 beats): Climax Sustained or Reaction secondary
  if (beatCount === 4) {
    beats.push({
      id: 'beat-3',
      time: beatDuration * 2,
      duration: beatDuration,
      title: 'Beat 3: Climax Flourish & Resonance',
      emotion: emotion,
      description: 'Sustains the peak emotional high note with expressive micro-movements and secondary sound harmony.',
      facialSummary: 'Squash-and-stretch eye pulse with cheek blush flare.',
      motionSummary: 'Counter-balanced arm flourish with organic head wobble.',
      audioSummary: 'Harmonic resonant echo chirp with descending cute warble.'
    });
  }

  // Final Beat: Resolution / Return to Alert Idle
  beats.push({
    id: `beat-${beatCount}`,
    time: beatDuration * (beatCount - 1),
    duration: beatDuration,
    title: `Beat ${beatCount}: Gentle Settle & Reset`,
    emotion: 'neutral',
    description: 'Smoothly eases momentum into a stable, receptive companion standby pose ready for next interaction.',
    facialSummary: 'Eyes return to friendly rounded almond shape with warm soft blink; mouth relaxes.',
    motionSummary: 'Head glides back to 90° center yaw; arms ease gently to neutral resting angle.',
    audioSummary: 'Short pleasant low confirmation blip (320Hz).'
  });

  return beats;
}

function getFacialDescription(emotion: EmotionType, actions: Record<string, boolean>): string {
  if (actions.heartEyes || emotion === 'love') return 'Eyes morph into beating neon glowing hearts with soft pink cheek blushes and happy cat mouth.';
  if (actions.spiralEyes || emotion === 'dizzy') return 'Eyes rotate in animated hypnotic spirals, pupils drifting asynchronously.';
  if (actions.eyeWide || emotion === 'surprised') return 'Pupils contract suddenly as sclera expands to 130% height; mouth drops into an open "O".';
  
  switch (emotion) {
    case 'happy':
    case 'celebrating':
      return 'Eyes curve into upside-down crescent moons with beaming smile and animated blush radiance.';
    case 'excited':
      return 'Rapid star-glint eye squashes with rapid happy fluttering and open joyful smile.';
    case 'sad':
      return 'Upper eyelids droop inwards at 18° angle; single neon teardrop animates down the left eye; mouth curves into soft downturned arch.';
    case 'angry':
      return 'Brow slants sharply inwards at 25°; eyes contract into intense glowing slits; mouth transforms into jagged zigzag.';
    case 'sleepy':
      return 'Heavy eyelids droop to 85% closed; pupils drift downwards; wide yawning mouth followed by relaxed line.';
    case 'thinking':
      return 'Pupils glance up and to the right; left eye squints thoughtfully with floating query dot.';
    case 'sassy':
      return 'One eye winks playfully while the other arches with a sly smirk curve.';
    default:
      return 'Attentive open gaze with responsive eye tracking and friendly open smile.';
  }
}

function getMotionDescription(emotion: EmotionType, intensity: string, actions: Record<string, boolean>): string {
  if (actions.armsFlap || emotion === 'celebrating') {
    return 'Both arms flap rhythmically between 40° and 140° with enthusiastic head yaw bobbing (80° to 100°).';
  }
  if (actions.armsWave) {
    return 'Right arm raises to 150° and waves back and forth (130°-165°) while left arm supports balance.';
  }

  switch (emotion) {
    case 'happy':
      return 'Pleasant synchronized arm pump (60° -> 110°) accompanied by gentle 12° head tilt.';
    case 'excited':
      return 'Dynamic fast head sweep across 45° to 135° with rapid arm flutter at peak speed.';
    case 'sad':
      return 'Head sinks downward to limit; arms droop to 15° hanging position with micro-shivers.';
    case 'angry':
      return 'Sharp, rapid head shakes between 75° and 105°; arms stiffly held at 120° ready for defense.';
    case 'sleepy':
      return 'Head slowly tips 20° to side; arms gently relax downward into lowest rest position (10°).';
    case 'curious':
      return 'Pronounced 28° inquisitive head tilt; left arm raises slightly as if pointing.';
    case 'dizzy':
      return 'Erratic slow head oscillation (60° -> 120° -> 50°) with uncoordinated asymmetrical arm wobbles.';
    default:
      return 'Smooth natural head glance (80° to 100°) with balanced organic arm movement.';
  }
}

function getAudioDescription(emotion: EmotionType, soundStyle: string): string {
  switch (emotion) {
    case 'happy':
      return 'Tri-tone ascending arpeggio with cheerful pitch vibrato (523Hz -> 659Hz -> 784Hz).';
    case 'excited':
      return 'Rapid energetic FM whistle sweep with high-frequency chirps (800Hz -> 1800Hz).';
    case 'sad':
      return 'Descending slow melancholic hum with pitch droop (440Hz -> 220Hz).';
    case 'angry':
      return 'Staccato buzzy square-wave chirps with aggressive low formant growl (180Hz - 240Hz).';
    case 'surprised':
      return 'Sharp intake gasp whistle shooting rapidly from 600Hz up to 2100Hz.';
    case 'sleepy':
      return 'Gentle sine wave low lullaby drone with fading white noise breath.';
    case 'love':
      return 'Warm harmonic FM bell chords with cute soft squeak at the peak.';
    default:
      return 'Expressive companion robot chirp with clear melodic personality.';
  }
}
