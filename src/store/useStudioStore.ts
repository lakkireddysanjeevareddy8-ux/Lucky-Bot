import { create } from 'zustand';
import { 
  AnimationSequence, 
  HardwareConfig, 
  RobotLiveState, 
  BehaviourGraph, 
  QualityValidationReport 
} from '../types';
import { generateAnimationSequence, refineAnimationWithAI, GenerationRequest } from '../engine/ai/aiService';
import { validateAnimationQuality } from '../engine/ai/qualityValidator';
import { proceduralAudio } from '../engine/audio/synth';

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
  openaiEndpoint: string;
  openaiModel: string;
}

interface StudioState {
  activeSection: StudioSection;
  setActiveSection: (sec: StudioSection) => void;

  currentAnimation: AnimationSequence;
  setCurrentAnimation: (anim: AnimationSequence) => void;
  updateAnimation: (partial: Partial<AnimationSequence>) => void;
  validationReport: QualityValidationReport;

  // Undo / Redo History
  history: AnimationSequence[];
  historyIndex: number;
  undo: () => void;
  redo: () => void;

  // Conversational AI Refinement
  refineWithAI: (instruction: string) => Promise<string>;
  refinementHistory: Array<{ role: 'user' | 'assistant'; text: string; timestamp: string }>;

  // Animation Library
  library: AnimationSequence[];
  addToLibrary: (anim: AnimationSequence) => void;
  deleteFromLibrary: (id: string) => void;

  // Playback Control (Single Authoritative Clock)
  isPlaying: boolean;
  currentTime: number;
  playbackSpeed: number;
  isLooping: boolean;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleLoop: () => void;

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

const INITIAL_PROMPT = "Be super happy to see the user, tilt head and flap both arms excitedly while chirping happily";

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
    storyboard: [],
    sceneBeats: [],
    facialKeyframes: [],
    servoKeyframes: [],
    audioNotes: [],
    objects: [],
    vfx: [],
    tags: ['happy', 'greeting', 'companion', 'arms-flap'],
    generationSource: 'offline_procedural',
    modelIdentifier: 'LuckyBot-ProceduralDirector-3.0',
    version: 1
  },

  validationReport: {
    score: 100,
    passed: true,
    servoSpeedValid: true,
    servoMaxVelocity: 312,
    audioClipping: false,
    maxAudioAmplitude: 0.65,
    estimatedFps: 24,
    estimatedFlashBytes: 135000,
    estimatedPsramBytes: 307200,
    emotionalSyncScore: 98,
    warnings: [],
    recommendations: ['Great dynamic balance between head tilt and arm flaps.']
  },

  history: [],
  historyIndex: -1,

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      const report = validateAnimationQuality(prev);
      set({ currentAnimation: prev, historyIndex: historyIndex - 1, validationReport: report });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      const report = validateAnimationQuality(next);
      set({ currentAnimation: next, historyIndex: historyIndex + 1, validationReport: report });
    }
  },

  refinementHistory: [],

  refineWithAI: async (instruction: string): Promise<string> => {
    const { currentAnimation, refinementHistory, history, historyIndex } = get();
    const result = refineAnimationWithAI(currentAnimation, instruction);
    const report = validateAnimationQuality(result.modifiedSequence);

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(result.modifiedSequence);

    set({
      currentAnimation: result.modifiedSequence,
      validationReport: report,
      history: newHistory,
      historyIndex: newHistory.length - 1,
      refinementHistory: [
        ...refinementHistory,
        { role: 'user', text: instruction, timestamp: new Date().toLocaleTimeString() },
        { role: 'assistant', text: result.changeSummary, timestamp: new Date().toLocaleTimeString() }
      ]
    });

    return result.changeSummary;
  },

  library: [],

  isPlaying: false,
  currentTime: 0,
  playbackSpeed: 1.0,
  isLooping: false,

  play: () => {
    const { isPlaying, currentAnimation } = get();
    if (isPlaying) return;
    set({ isPlaying: true });
    proceduralAudio.playTrack(currentAnimation.audioNotes);
  },

  pause: () => set({ isPlaying: false }),
  seek: (time) => set({ currentTime: Math.max(0, Math.min(get().currentAnimation.duration, time)) }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  toggleLoop: () => set(state => ({ isLooping: !state.isLooping })),

  isGenerating: false,
  generationProgress: 0,
  generationStage: '',
  lastPrompt: INITIAL_PROMPT,

  generateFromPrompt: async (req: GenerationRequest) => {
    set({ isGenerating: true, generationProgress: 15, generationStage: 'Directing cinematic scene beats & multi-emotion arc...', lastPrompt: req.prompt });

    try {
      await new Promise(r => setTimeout(r, 150));
      set({ generationProgress: 40, generationStage: 'Solving pupil tracking, objects & particle simulations...' });

      const anim = await generateAnimationSequence({
        ...req,
        provider: get().aiSettings.provider,
        apiKey: get().aiSettings.apiKey,
        ollamaUrl: get().aiSettings.ollamaUrl,
        ollamaModel: get().aiSettings.ollamaModel,
        openaiEndpoint: get().aiSettings.openaiEndpoint,
        openaiModel: get().aiSettings.openaiModel
      });

      set({ generationProgress: 75, generationStage: 'Synthesizing multi-formant audio & solving servo limits...' });
      const report = validateAnimationQuality(anim);

      await new Promise(r => setTimeout(r, 100));
      const { history, historyIndex } = get();
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(anim);

      set({ 
        currentAnimation: anim, 
        validationReport: report, 
        isGenerating: false, 
        generationProgress: 100, 
        generationStage: 'Complete!',
        currentTime: 0,
        isPlaying: false,
        history: newHistory,
        historyIndex: newHistory.length - 1
      });

      get().addToLibrary(anim);
    } catch (err: any) {
      console.error('Generation failed:', err);
      set({ isGenerating: false, generationStage: `Generation Error: ${err.message || 'Check connection'}` });
    }
  },

  setCurrentAnimation: (anim) => {
    const report = validateAnimationQuality(anim);
    const { history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(anim);
    set({ currentAnimation: anim, validationReport: report, currentTime: 0, isPlaying: false, history: newHistory, historyIndex: newHistory.length - 1 });
  },

  updateAnimation: (partial) => {
    const updated = { ...get().currentAnimation, ...partial };
    const report = validateAnimationQuality(updated);
    const { history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updated);
    set({ currentAnimation: updated, validationReport: report, history: newHistory, historyIndex: newHistory.length - 1 });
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
    servoCalibration: {
      headTrim: 0,
      leftTrim: 0,
      rightTrim: 0,
      headInvert: false,
      leftInvert: false,
      rightInvert: false,
      maxSpeedDegPerSec: 380,
      maxAccDegPerSec2: 1200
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
    ollamaModel: 'llama3',
    openaiEndpoint: 'https://api.openai.com/v1/chat/completions',
    openaiModel: 'gpt-4o-mini'
  },

  setAISettings: (settings) => set({ aiSettings: { ...get().aiSettings, ...settings } })
}));

setTimeout(async () => {
  const store = useStudioStore.getState();
  if (store.currentAnimation.facialKeyframes.length === 0) {
    await store.generateFromPrompt({ prompt: INITIAL_PROMPT, duration: 3.0 });
  }
}, 50);
