export type EmotionType = 
  | 'neutral' 
  | 'happy' 
  | 'excited' 
  | 'curious' 
  | 'surprised' 
  | 'sad' 
  | 'angry' 
  | 'sleepy' 
  | 'dizzy' 
  | 'love' 
  | 'thinking' 
  | 'sassy' 
  | 'scared' 
  | 'celebrating'
  | 'crying'
  | 'laughing'
  | 'irritated'
  | 'eating'
  | 'drinking'
  | 'sneezing';

export type PersonalityType = 'cheerful' | 'shy' | 'feisty' | 'zen' | 'mischievous' | 'inquisitive' | 'playful';
export type VisualStyleType = 'lucky_signature' | 'cyberpunk_cyan' | 'retro_amber' | 'kawaii_pastel' | 'monochrome_matrix' | 'emerald_synth' | 'cartoon_vibrant' | 'minimal_oled';
export type SoundStyleType = 'r2_chirps' | 'walle_emotive' | 'cute_squeaks' | '8bit_arcade' | 'soft_melodic' | 'expressive_vocal' | 'cartoon_fx';
export type MotionIntensity = 'subtle' | 'balanced' | 'dramatic' | 'energetic';
export type HardwareProfileId = 'esp32s3_n16r8_st7789' | 'esp32s3_n8r8_ili9341' | 'virtual_simulator';

export interface KeyframePoint {
  time: number; // in seconds (0.0 to duration)
  value: number; // normalized or degree
  easing?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce';
}

export interface EyebrowParams {
  visible: boolean;
  y: number; // -30 to 30 vertical offset relative to eye
  angle: number; // -45 to 45 degrees slant
  curve: number; // -1 (arched) to +1 (furrowed)
  thickness: number; // 2 to 6
  length: number; // 20 to 60
}

export type EyeShape = 
  | 'normal' 
  | 'happy_crescent' 
  | 'sad_droop' 
  | 'angry_slant' 
  | 'excited_arch' 
  | 'sleepy_slit' 
  | 'surprised_oval' 
  | 'curious_cocked' 
  | 'confused_asym' 
  | 'scared_dot' 
  | 'annoyed_flat' 
  | 'disappointed_melt' 
  | 'embarrassed_shy' 
  | 'laughing_closed' 
  | 'crying_tear' 
  | 'winking' 
  | 'suspicious_side' 
  | 'bored_lidded' 
  | 'thinking_drift' 
  | 'listening_pulse' 
  | 'speaking_pulse' 
  | 'loving_heart' 
  | 'sassy_smirk' 
  | 'dizzy_spiral' 
  | 'pout_lower' 
  | 'gasp_stretch' 
  | 'pleased_arc' 
  | 'focused_angled' 
  | 'proud_high' 
  | 'mischievous_cat' 
  | 'celebrating_sparkle' 
  | 'eating_chew' 
  | 'sneezing_scrunch'
  // Legacy aliases for backward compatibility
  | 'heart' 
  | 'star' 
  | 'spiral' 
  | 'squint' 
  | 'wide' 
  | 'line' 
  | 'teardrop' 
  | 'cross' 
  | 'crescent';

export interface EyeParams {
  x: number; // center offset (-40 to 40)
  y: number; // center offset (-30 to 30)
  width: number; // eye width (default 54)
  height: number; // eye height (default 72)
  pupilX: number; // pupil offset (-20 to 20)
  pupilY: number; // pupil offset (-20 to 20)
  pupilSize: number; // 4 to 22
  eyelidTop: number; // 0 (open) to 1 (closed)
  eyelidBottom: number; // 0 (open) to 1 (squint)
  eyelidAngle: number; // in degrees (-35 to 35)
  glowIntensity: number; // 0.0 to 1.0
  shape: EyeShape;
  color: string;
  squashX?: number; // 0.6 to 1.4 for squash & stretch
  squashY?: number; // 0.6 to 1.4
  rotationDeg?: number; // -45 to 45 degrees eye tilt
  showPupil?: boolean; // Default false for Lucky Signature minimal eyes
  eyebrow?: EyebrowParams;
}

export interface MouthParams {
  type: 'smile' | 'open_smile' | 'frown' | 'o_mouth' | 'wavy' | 'line' | 'cat_3' | 'zigzag' | 'tongue' | 'none' | 'laugh' | 'cry' | 'eat_chew' | 'drink_gulp' | 'pout' | 'gasp' | 'yawn';
  width: number; // 10 to 80
  height: number; // 4 to 45
  y: number; // vertical position offset
  curve: number; // -1 (frown) to +1 (broad smile)
  teethVisible?: boolean;
  tongueVisible?: boolean;
  puffCheeks?: boolean;
  cheekRaise?: number; // 0 to 1
}

