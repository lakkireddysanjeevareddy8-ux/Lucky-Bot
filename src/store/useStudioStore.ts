import { create } from 'zustand';
import { 
  AnimationSequence, 
  HardwareConfig, 
  RobotLiveState, 
  BehaviourGraph, 
  FacialFrame, 
  ServoFrame, 
  AudioNote,
  QualityValidationReport 
} from '../types';
import { generateAnimationSequence, GenerationRequest } from '../engine/ai/aiService';
import { validateAnimationQuality } from '../engine/ai/qualityValidator';
import { proceduralAudio } from '../engine/audio/synth';
import { webSerial } from '../engine/hardware/webSerial';

export type StudioSection = 
  | 'ai_create'
  | 'batch_generator'
  | 'animation_editor'
  | 'sound_studio'
  | 'motion_studio'
  | 'asset_library'
  | 'animation_library'
  | 'behaviour_designer'
  | 'robot_simulator'
  | 'hardware_manager'
  | 'export_center'
  | 'project_settings';

export interface AISettings {
  provider: 'offline' | 'ollama' | 'gemini' | 'openai';
  apiKey: string;
  ollamaUrl: string;
  ollamaModel: string;
}

interface StudioState {
  // Navigation
  activeSection: StudioSection;
  setActiveSection: (sec: StudioSection) => void;

  // Active Project & Animation
  currentAnimation: AnimationSequence;
  setCurrentAnimation: (anim: AnimationSequence) => void;
  updateAnimation: (partial: Partial<AnimationSequence>) => void;
  validationReport: QualityValidationReport;

  // Animation Library
  library: AnimationSequence[];
  addToLibrary: (anim: AnimationSequence) => void;
  deleteFromLibrary: (id: string) => void;

  // Playback Control
  isPlaying: boolean;
  currentTime: number;
  playbackSpeed: number;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;

  // AI Generation State
  isGenerating: boolean;
  generationProgress: number;
  generationStage: string;
  lastPrompt: string;
  generateFromPrompt: (req: GenerationRequest) => Promise<void>;

  // Hardware State & Config
  hardwareConfig: HardwareConfig;
  setHardwareConfig: (cfg: Partial<HardwareConfig>) => void;
  liveState: RobotLiveState;
  updateLiveState: (partial: Partial<RobotLiveState>) => void;

  // Behaviour State Machine
  behaviourGraph: BehaviourGraph;
  updateBehaviourGraph: (graph: BehaviourGraph) => void;

  // AI Configuration Settings
  aiSettings: AISettings;
  setAISettings: (settings: Partial<AISettings>) => void;
}

// Default initial animation: "Joyful Greeting"
const INITIAL_PROMPT = "Be super happy to see the user, tilt head and flap both arms excitedly while chirping happily";
const initialParsedReq: GenerationRequest = { prompt: INITIAL_PROMPT, duration: 3.0 };

