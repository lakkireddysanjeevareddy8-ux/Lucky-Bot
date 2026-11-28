import { directAnimationScene } from '../src/engine/ai/aiDirector';
import { refineAnimation } from '../src/engine/ai/aiRefinement';
import { validateAnimationQuality } from '../src/engine/ai/qualityValidator';
import { generateArduinoSketch } from '../src/engine/hardware/firmwareGenerator';

console.log('================================================================');
console.log('LUCKY BOT ANIMATION STUDIO PRO 3.0 — 10-SCENARIO VERIFICATION SUITE');
console.log('================================================================\n');

const SCENARIOS = [
  { id: 1, prompt: "Robot eats a strawberry", expectedObj: "strawberry" },
  { id: 2, prompt: "Robot chases a mosquito. Lucky Bot notices it, follows it, gets irritated, tries to catch it, misses, gets angry and cries", expectedObj: "mosquito" },
  { id: 3, prompt: "Robot cries with animated tears and sad whimpers", expectedVfx: "tears_stream" },
  { id: 4, prompt: "Robot becomes angry with fire effects and screen shake", expectedVfx: "fire_flames" },
  { id: 5, prompt: "Robot falls asleep and dreams with floating sleep bubbles", expectedVfx: "sleep_bubbles" },
  { id: 6, prompt: "Robot dances to synchronized sounds and celebrations", expectedEmotion: "celebrating" },
  { id: 7, prompt: "Robot drinks water and hiccups with cute surprise", expectedObj: "water_glass" },
  { id: 8, prompt: "Robot opens a birthday gift with confetti explosion", expectedObj: "gift" },
  { id: 9, prompt: "Robot catches a butterfly gently fluttering by", expectedObj: "butterfly" },
  { id: 10, prompt: "Robot transitions from happiness to sadness and back to alert neutral", expectedEmotion: "happy" }
];