export interface AccessoryParams {
  blush: boolean;
  blushIntensity: number; // 0 to 1
  sweatDrop: boolean;
  tearDrop: boolean;
  sparkles: boolean;
  questionMark: boolean;
  exclamationMark: boolean;
  heartOverlay: boolean;
  tearsStream?: boolean;
  fireEyes?: boolean;
  sleepBubbles?: boolean;
  screenShake?: number; // 0 to 1 intensity
}

export type ObjectType = 
  | 'strawberry' 
  | 'apple' 
  | 'water_glass' 
  | 'mosquito' 
  | 'butterfly' 
  | 'ball' 
  | 'gift' 
  | 'flower' 
  | 'star' 
  | 'heart_balloon' 
  | 'book' 
  | 'cloud' 
  | 'custom';

export type ObjectState = 
  | 'entering' 
  | 'idle' 
  | 'flying' 
  | 'hovering' 
  | 'bouncing' 
  | 'caught' 
  | 'eaten' 
  | 'broken' 
  | 'poof' 
  | 'exiting';

export interface ObjectKeyframe {
  id: string;
  type: ObjectType;
  name: string;
  time: number; // start time
  duration: number;
  x: number; // 0 to 320
  y: number; // 0 to 240
  scaleX: number; // 0.1 to 3.0
  scaleY: number;
  rotation: number; // degrees
  opacity: number; // 0.0 to 1.0
  state: ObjectState;
  color?: string;
  pathType?: 'linear' | 'sine_wave' | 'erratic_buzz' | 'parabolic_arc' | 'bounce';
}

export type VfxType = 
  | 'tears_stream' 
  | 'fire_flames' 
  | 'smoke_puffs' 
  | 'lightning_sparks' 
  | 'water_splash' 
  | 'sweat_drops' 
  | 'floating_hearts' 
  | 'confetti_burst' 
  | 'dust_cloud' 
  | 'sparkles' 
  | 'cartoon_poof' 
  | 'sleep_bubbles' 
  | 'dream_cloud' 
  | 'screen_shake' 
  | 'glow_transition';

export interface VfxKeyframe {
  id: string;
  type: VfxType;
  time: number;
  duration: number;
  x: number; // 0 to 320
  y: number; // 0 to 240
  intensity: number; // 0.0 to 1.0
  color?: string;
}

export interface FacialFrame {
  time: number;
  leftEye: EyeParams;
  rightEye: EyeParams;
  mouth: MouthParams;
  accessories: AccessoryParams;
  objects?: ObjectKeyframe[];
  vfx?: VfxKeyframe[];
}

export interface ServoFrame {
  time: number;
  headYaw: number; // 0 to 180, neutral 90
  leftArm: number; // 0 to 180, neutral 90
  rightArm: number; // 0 to 180, neutral 90
  anticipationOffset?: number;
}

export type AudioCategory = 
  | 'speech'
  | 'vocalization' 
  | 'laughter' 
  | 'crying' 
  | 'grumble' 
  | 'question' 
  | 'yawn' 
  | 'sneeze' 
  | 'eating' 
  | 'drinking' 
  | 'sfx' 
  | 'ambient' 
  | 'tts';

export type EmotionalVocalizationType = 
  | 'yay' 
  | 'woohoo' 
  | 'yippee'
  | 'cry_sob' 
  | 'sniff' 
  | 'aww' 
  | 'grrr' 
  | 'hmph' 
  | 'cheer' 
  | 'giggle' 
  | 'laugh'
  | 'yawn' 
  | 'snore' 
  | 'gasp' 
  | 'whoa' 
  | 'huh' 
  | 'hmmm' 
  | 'nom_nom' 
  | 'yummy' 
  | 'glug_swallow' 
  | 'hiccup'
  | 'eeeek' 
  | 'purr' 
  | 'achoo' 
  | 'hi' 
  | 'hello'
  | 'bye'
  | 'oh_no'
  | 'wow'
  | 'thank_you'
  | 'oops'
  | 'breathing';

