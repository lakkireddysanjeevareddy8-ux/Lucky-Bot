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
  | 'celebrating';

export type PersonalityType = 'cheerful' | 'shy' | 'feisty' | 'zen' | 'mischievous' | 'inquisitive';
export type VisualStyleType = 'cyberpunk_cyan' | 'retro_amber' | 'kawaii_pastel' | 'monochrome_matrix' | 'emerald_synth';
export type SoundStyleType = 'r2_chirps' | 'walle_emotive' | 'cute_squeaks' | '8bit_arcade' | 'soft_melodic';
export type MotionIntensity = 'subtle' | 'balanced' | 'dramatic' | 'energetic';
export type HardwareProfileId = 'esp32s3_n16r8_st7789' | 'esp32s3_n8r8_ili9341' | 'virtual_simulator';

export interface KeyframePoint {
  time: number; // in seconds (0.0 to duration)
  value: number; // normalized or degree
  easing?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce';
}

export interface EyeParams {
  x: number; // center offset (-30 to 30)
  y: number; // center offset (-20 to 20)
  width: number; // eye width (default 50)
  height: number; // eye height (default 65)
  pupilX: number; // pupil offset (-15 to 15)
  pupilY: number; // pupil offset (-15 to 15)
  pupilSize: number; // 6 to 18
  eyelidTop: number; // 0 (open) to 1 (closed)
  eyelidBottom: number; // 0 (open) to 1 (squint)
  eyelidAngle: number; // in degrees (-30 to 30, sad to angry tilt)
  glowIntensity: number; // 0.0 to 1.0
  shape: 'normal' | 'heart' | 'star' | 'spiral' | 'squint' | 'wide' | 'line' | 'teardrop' | 'cross';
  color: string;
}

export interface MouthParams {
  type: 'smile' | 'open_smile' | 'frown' | 'o_mouth' | 'wavy' | 'line' | 'cat_3' | 'zigzag' | 'tongue' | 'none';
  width: number; // 10 to 80
  height: number; // 4 to 40
  y: number; // vertical position offset
  curve: number; // -1 (frown) to +1 (broad smile)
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
}

export interface FacialFrame {
  time: number;
  leftEye: EyeParams;
  rightEye: EyeParams;
  mouth: MouthParams;
  accessories: AccessoryParams;
}

export interface ServoFrame {
  time: number;
  headYaw: number; // 0 to 180, neutral 90
  leftArm: number; // 0 to 180, neutral 90
  rightArm: number; // 0 to 180, neutral 90
}

export interface AudioNote {
  time: number; // start time in seconds
  duration: number; // in seconds
  frequency: number; // in Hz
  endFrequency?: number; // for frequency chirps/sweeps
  type: 'sine' | 'square' | 'triangle' | 'sawtooth' | 'noise' | 'fm_chirp';
  volume: number; // 0.0 to 1.0
  modFrequency?: number; // for FM modulation
  modIndex?: number;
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
  duration: number; // in seconds (e.g. 3.0)
  fps: number; // 24 or 30
  emotion: EmotionType;
  personality: PersonalityType;
  visualStyle: VisualStyleType;
  soundStyle: SoundStyleType;
  motionIntensity: MotionIntensity;
  storyboard: StoryboardBeat[];
  facialKeyframes: FacialFrame[];
  servoKeyframes: ServoFrame[];
  audioNotes: AudioNote[];
  tags: string[];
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
  hasMic: boolean;
  hasMpu6050: boolean;
  hasMicroSD: boolean;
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
    triggerType?: 'touch_head' | 'sound_detected' | 'timer' | 'idle_timeout' | 'shake';
    intervalSeconds?: number;
    probability?: number;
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
}
