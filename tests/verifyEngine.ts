import { parsePrompt } from '../src/engine/ai/promptParser';
import { generateStoryboard } from '../src/engine/ai/storyboardEngine';
import { generateFacialAnimation } from '../src/engine/ai/proceduralFaceEngine';
import { generateAudioTrack } from '../src/engine/audio/synth';
import { generateServoAnimation } from '../src/engine/motion/kinematics';
import { validateAnimationQuality } from '../src/engine/ai/qualityValidator';

console.log('--- RUNNING LUCKY BOT STUDIO PRO 2.0 VERIFICATION SUITE ---');

// Test 1: Prompt Parsing
const prompt = "Be super happy to see the user, tilt head and flap both arms excitedly while chirping happily";
const parsed = parsePrompt(prompt);
console.log('✓ Prompt Parsing:', { emotion: parsed.emotion, duration: parsed.duration, intensity: parsed.intensity });
if (parsed.emotion !== 'happy') throw new Error('Expected emotion happy');

// Test 2: Storyboard Generation
const storyboard = generateStoryboard(parsed);
console.log(`✓ Storyboard Beats generated: ${storyboard.length} beats`);
if (storyboard.length < 3) throw new Error('Expected at least 3 beats');

// Test 3: Facial Animation Keyframe Generation
const faceFrames = generateFacialAnimation(parsed);
console.log(`✓ Facial Frames generated: ${faceFrames.length} frames at 24 FPS`);
if (faceFrames.length === 0) throw new Error('Expected facial frames');

// Test 4: Audio Track Synthesis
const audioNotes = generateAudioTrack(parsed);
console.log(`✓ Audio Notes generated: ${audioNotes.length} notes`);
if (audioNotes.length === 0) throw new Error('Expected audio notes');

// Test 5: Servo Kinematics Trajectory
const servoFrames = generateServoAnimation(parsed);
console.log(`✓ Servo Frames generated: ${servoFrames.length} frames`);
if (servoFrames.length === 0) throw new Error('Expected servo frames');

// Test 6: Quality Validation
const seq = {
  id: 'test_seq_1',
  name: 'Test Sequence',
  description: 'Test',
  prompt,
  createdAt: new Date().toISOString(),
  duration: parsed.duration,
  fps: 24,
  emotion: parsed.emotion,
  personality: parsed.personality,
  visualStyle: parsed.visualStyle,
  soundStyle: parsed.soundStyle,
  motionIntensity: parsed.intensity,
  storyboard,
  facialKeyframes: faceFrames,
  servoKeyframes: servoFrames,
  audioNotes,
  tags: parsed.tags
};

const report = validateAnimationQuality(seq);
console.log('✓ Quality Validation Report:', {
  score: report.score,
  passed: report.passed,
  servoSpeedValid: report.servoSpeedValid,
  maxServoVelocity: report.servoMaxVelocity
});

if (!report.passed) throw new Error('Quality validation failed!');

console.log('--- ALL ENGINE TESTS PASSED SUCCESSFULLY! ---');