export interface VoiceEffectParams {
  pitchShiftCents: number; // e.g. +600 cents for cute robot child pitch
  formantShift: number; // 0.8 to 1.5
  robotModulationRate: number; // Hz, e.g. 20Hz gentle ring/tremolo
  robotModulationDepth: number; // 0.0 to 1.0 (subtle robot touch, e.g. 0.15)
  compressionRatio: number; // e.g. 4:1
  lowCutHz: number; // 120Hz highpass
  highBoostGain: number; // +3dB presence
  reverbMix: number; // 0.0 to 0.4 subtle room ambience
  volume: number; // 0.0 to 1.5
}

export interface SoundAsset {
  id: string;
  name: string;
  category: AudioCategory;
  emotion: EmotionType;
  duration: number; // seconds
  sampleRate: number; // standard 16000 or 24000
  audioBase64?: string; // base64 encoded 16-bit PCM WAV
  audioBuffer?: AudioBuffer; // live decoded buffer in browser
  source: 'kokoro_tts' | 'piper_tts' | 'web_speech' | 'recorded' | 'imported' | 'builtin_asset';
  license: string;
  transcript?: string; // for speech words ("Yaaay!", "Hiii!", "Bye-bye!")
  tags: string[];
  effects?: VoiceEffectParams;
}

export interface AudioClip {
  id: string;
  assetId: string;
  name: string;
  time: number; // start time in sequence
  duration: number; // playback duration
  trimStart: number; // start offset within asset (seconds)
  trimEnd?: number; // end offset within asset
  volume: number; // 0.0 to 1.5
  category: AudioCategory;
  effects?: Partial<VoiceEffectParams>;
  audioBase64?: string; // cached WAV data
  transcript?: string;
}

export interface AudioNote {
  time: number; // start time in seconds
  duration: number; // in seconds
  frequency: number; // in Hz
  endFrequency?: number; // for frequency chirps/sweeps
  type: 'sine' | 'square' | 'triangle' | 'sawtooth' | 'noise' | 'fm_chirp' | 'formant';
  volume: number; // 0.0 to 1.0
  modFrequency?: number; // for FM modulation
  modIndex?: number;
  category?: AudioCategory;
  formantVowel?: 'a' | 'e' | 'i' | 'o' | 'u';
  vocalization?: EmotionalVocalizationType;
}

export interface SceneBeat {
  id: string;
  startTime: number;
  duration: number;
  emotion: EmotionType;
  narrative: string;
  facialIntent: {
    emotion: EmotionType;
    eyeShape: EyeParams['shape'];
    eyeSquint: boolean;
    blinkPattern: 'none' | 'normal' | 'double_blink' | 'flutter' | 'winking';
    eyebrowState: 'neutral' | 'raised' | 'furrowed_angry' | 'sad_inner_raised' | 'skeptical_one_up';
    mouthType: MouthParams['type'];
    blush: boolean;
    pupilTrackingTarget: 'center' | 'object' | 'wander' | 'look_up' | 'look_down';
  };
  objectIntents: Array<{
    type: ObjectType;
    action: ObjectState;
    startPos: [number, number];
    endPos: [number, number];
  }>;
  vfxIntents: Array<{
    type: VfxType;
    intensity: number;
    position: [number, number];
  }>;
  audioIntents: Array<{
    category: AudioCategory;
    description: string;
    timingOffset: number;
  }>;
  servoIntents: {
    headGesture: 'center' | 'tilt_left' | 'tilt_right' | 'nod' | 'shake_no' | 'track_object' | 'droop_sad' | 'jerk_surprised' | 'bob';
    leftArmGesture: 'idle_down' | 'ready' | 'reach_for_object' | 'catch_clap' | 'wave' | 'cover_eyes' | 'flail' | 'scratch_head';
    rightArmGesture: 'idle_down' | 'ready' | 'reach_for_object' | 'catch_clap' | 'wave' | 'rub_head' | 'flail' | 'scratch_head' | 'cover_eyes';
    intensity: MotionIntensity;
  };
}

export interface StoryboardBeat {
  id: string;
  time: number;
  duration: number;
  title: string;
  emotion: EmotionType;
  description: string;
  facialSummary: string;
  motionSummary: string;
  audioSummary: string;
}