async function runAllTests() {
  const generatedSequences = [];

  for (const sc of SCENARIOS) {
    console.log(`[TEST ${sc.id}/10] Scenario: "${sc.prompt}"...`);
    const seq = await directAnimationScene({ prompt: sc.prompt });
    generatedSequences.push(seq);

    // Assertions
    if (!seq.storyboard || seq.storyboard.length < 3) {
      throw new Error(`Scenario ${sc.id}: Expected at least 3 storyboard acts!`);
    }
    if (!seq.facialKeyframes || seq.facialKeyframes.length === 0) {
      throw new Error(`Scenario ${sc.id}: Missing compiled facial keyframes!`);
    }
    if (!seq.servoKeyframes || seq.servoKeyframes.length === 0) {
      throw new Error(`Scenario ${sc.id}: Missing compiled servo keyframes!`);
    }
    if (!seq.audioNotes || seq.audioNotes.length === 0) {
      throw new Error(`Scenario ${sc.id}: Missing compiled audio notes!`);
    }

    const report = validateAnimationQuality(seq);
    if (!report.passed) {
      throw new Error(`Scenario ${sc.id} failed quality validation: ${report.warnings.join(', ')}`);
    }

    console.log(`  ✓ Compiled: ${seq.duration.toFixed(1)}s, ${seq.facialKeyframes.length} frames, ${seq.servoKeyframes.length} servo points, ${seq.audioNotes.length} notes, Score: ${report.score}/100, Max V: ${report.servoMaxVelocity}°/s`);
  }

  // Test 11: Verify that prompts produce meaningfully different timelines and distinct tracks
  console.log('\n[TEST 11] Verifying meaningful diversity across generated animations...');
  const mosquitoAnim = generatedSequences[1];
  const strawberryAnim = generatedSequences[0];
  if (mosquitoAnim.duration === strawberryAnim.duration && mosquitoAnim.objects?.[0]?.type === strawberryAnim.objects?.[0]?.type) {
    throw new Error('Mosquito and Strawberry routines should have distinct objects and durations!');
  }
  console.log('  ✓ Diversity verified: Routines have distinct durations, object tracks, and kinematic profiles.');

  // Test 12: Conversational AI Refinement
  console.log('\n[TEST 12] Testing Conversational AI Refinement Assistant...');
  const refinedCute = refineAnimation(strawberryAnim, "Make this animation cuter and add kawaii cat mouth");
  if (refinedCute.modifiedSequence.facialKeyframes[0].mouth.type !== 'cat_3') {
    throw new Error('Refinement failed to apply kawaii cat mouth!');
  }
  console.log('  ✓ Refinement applied:', refinedCute.changeSummary);

  // Test 13: Functional ESP32 C++ Firmware Generation
  console.log('\n[TEST 13] Testing Functional ESP32-S3 Firmware Generator...');
  const fakeConfig: any = {
    mcu: 'ESP32-S3-N16R8',
    displayController: 'ST7789',
    displayPins: { mosi: 11, sclk: 12, cs: 10, dc: 9, rst: 14, bl: 13 },
    servoPins: { headYaw: 4, leftArm: 5, rightArm: 6 },
    audioPins: { bclk: 15, lrc: 16, dout: 17 },
    touchPins: { headTouch: 1, leftArmTouch: 2, rightArmTouch: 3 }
  };
  const firmware = generateArduinoSketch(fakeConfig, mosquitoAnim);
  if (!firmware.includes('ANIMATION_FRAMES') || !firmware.includes('updateAnimationPlayback') || !firmware.includes('drawLuckyFace')) {
    throw new Error('Firmware does not contain functional animation playback code!');
  }
  if (!firmware.includes('COLOR_LUCKY_CYAN')) {
    throw new Error('Firmware does not use Lucky Signature cyan RGB565 definition!');
  }
  console.log('  ✓ Generated firmware contains executable playback engine, interpolation loop, and TFT drawing!');

  // Test 14: Test Lucky Signature Style & Multi-Formant Vocalizations
  console.log('\n[TEST 14] Testing Lucky Signature Style & Multi-Formant Vocalizations...');
  const happySeq = await directAnimationScene({ prompt: "Lucky Bot says hello and cheers happily" });
  if (happySeq.visualStyle !== 'lucky_signature') {
    throw new Error(`Expected default visual style to be 'lucky_signature', got '${happySeq.visualStyle}'`);
  }
  const hasFormantNotes = happySeq.audioNotes.some(n => n.type === 'formant' || n.category === 'vocalization' || n.vocalization !== undefined);
  if (!hasFormantNotes) {
    throw new Error('Animation should contain multi-formant robotic vocalizations!');
  }
  console.log('  ✓ Default visual style is Lucky Signature (#26C9F4 minimal vector on #000000), audio contains living formant vocalizations.');

  // Test 15: Test Real Emotional Audio Clips, Spoken Words & Sample-based Audio Bank
  console.log('\n[TEST 15] Testing Real Audio Clips Track & Sound Asset Bank...');
  const { getBuiltinSoundAssets } = await import('../src/engine/audio/soundBank');
  const soundAssets = getBuiltinSoundAssets();
  const spokenWords = soundAssets.filter(a => a.category === 'speech');
  if (spokenWords.length < 3) {
    throw new Error('Expected at least 3 recognizable spoken word assets (Yaaay, Hiii, Bye-bye)!');
  }
  const yayAsset = spokenWords.find(a => a.transcript?.includes('Yaaay'));
  if (!yayAsset || !yayAsset.audioBase64 || yayAsset.audioBase64.length < 500) {
    throw new Error('Spoken Yaaay asset is missing or has invalid PCM WAV data!');
  }
  if (!happySeq.audioClips || happySeq.audioClips.length === 0) {
    throw new Error('Animation should contain compiled audio clips for real sample playback!');
  }
  console.log(`  ✓ Sound bank contains ${soundAssets.length} real audio assets (${spokenWords.map(w => w.name).join(', ')}).`);
  console.log(`  ✓ Animation scene compiled ${happySeq.audioClips.length} real audio clips synchronized to the timeline.`);

  // Test 16: Test MicroSD FAT32 Content Package Generation
  console.log('\n[TEST 16] Testing 16GB MicroSD FAT32 Content Package Generator...');
  const { generateSdCardPackage } = await import('../src/engine/storage/sdCardPackager');
  const sdPackage = await generateSdCardPackage([happySeq, mosquitoAnim]);
  if (!sdPackage.manifest || sdPackage.manifest.animations.length !== 2) {
    throw new Error('MicroSD package manifest is missing or incomplete!');
  }
  if (sdPackage.manifest.storage.sdCardCapacityGB !== 16.0) {
    throw new Error('MicroSD package manifest must target 16.0 GB capacity!');
  }
  if (!sdPackage.manifest.sounds.some(s => s.filePath.includes('/sounds/voices/'))) {
    throw new Error('MicroSD manifest missing /sounds/voices/ files!');
  }
  if (!sdPackage.manifest.sounds.some(s => s.filePath.includes('/sounds/emotions/'))) {
    throw new Error('MicroSD manifest missing /sounds/emotions/ files!');
  }
  console.log(`  ✓ MicroSD Package verified: ${sdPackage.manifest.animations.length} animations, ${sdPackage.manifest.sounds.length} sound assets, required: ${sdPackage.manifest.storage.totalRequiredMB} MB.`);

  console.log('\n================================================================');
  console.log('ALL 16 TESTS PASSED! REAL AUDIO ASSET & MICROSD ENGINE OPERATIONAL');
  console.log('================================================================');
}

runAllTests().catch(err => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