export const useStudioStore = create<StudioState>((set, get) => ({
  activeSection: 'ai_create',
  setActiveSection: (sec) => set({ activeSection: sec }),

  currentAnimation: {
    id: 'anim_init_happy',
    name: 'Joyful Welcome',
    description: 'An energetic, happy companion greeting with high-speed arm flaps, glowing eyes, and cheerful chirps.',
    prompt: INITIAL_PROMPT,
    createdAt: new Date().toISOString(),
    duration: 3.0,
    fps: 24,
    emotion: 'happy',
    personality: 'cheerful',
    visualStyle: 'cyberpunk_cyan',
    soundStyle: 'cute_squeaks',
    motionIntensity: 'energetic',
    storyboard: [
      {
        id: 'beat-1',
        time: 0,
        duration: 1.0,
        title: 'Beat 1: Awakening & Joy Recognition',
        emotion: 'curious',
        description: 'Lucky Bot detects user presence, eyes blink and light up with glowing cyan radiance.',
        facialSummary: 'Soft upward blink, pupils dilate to 12px.',
        motionSummary: 'Head rotates 15° with arms preparing.',
        audioSummary: 'Ascending two-tone greeting chirp.'
      },
      {
        id: 'beat-2',
        time: 1.0,
        duration: 1.0,
        title: 'Beat 2: Enthusiastic Arm Flap',
        emotion: 'happy',
        description: 'Delivers full companion delight with synchronized arm flapping and cheek blushes.',
        facialSummary: 'Eyes curve into happy crescent moons with blush flares.',
        motionSummary: 'Both arms flap vigorously between 45° and 135°.',
        audioSummary: 'Melodic tri-tone arpeggio with pitch vibrato.'
      },
      {
        id: 'beat-3',
        time: 2.0,
        duration: 1.0,
        title: 'Beat 3: Settle & Standby',
        emotion: 'neutral',
        description: 'Head returns to center, arms ease to resting angle, eyes maintain attentive companion gaze.',
        facialSummary: 'Returns to friendly almond gaze.',
        motionSummary: 'Head glides smoothly to 90° center.',
        audioSummary: 'Short pleasant confirmation blip.'
      }
    ],
    facialKeyframes: [],
    servoKeyframes: [],
    audioNotes: [],
    tags: ['happy', 'greeting', 'companion', 'arms-flap']
  },

  validationReport: {
    score: 98,
    passed: true,
    servoSpeedValid: true,
    servoMaxVelocity: 360,
    audioClipping: false,
    maxAudioAmplitude: 0.65,
    estimatedFps: 24,
    estimatedFlashBytes: 135000,
    estimatedPsramBytes: 307200,
    emotionalSyncScore: 96,
    warnings: [],
    recommendations: ['Great dynamic balance between head tilt and arm flaps.']
  },

  library: [],

  isPlaying: false,
  currentTime: 0,
  playbackSpeed: 1.0,

  play: () => {
    const { isPlaying, currentAnimation } = get();
    if (isPlaying) return;
    set({ isPlaying: true });
    proceduralAudio.playTrack(currentAnimation.audioNotes);
  },

  pause: () => set({ isPlaying: false }),
  seek: (time) => set({ currentTime: Math.max(0, Math.min(get().currentAnimation.duration, time)) }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  isGenerating: false,
  generationProgress: 0,
  generationStage: '',
  lastPrompt: INITIAL_PROMPT,

  generateFromPrompt: async (req: GenerationRequest) => {
    set({ isGenerating: true, generationProgress: 10, generationStage: 'Parsing semantic prompt intent...', lastPrompt: req.prompt });

    try {
      await new Promise(r => setTimeout(r, 200));
      set({ generationProgress: 30, generationStage: 'Generating expressive storyboard beats...' });

      const anim = await generateAnimationSequence({
        ...req,
        provider: get().aiSettings.provider,
        apiKey: get().aiSettings.apiKey,
        ollamaUrl: get().aiSettings.ollamaUrl,
        ollamaModel: get().aiSettings.ollamaModel
      });

      set({ generationProgress: 60, generationStage: 'Synthesizing facial vector frames & procedural audio...' });
      await new Promise(r => setTimeout(r, 200));

      set({ generationProgress: 85, generationStage: 'Solving servo kinematics & physical trajectory limits...' });
      const report = validateAnimationQuality(anim);

      await new Promise(r => setTimeout(r, 150));
      set({ 
        currentAnimation: anim, 
        validationReport: report, 
        isGenerating: false, 
        generationProgress: 100, 
        generationStage: 'Complete!',
        currentTime: 0,
        isPlaying: false
      });

      // Also add to history/library
      get().addToLibrary(anim);
    } catch (err: any) {
      console.error('Generation failed:', err);
      set({ isGenerating: false, generationStage: 'Error generating sequence.' });
    }
  },

  setCurrentAnimation: (anim) => {
    const report = validateAnimationQuality(anim);
    set({ currentAnimation: anim, validationReport: report, currentTime: 0, isPlaying: false });
  },

  updateAnimation: (partial) => {
    const updated = { ...get().currentAnimation, ...partial };
    const report = validateAnimationQuality(updated);
    set({ currentAnimation: updated, validationReport: report });
  },

  addToLibrary: (anim) => {
    const current = get().library;
    if (!current.some(item => item.id === anim.id)) {
      set({ library: [anim, ...current] });
    }
  },

  deleteFromLibrary: (id) => {
    set({ library: get().library.filter(a => a.id !== id) });
  },

  hardwareConfig: {
    id: 'esp32s3_n16r8_st7789',
    name: 'Lucky Bot S3 Standard (N16R8 + ST7789)',
    mcu: 'ESP32-S3-N16R8',
    flashSizeMB: 16,
    psramSizeMB: 8,
    displayController: 'ST7789',
    screenWidth: 320,
    screenHeight: 240,
    displayPins: {
      mosi: 11,
      sclk: 12,
      cs: 10,
      dc: 9,
      rst: 14,
      bl: 13
    },
    servoPins: {
      headYaw: 4,
      leftArm: 5,
      rightArm: 6
    },
    audioPins: {
      bclk: 15,
      lrc: 16,
      dout: 17
    },
    touchPins: {
      headTouch: 1,
      leftArmTouch: 2,
      rightArmTouch: 3
    },
    hasMic: true,
    hasMpu6050: false,
    hasMicroSD: false
  },

  setHardwareConfig: (cfg) => {
    set({ hardwareConfig: { ...get().hardwareConfig, ...cfg } });
  },

  liveState: {
    currentHeadYaw: 90,
    currentLeftArm: 30,
    currentRightArm: 150,
    isPlaying: false,
    currentTime: 0,
    fps: 24,
    touchHeadActive: false,
    touchLeftActive: false,
    touchRightActive: false,
    soundLevel: 0,
    connectedViaSerial: false,
    serialPortName: null
  },

  updateLiveState: (partial) => {
    set({ liveState: { ...get().liveState, ...partial } });
  },

  behaviourGraph: {
    nodes: [
      { id: 'node_idle', label: 'Alert Standby Idle', type: 'state', x: 80, y: 150, properties: { stateName: 'Idle' } },
      { id: 'node_touch', label: 'Head Pet Detected', type: 'trigger', x: 320, y: 80, properties: { triggerType: 'touch_head' } },
      { id: 'node_happy', label: 'Purr & Happy Flutter', type: 'action', x: 560, y: 80, properties: { animationId: 'anim_happy' } },
      { id: 'node_sound', label: 'Voice Command / Loud Noise', type: 'trigger', x: 320, y: 240, properties: { triggerType: 'sound_detected' } },
      { id: 'node_curious', label: 'Curious Inquisitive Tilt', type: 'action', x: 560, y: 240, properties: { animationId: 'anim_curious' } }
    ],
    edges: [
      { id: 'e1', from: 'node_idle', to: 'node_touch', label: 'Capacitive Touch' },
      { id: 'e2', from: 'node_touch', to: 'node_happy', label: 'Execute Reaction' },
      { id: 'e3', from: 'node_idle', to: 'node_sound', label: 'INMP441 Threshold' },
      { id: 'e4', from: 'node_sound', to: 'node_curious', label: 'Track Sound Direction' }
    ]
  },

  updateBehaviourGraph: (graph) => set({ behaviourGraph: graph }),

  aiSettings: {
    provider: 'offline',
    apiKey: '',
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3'
  },

  setAISettings: (settings) => set({ aiSettings: { ...get().aiSettings, ...settings } })
}));

// Initialize initial animation frames on startup
setTimeout(async () => {
  const store = useStudioStore.getState();
  if (store.currentAnimation.facialKeyframes.length === 0) {
    await store.generateFromPrompt({ prompt: INITIAL_PROMPT, duration: 3.0 });
  }
}, 50);