export interface AnimationSequence {
  id: string;
  name: string;
  description: string;
  prompt: string;
  createdAt: string;
  duration: number; // in seconds (1.0 to 60.0)
  fps: number; // 24 or 30
  emotion: EmotionType;
  personality: PersonalityType;
  visualStyle: VisualStyleType;
  soundStyle: SoundStyleType;
  motionIntensity: MotionIntensity;
  storyboard: StoryboardBeat[];
  sceneBeats?: SceneBeat[];
  facialKeyframes: FacialFrame[];
  servoKeyframes: ServoFrame[];
  audioNotes: AudioNote[];
  audioClips?: AudioClip[];
  objects?: ObjectKeyframe[];
  vfx?: VfxKeyframe[];
  tags: string[];
  generationSource?: 'offline_procedural' | 'ollama' | 'gemini' | 'openai';
  modelIdentifier?: string;
  version?: number;
}

export interface QualityValidationReport {
  score: number; // 0 - 100
  passed: boolean;
  servoSpeedValid: boolean;
  servoMaxVelocity: number; // deg/s
  audioClipping: boolean;
  maxAudioAmplitude: number; // 0.0 to 1.0
  estimatedFps: number;
  estimatedFlashBytes: number;
  estimatedPsramBytes: number;
  emotionalSyncScore: number;
  warnings: string[];
  recommendations: string[];
  objectCollisionValid?: boolean;
  trackSynchronizationValid?: boolean;
  memorySafetyBudgetMB?: number;
}

export interface HardwareConfig {
  id: HardwareProfileId;
  name: string;
  mcu: 'ESP32-S3-N16R8' | 'ESP32-S3-N8R8';
  flashSizeMB: number;
  psramSizeMB: number;
  displayController: 'ST7789' | 'ILI9341';
  screenWidth: 320;
  screenHeight: 240;
  displayPins: {
    mosi: number;
    sclk: number;
    cs: number;
    dc: number;
    rst: number;
    bl: number;
  };
  servoPins: {
    headYaw: number;
    leftArm: number;
    rightArm: number;
  };
  servoCalibration: {
    headTrim: number; // offset in degrees (-20 to +20)
    leftTrim: number;
    rightTrim: number;
    headInvert: boolean;
    leftInvert: boolean;
    rightInvert: boolean;
    maxSpeedDegPerSec: number; // SG90 physical max ~420
    maxAccDegPerSec2: number;
  };
  audioPins: {
    bclk: number;
    lrc: number;
    dout: number;
  };
  touchPins: {
    headTouch: number;
    leftArmTouch: number;
    rightArmTouch: number;
  };
  sdPins?: {
    cs: number;
    mosi: number;
    sclk: number;
    miso: number;
  };
  hasMic: boolean;
  hasMpu6050: boolean;
  hasMicroSD: boolean;
}

export interface SdCardManifest {
  version: string;
  robotName: string;
  exportedAt: string;
  storage: {
    totalRequiredBytes: number;
    totalRequiredMB: number;
    sdCardCapacityGB: number;
  };
  animations: Array<{
    id: string;
    name: string;
    filePath: string;
    duration: number;
    fps: number;
    emotion: string;
    soundFiles: string[];
  }>;
  sounds: Array<{
    id: string;
    name: string;
    category: string;
    filePath: string;
    format: 'WAV_16BIT_16KHZ_MONO';
    sizeBytes: number;
    license: string;
  }>;
  behaviors: Array<{
    id: string;
    filePath: string;
  }>;
}

export interface SdLicenseEntry {
  soundId: string;
  name: string;
  category: string;
  source: string;
  license: string;
  creator?: string;
  notes?: string;
}

export interface BehaviourNode {
  id: string;
  label: string;
  type: 'state' | 'trigger' | 'condition' | 'action';
  x: number;
  y: number;
  properties: {
    stateName?: string;
    animationId?: string;
    triggerType?: 'touch_head' | 'sound_detected' | 'timer' | 'idle_timeout' | 'shake' | 'touch_left' | 'touch_right';
    intervalSeconds?: number;
    probability?: number;
    cooldownSeconds?: number;
  };
}

export interface BehaviourEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface BehaviourGraph {
  nodes: BehaviourNode[];
  edges: BehaviourEdge[];
}

export interface RobotLiveState {
  currentHeadYaw: number;
  currentLeftArm: number;
  currentRightArm: number;
  isPlaying: boolean;
  currentTime: number;
  fps: number;
  touchHeadActive: boolean;
  touchLeftActive: boolean;
  touchRightActive: boolean;
  soundLevel: number;
  connectedViaSerial: boolean;
  serialPortName: string | null;
  hardwareCapabilities?: {
    firmwareVersion: string;
    psramAvailableKB: number;
    displayDetected: boolean;
    servosReady: boolean;
  };
}
