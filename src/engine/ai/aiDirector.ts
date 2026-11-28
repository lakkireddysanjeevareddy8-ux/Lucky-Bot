import { 
  SceneBeat, 
  EmotionType, 
  ObjectType, 
  VfxType, 
  AudioCategory,
  AnimationSequence,
  VisualStyleType,
  SoundStyleType,
  MotionIntensity,
  PersonalityType
} from '../../types';
import { compileSceneBeats } from './sceneCompiler';
import { parsePrompt } from './promptParser';

export interface StoryDirectorRequest {
  prompt: string;
  duration?: number;
  emotion?: EmotionType;
  personality?: PersonalityType;
  visualStyle?: VisualStyleType;
  soundStyle?: SoundStyleType;
  intensity?: MotionIntensity;
  provider?: 'offline' | 'ollama' | 'gemini' | 'openai';
  apiKey?: string;
  ollamaUrl?: string;
  ollamaModel?: string;
  openaiEndpoint?: string;
  openaiModel?: string;
}

export async function directAnimationScene(req: StoryDirectorRequest): Promise<AnimationSequence> {
  const parsed = parsePrompt(req.prompt);
  const promptLower = req.prompt.toLowerCase();

  // Determine duration from prompt or user preference (1s to 60s)
  let duration = req.duration || parsed.duration;
  if (/(\d+)\s*(?:seconds?|secs?|s)\b/i.test(promptLower)) {
    const match = promptLower.match(/(\d+)\s*(?:seconds?|secs?|s)\b/i);
    if (match) duration = Math.max(1.0, Math.min(60.0, parseFloat(match[1])));
  } else if (promptLower.includes('mosquito') || promptLower.includes('story') || promptLower.includes('chase') || promptLower.includes('finally')) {
    // Multi-beat cinematic narrative story default
    if (!req.duration) duration = 14.0;
  }

  const emotion = req.emotion || parsed.emotion;
  const personality = req.personality || parsed.personality;
  const visualStyle = req.visualStyle || parsed.visualStyle;
  const soundStyle = req.soundStyle || parsed.soundStyle;
  const intensity = req.intensity || parsed.intensity;

  let sceneBeats: SceneBeat[] = [];
  let generationSource: 'offline_procedural' | 'ollama' | 'gemini' | 'openai' = 'offline_procedural';
  let modelIdentifier: string = 'LuckyBot-OfflineDirector-v3.0';

  // Check if online AI provider is requested and keys are present
  if (req.provider === 'gemini' && req.apiKey) {
    try {
      sceneBeats = await fetchGeminiSceneDirector(req.prompt, duration, req.apiKey);
      generationSource = 'gemini';
      modelIdentifier = 'gemini-1.5-flash';
    } catch (err) {
      console.warn('Gemini AI Director failed, falling back to Offline Procedural Director:', err);
    }
  } else if (req.provider === 'openai' && req.apiKey) {
    try {
      sceneBeats = await fetchOpenAISceneDirector(req.prompt, duration, req.apiKey, req.openaiEndpoint, req.openaiModel);
      generationSource = 'openai';
      modelIdentifier = req.openaiModel || 'gpt-4o-mini';
    } catch (err) {
      console.warn('OpenAI Director failed, falling back to Offline Procedural Director:', err);
    }
  } else if (req.provider === 'ollama' && req.ollamaUrl) {
    try {
      sceneBeats = await fetchOllamaSceneDirector(req.prompt, duration, req.ollamaUrl, req.ollamaModel || 'llama3');
      generationSource = 'ollama';
      modelIdentifier = req.ollamaModel || 'llama3';
    } catch (err) {
      console.warn('Ollama Director failed, falling back to Offline Procedural Director:', err);
    }
  }

  // If no external model responded or offline mode selected, use intelligent Offline Procedural Director
  if (!sceneBeats || sceneBeats.length === 0) {
    sceneBeats = composeProceduralStory(req.prompt, duration, emotion, intensity);
    generationSource = 'offline_procedural';
    modelIdentifier = 'LuckyBot-ProceduralDirector-3.0';
  }

  // Compile the scene beats into frame-by-frame synchronized tracks
  const compiled = compileSceneBeats(sceneBeats, duration, visualStyle);

  // Build Storyboard summary beats for legacy & UI view compatibility
  const storyboard = sceneBeats.map((b, idx) => ({
    id: `beat-${idx + 1}`,
    time: b.startTime,
    duration: b.duration,
    title: `Act ${idx + 1}: ${capitalize(b.emotion)} - ${b.narrative.slice(0, 35)}...`,
    emotion: b.emotion,
    description: b.narrative,
    facialSummary: `${b.facialIntent.eyeShape} eyes, ${b.facialIntent.mouthType} mouth, ${b.facialIntent.eyebrowState} brows`,
    motionSummary: `Head: ${b.servoIntents.headGesture}, Left: ${b.servoIntents.leftArmGesture}, Right: ${b.servoIntents.rightArmGesture}`,
    audioSummary: b.audioIntents.map(a => `${a.category}: ${a.description}`).join('; ') || 'Companion vocalization'
  }));

  const id = 'anim_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const name = generateSceneTitle(req.prompt, emotion);

  return {
    id,
    name,
    description: `A cinematic ${duration.toFixed(1)}s multi-beat routine: ${req.prompt}`,
    prompt: req.prompt,
    createdAt: new Date().toISOString(),
    duration,
    fps: compiled.fps,
    emotion,
    personality,
    visualStyle,
    soundStyle,
    motionIntensity: intensity,
    storyboard,
    sceneBeats,
    facialKeyframes: compiled.facialKeyframes,
    servoKeyframes: compiled.servoKeyframes,
    audioNotes: compiled.audioNotes,
    audioClips: compiled.audioClips,
    objects: compiled.objects,
    vfx: compiled.vfx,
    tags: [emotion, personality, `${duration.toFixed(0)}s`, generationSource],
    generationSource,
    modelIdentifier,
    version: 3
  };
}

export function composeProceduralStory(
  prompt: string,
  totalDuration: number,
  baseEmotion: EmotionType,
  intensity: MotionIntensity
): SceneBeat[] {
  const p = prompt.toLowerCase();

  // Pattern A: Mosquito / Insect Chase Story
  if (p.includes('mosquito') || p.includes('fly') || p.includes('bug')) {
    return composeMosquitoStory(totalDuration);
  }

  // Pattern B: Eating Food / Strawberry / Apple Story
  if (p.includes('eat') || p.includes('strawberry') || p.includes('apple') || p.includes('food') || p.includes('feed')) {
    return composeEatingStory(totalDuration, p.includes('apple') ? 'apple' : 'strawberry');
  }

  // Pattern C: Drinking Water / Drink Story
  if (p.includes('drink') || p.includes('water') || p.includes('thirst') || p.includes('cup')) {
    return composeDrinkingStory(totalDuration);
  }

  // Pattern D: Butterfly Catching Story
  if (p.includes('butterfly') || p.includes('catch')) {
    return composeButterflyStory(totalDuration);
  }

  // Pattern E: Sleep & Dream Story
  if (p.includes('sleep') || p.includes('dream') || p.includes('nap') || p.includes('yawn')) {
    return composeSleepStory(totalDuration);
  }

  // Pattern F: Gift Opening Celebration Story
  if (p.includes('gift') || p.includes('present') || p.includes('birthday') || p.includes('open')) {
    return composeGiftStory(totalDuration);
  }

  // Pattern G: Generic Narrative Multi-Beat Arc (Anticipation -> Action -> Peak Emotion -> Resolution)
  return composeGenericStory(totalDuration, baseEmotion, intensity);
}

function composeMosquitoStory(duration: number): SceneBeat[] {
  const step = duration / 7;
  return [
    {
      id: 'beat_mosq_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: 'A tiny annoying mosquito enters the screen buzzing erratically.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'neutral',
        mouthType: 'line',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'entering',
        startPos: [20, 40],
        endPos: [110, 80]
      }],
      vfxIntents: [],
      audioIntents: [{ category: 'ambient', description: 'Faint high-pitch mosquito buzz', timingOffset: 0.1 }],
      servoIntents: {
        headGesture: 'track_object',
        leftArmGesture: 'idle_down',
        rightArmGesture: 'idle_down',
        intensity: 'subtle'
      }
    },
    {
      id: 'beat_mosq_2',
      startTime: step,
      duration: step,
      emotion: 'curious',
      narrative: 'Lucky Bot locks eyes with the mosquito and tracks its buzzing trajectory.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: true,
        blinkPattern: 'double_blink',
        eyebrowState: 'skeptical_one_up',
        mouthType: 'o_mouth',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'flying',
        startPos: [110, 80],
        endPos: [210, 110]
      }],
      vfxIntents: [],
      audioIntents: [{ category: 'question', description: 'Curious questioning chirp', timingOffset: 0.2 }],
      servoIntents: {
        headGesture: 'track_object',
        leftArmGesture: 'ready',
        rightArmGesture: 'ready',
        intensity: 'balanced'
      }
    },
    {
      id: 'beat_mosq_3',
      startTime: step * 2,
      duration: step,
      emotion: 'irritated',
      narrative: 'The mosquito buzzes right in front of its face; Lucky Bot becomes visibly irritated.',
      facialIntent: {
        emotion: 'irritated',
        eyeShape: 'squint',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'furrowed_angry',
        mouthType: 'zigzag',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'hovering',
        startPos: [210, 110],
        endPos: [160, 90]
      }],
      vfxIntents: [{ type: 'sweat_drops', intensity: 0.6, position: [260, 40] }],
      audioIntents: [{ category: 'grumble', description: 'Irritated electronic buzz grumble', timingOffset: 0.1 }],
      servoIntents: {
        headGesture: 'shake_no',
        leftArmGesture: 'ready',
        rightArmGesture: 'reach_for_object',
        intensity: 'dramatic'
      }
    },
    {
      id: 'beat_mosq_4',
      startTime: step * 3,
      duration: step,
      emotion: 'excited',
      narrative: 'Lucky Bot winds up both arms and claps together to catch the mosquito!',
      facialIntent: {
        emotion: 'excited',
        eyeShape: 'wide',
        eyeSquint: false,
        blinkPattern: 'none',
        eyebrowState: 'furrowed_angry',
        mouthType: 'gasp',
        blush: false,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'hovering',
        startPos: [160, 90],
        endPos: [160, 90]
      }],
      vfxIntents: [{ type: 'dust_cloud', intensity: 0.8, position: [160, 100] }],
      audioIntents: [{ category: 'sfx', description: 'Sharp clap impact sound', timingOffset: 0.3 }],
      servoIntents: {
        headGesture: 'center',
        leftArmGesture: 'catch_clap',
        rightArmGesture: 'catch_clap',
        intensity: 'energetic'
      }
    },
    {
      id: 'beat_mosq_5',
      startTime: step * 4,
      duration: step,
      emotion: 'surprised',
      narrative: 'Lucky Bot opens its hands, but the mosquito escapes and taunts it!',
      facialIntent: {
        emotion: 'surprised',
        eyeShape: 'wide',
        eyeSquint: false,
        blinkPattern: 'flutter',
        eyebrowState: 'raised',
        mouthType: 'o_mouth',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'flying',
        startPos: [160, 90],
        endPos: [280, 30]
      }],
      vfxIntents: [{ type: 'sweat_drops', intensity: 0.7, position: [240, 50] }],
      audioIntents: [{ category: 'question', description: 'Disappointed drop chirp', timingOffset: 0.15 }],
      servoIntents: {
        headGesture: 'jerk_surprised',
        leftArmGesture: 'ready',
        rightArmGesture: 'ready',
        intensity: 'dramatic'
      }
    },
    {
      id: 'beat_mosq_6',
      startTime: step * 5,
      duration: step,
      emotion: 'angry',
      narrative: 'Lucky Bot has an angry tantrum, fire in its eyes, flailing its arms in frustration.',
      facialIntent: {
        emotion: 'angry',
        eyeShape: 'angry_slant',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'furrowed_angry',
        mouthType: 'zigzag',
        blush: false,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{
        type: 'mosquito',
        action: 'exiting',
        startPos: [280, 30],
        endPos: [330, 10]
      }],
      vfxIntents: [
        { type: 'fire_flames', intensity: 0.9, position: [160, 60] },
        { type: 'screen_shake', intensity: 0.8, position: [160, 120] }
      ],
      audioIntents: [{ category: 'grumble', description: 'Furious robotic buzz growl', timingOffset: 0.1 }],
      servoIntents: {
        headGesture: 'shake_no',
        leftArmGesture: 'flail',
        rightArmGesture: 'flail',
        intensity: 'energetic'
      }
    },
    {
      id: 'beat_mosq_7',
      startTime: step * 6,
      duration: step,
      emotion: 'crying',
      narrative: 'Exhausted from anger, Lucky Bot breaks down into animated tears and soft whimpers.',
      facialIntent: {
        emotion: 'crying',
        eyeShape: 'teardrop',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'sad_inner_raised',
        mouthType: 'cry',
        blush: false,
        pupilTrackingTarget: 'look_down'
      },
      objectIntents: [],
      vfxIntents: [{ type: 'tears_stream', intensity: 1.0, position: [160, 130] }],
      audioIntents: [{ category: 'crying', description: 'Melancholic crying whimpers and sniffle', timingOffset: 0.1 }],
      servoIntents: {
        headGesture: 'droop_sad',
        leftArmGesture: 'cover_eyes',
        rightArmGesture: 'idle_down',
        intensity: 'subtle'
      }
    }
  ];
}

function composeEatingStory(duration: number, fruitType: ObjectType): SceneBeat[] {
  const step = duration / 4;
  return [
    {
      id: 'beat_eat_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: `A fresh delicious ${fruitType} appears on the screen. Lucky Bot notices with delight.`,
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: fruitType,
        action: 'entering',
        startPos: [160, 10],
        endPos: [160, 140]
      }],
      vfxIntents: [{ type: 'sparkles', intensity: 0.6, position: [160, 140] }],
      audioIntents: [{ category: 'question', description: 'Excited discovery chirp', timingOffset: 0.2 }],
      servoIntents: {
        headGesture: 'track_object',
        leftArmGesture: 'idle_down',
        rightArmGesture: 'idle_down',
        intensity: 'balanced'
      }
    },
    {
      id: 'beat_eat_2',
      startTime: step,
      duration: step,
      emotion: 'excited',
      narrative: 'Lucky Bot reaches with both arms to hold the food near its mouth.',
      facialIntent: {
        emotion: 'excited',
        eyeShape: 'heart',
        eyeSquint: false,
        blinkPattern: 'none',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: true,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{
        type: fruitType,
        action: 'idle',
        startPos: [160, 140],
        endPos: [160, 160]
      }],
      vfxIntents: [{ type: 'floating_hearts', intensity: 0.7, position: [160, 90] }],
      audioIntents: [{ category: 'vocalization', description: 'Happy high-pitch chime', timingOffset: 0.15 }],
      servoIntents: {
        headGesture: 'nod',
        leftArmGesture: 'reach_for_object',
        rightArmGesture: 'reach_for_object',
        intensity: 'balanced'
      }
    },
    {
      id: 'beat_eat_3',
      startTime: step * 2,
      duration: step,
      emotion: 'eating',
      narrative: 'Munch munch! Lucky Bot happily chews with puffed cheeks and chewing sounds.',
      facialIntent: {
        emotion: 'eating',
        eyeShape: 'crescent',
        eyeSquint: true,
        blinkPattern: 'flutter',
        eyebrowState: 'neutral',
        mouthType: 'eat_chew',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{
        type: fruitType,
        action: 'eaten',
        startPos: [160, 160],
        endPos: [160, 170]
      }],
      vfxIntents: [{ type: 'sparkles', intensity: 0.8, position: [160, 170] }],
      audioIntents: [{ category: 'eating', description: 'Cute rhythmic chewing crunch sounds', timingOffset: 0.1 }],
      servoIntents: {
        headGesture: 'bob',
        leftArmGesture: 'ready',
        rightArmGesture: 'ready',
        intensity: 'balanced'
      }
    },
    {
      id: 'beat_eat_4',
      startTime: step * 3,
      duration: step,
      emotion: 'happy',
      narrative: 'Yum! Fully satisfied and energetic, Lucky Bot celebrates with glowing sparkles.',
      facialIntent: {
        emotion: 'happy',
        eyeShape: 'crescent',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'smile',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [],
      vfxIntents: [{ type: 'confetti_burst', intensity: 0.9, position: [160, 80] }],
      audioIntents: [{ category: 'laughter', description: 'Joyful giggling arpeggio', timingOffset: 0.2 }],
      servoIntents: {
        headGesture: 'center',
        leftArmGesture: 'wave',
        rightArmGesture: 'wave',
        intensity: 'energetic'
      }
    }
  ];
}

function composeDrinkingStory(duration: number): SceneBeat[] {
  const step = duration / 3;
  return [
    {
      id: 'beat_drink_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: 'A refreshing glass of water enters. Lucky Bot looks thirsty.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'o_mouth',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'water_glass', action: 'entering', startPos: [300, 150], endPos: [160, 150] }],
      vfxIntents: [],
      audioIntents: [{ category: 'vocalization', description: 'Curious ascending whistle', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'track_object', leftArmGesture: 'idle_down', rightArmGesture: 'reach_for_object', intensity: 'subtle' }
    },
    {
      id: 'beat_drink_2',
      startTime: step,
      duration: step,
      emotion: 'drinking',
      narrative: 'Lucky Bot drinks the water with smooth gulping animation.',
      facialIntent: {
        emotion: 'drinking',
        eyeShape: 'squint',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'neutral',
        mouthType: 'drink_gulp',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{ type: 'water_glass', action: 'idle', startPos: [160, 150], endPos: [160, 150] }],
      vfxIntents: [{ type: 'water_splash', intensity: 0.7, position: [160, 140] }],
      audioIntents: [{ category: 'drinking', description: 'Water gulping sounds', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'tilt_right', leftArmGesture: 'ready', rightArmGesture: 'reach_for_object', intensity: 'balanced' }
    },
    {
      id: 'beat_drink_3',
      startTime: step * 2,
      duration: step,
      emotion: 'surprised',
      narrative: 'Hiccup! Lucky Bot surprises itself with a cute little robotic hiccup.',
      facialIntent: {
        emotion: 'surprised',
        eyeShape: 'wide',
        eyeSquint: false,
        blinkPattern: 'double_blink',
        eyebrowState: 'raised',
        mouthType: 'o_mouth',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{ type: 'water_glass', action: 'exiting', startPos: [160, 150], endPos: [10, 150] }],
      vfxIntents: [{ type: 'cartoon_poof', intensity: 0.6, position: [160, 90] }],
      audioIntents: [{ category: 'sneeze', description: 'Short cute hiccup squeak', timingOffset: 0.2 }],
      servoIntents: { headGesture: 'jerk_surprised', leftArmGesture: 'scratch_head', rightArmGesture: 'idle_down', intensity: 'dramatic' }
    }
  ];
}

function composeButterflyStory(duration: number): SceneBeat[] {
  const step = duration / 3;
  return [
    {
      id: 'beat_bf_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: 'A radiant butterfly flutters across the screen.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: false,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'butterfly', action: 'flying', startPos: [20, 60], endPos: [150, 70] }],
      vfxIntents: [{ type: 'sparkles', intensity: 0.7, position: [150, 70] }],
      audioIntents: [{ category: 'vocalization', description: 'Gentle flutter melodic chime', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'track_object', leftArmGesture: 'idle_down', rightArmGesture: 'ready', intensity: 'subtle' }
    },
    {
      id: 'beat_bf_2',
      startTime: step,
      duration: step,
      emotion: 'happy',
      narrative: 'The butterfly lands near Lucky Bot, who gently extends its hand.',
      facialIntent: {
        emotion: 'happy',
        eyeShape: 'crescent',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'raised',
        mouthType: 'cat_3',
        blush: true,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'butterfly', action: 'hovering', startPos: [150, 70], endPos: [180, 130] }],
      vfxIntents: [{ type: 'floating_hearts', intensity: 0.6, position: [180, 110] }],
      audioIntents: [{ category: 'vocalization', description: 'Warm purring frequency hum', timingOffset: 0.15 }],
      servoIntents: { headGesture: 'tilt_left', leftArmGesture: 'idle_down', rightArmGesture: 'reach_for_object', intensity: 'subtle' }
    },
    {
      id: 'beat_bf_3',
      startTime: step * 2,
      duration: step,
      emotion: 'celebrating',
      narrative: 'Butterfly takes flight as Lucky Bot waves goodbye joyfully.',
      facialIntent: {
        emotion: 'celebrating',
        eyeShape: 'heart',
        eyeSquint: false,
        blinkPattern: 'flutter',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: true,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'butterfly', action: 'exiting', startPos: [180, 130], endPos: [320, 20] }],
      vfxIntents: [{ type: 'confetti_burst', intensity: 0.7, position: [160, 60] }],
      audioIntents: [{ category: 'laughter', description: 'Happy companion melody', timingOffset: 0.2 }],
      servoIntents: { headGesture: 'track_object', leftArmGesture: 'idle_down', rightArmGesture: 'wave', intensity: 'balanced' }
    }
  ];
}

function composeSleepStory(duration: number): SceneBeat[] {
  const step = duration / 3;
  return [
    {
      id: 'beat_sleep_1',
      startTime: 0,
      duration: step,
      emotion: 'sleepy',
      narrative: 'Big yawning stretch! Lucky Bot feels extremely sleepy.',
      facialIntent: {
        emotion: 'sleepy',
        eyeShape: 'squint',
        eyeSquint: true,
        blinkPattern: 'flutter',
        eyebrowState: 'neutral',
        mouthType: 'o_mouth',
        blush: false,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [],
      vfxIntents: [{ type: 'sweat_drops', intensity: 0.4, position: [260, 40] }],
      audioIntents: [{ category: 'yawn', description: 'Deep yawning descending glide', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'tilt_right', leftArmGesture: 'flail', rightArmGesture: 'flail', intensity: 'balanced' }
    },
    {
      id: 'beat_sleep_2',
      startTime: step,
      duration: step,
      emotion: 'sleepy',
      narrative: 'Heavy eyelids drop shut, arms settle down into deep rest pose.',
      facialIntent: {
        emotion: 'sleepy',
        eyeShape: 'line',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'neutral',
        mouthType: 'line',
        blush: false,
        pupilTrackingTarget: 'look_down'
      },
      objectIntents: [],
      vfxIntents: [{ type: 'sleep_bubbles', intensity: 0.8, position: [240, 60] }],
      audioIntents: [{ category: 'ambient', description: 'Soft soothing harmonic drone', timingOffset: 0.2 }],
      servoIntents: { headGesture: 'droop_sad', leftArmGesture: 'idle_down', rightArmGesture: 'idle_down', intensity: 'subtle' }
    },
    {
      id: 'beat_sleep_3',
      startTime: step * 2,
      duration: step,
      emotion: 'sleepy',
      narrative: 'Floating dream clouds and cozy companion sleep.',
      facialIntent: {
        emotion: 'sleepy',
        eyeShape: 'crescent',
        eyeSquint: true,
        blinkPattern: 'none',
        eyebrowState: 'neutral',
        mouthType: 'smile',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{ type: 'cloud', action: 'hovering', startPos: [160, 40], endPos: [160, 40] }],
      vfxIntents: [{ type: 'dream_cloud', intensity: 0.9, position: [160, 40] }],
      audioIntents: [{ category: 'vocalization', description: 'Gentle rhythmic breathing purr', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'center', leftArmGesture: 'idle_down', rightArmGesture: 'idle_down', intensity: 'subtle' }
    }
  ];
}

function composeGiftStory(duration: number): SceneBeat[] {
  const step = duration / 3;
  return [
    {
      id: 'beat_gift_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: 'A wrapped gift box appears! Lucky Bot is thrilled.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'star',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: true,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'gift', action: 'entering', startPos: [160, 20], endPos: [160, 140] }],
      vfxIntents: [{ type: 'sparkles', intensity: 0.7, position: [160, 140] }],
      audioIntents: [{ category: 'vocalization', description: 'Excited ascending arpeggio', timingOffset: 0.2 }],
      servoIntents: { headGesture: 'track_object', leftArmGesture: 'ready', rightArmGesture: 'ready', intensity: 'balanced' }
    },
    {
      id: 'beat_gift_2',
      startTime: step,
      duration: step,
      emotion: 'excited',
      narrative: 'Opening the gift box with anticipation!',
      facialIntent: {
        emotion: 'excited',
        eyeShape: 'wide',
        eyeSquint: false,
        blinkPattern: 'none',
        eyebrowState: 'raised',
        mouthType: 'gasp',
        blush: true,
        pupilTrackingTarget: 'object'
      },
      objectIntents: [{ type: 'gift', action: 'broken', startPos: [160, 140], endPos: [160, 140] }],
      vfxIntents: [{ type: 'cartoon_poof', intensity: 0.9, position: [160, 140] }],
      audioIntents: [{ category: 'sfx', description: 'Pop opening sound effect', timingOffset: 0.25 }],
      servoIntents: { headGesture: 'nod', leftArmGesture: 'reach_for_object', rightArmGesture: 'reach_for_object', intensity: 'dramatic' }
    },
    {
      id: 'beat_gift_3',
      startTime: step * 2,
      duration: step,
      emotion: 'celebrating',
      narrative: 'Confetti explodes as Lucky Bot celebrates happily!',
      facialIntent: {
        emotion: 'celebrating',
        eyeShape: 'heart',
        eyeSquint: false,
        blinkPattern: 'flutter',
        eyebrowState: 'raised',
        mouthType: 'open_smile',
        blush: true,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [{ type: 'star', action: 'hovering', startPos: [160, 100], endPos: [160, 60] }],
      vfxIntents: [{ type: 'confetti_burst', intensity: 1.0, position: [160, 80] }],
      audioIntents: [{ category: 'laughter', description: 'Joyful victory fanfare', timingOffset: 0.1 }],
      servoIntents: { headGesture: 'center', leftArmGesture: 'wave', rightArmGesture: 'wave', intensity: 'energetic' }
    }
  ];
}

function composeGenericStory(duration: number, emotion: EmotionType, intensity: MotionIntensity): SceneBeat[] {
  const step = duration / 3;
  return [
    {
      id: 'beat_gen_1',
      startTime: 0,
      duration: step,
      emotion: 'curious',
      narrative: 'Awakening with alert posture and curious gaze towards the user.',
      facialIntent: {
        emotion: 'curious',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'raised',
        mouthType: 'smile',
        blush: false,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [],
      vfxIntents: [],
      audioIntents: [{ category: 'question', description: 'Greeting wake-up chirp', timingOffset: 0.15 }],
      servoIntents: { headGesture: 'tilt_left', leftArmGesture: 'ready', rightArmGesture: 'ready', intensity: 'subtle' }
    },
    {
      id: 'beat_gen_2',
      startTime: step,
      duration: step,
      emotion,
      narrative: `Expressing peak ${emotion} with full expressive character gestures and vocalizations.`,
      facialIntent: {
        emotion,
        eyeShape: emotion === 'love' ? 'heart' : emotion === 'angry' ? 'angry_slant' : emotion === 'sad' ? 'teardrop' : 'crescent',
        eyeSquint: emotion === 'happy' || emotion === 'angry',
        blinkPattern: 'flutter',
        eyebrowState: emotion === 'angry' ? 'furrowed_angry' : emotion === 'sad' ? 'sad_inner_raised' : 'raised',
        mouthType: emotion === 'happy' ? 'open_smile' : emotion === 'sad' ? 'cry' : emotion === 'angry' ? 'zigzag' : 'smile',
        blush: emotion === 'happy' || emotion === 'love',
        pupilTrackingTarget: 'center'
      },
      objectIntents: [],
      vfxIntents: emotion === 'sad' ? [{ type: 'tears_stream', intensity: 0.8, position: [160, 120] }] :
                  emotion === 'angry' ? [{ type: 'fire_flames', intensity: 0.8, position: [160, 60] }] :
                  emotion === 'happy' ? [{ type: 'sparkles', intensity: 0.7, position: [160, 60] }] : [],
      audioIntents: [{ category: emotion === 'sad' ? 'crying' : emotion === 'angry' ? 'grumble' : 'laughter', description: `${emotion} vocalization`, timingOffset: 0.1 }],
      servoIntents: {
        headGesture: emotion === 'angry' ? 'shake_no' : emotion === 'sad' ? 'droop_sad' : 'nod',
        leftArmGesture: emotion === 'happy' ? 'wave' : 'ready',
        rightArmGesture: emotion === 'happy' ? 'wave' : 'ready',
        intensity
      }
    },
    {
      id: 'beat_gen_3',
      startTime: step * 2,
      duration: step,
      emotion: 'neutral',
      narrative: 'Gracefully settling back into receptive companion idle posture.',
      facialIntent: {
        emotion: 'neutral',
        eyeShape: 'normal',
        eyeSquint: false,
        blinkPattern: 'normal',
        eyebrowState: 'neutral',
        mouthType: 'smile',
        blush: false,
        pupilTrackingTarget: 'center'
      },
      objectIntents: [],
      vfxIntents: [],
      audioIntents: [{ category: 'vocalization', description: 'Gentle confirmation blip', timingOffset: 0.2 }],
      servoIntents: { headGesture: 'center', leftArmGesture: 'idle_down', rightArmGesture: 'idle_down', intensity: 'subtle' }
    }
  ];
}

function generateSceneTitle(prompt: string, emotion: string): string {
  const clean = prompt.replace(/[^\w\s]/gi, '').trim();
  const words = clean.split(/\s+/).slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return words.length > 3 ? words : `${emotion.toUpperCase()} Routine`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// External AI Integrations with Structured Schema Enforcement
async function fetchGeminiSceneDirector(prompt: string, duration: number, apiKey: string): Promise<SceneBeat[]> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const systemPrompt = `You are an AI Character Animation Director for Lucky Bot. Return ONLY a JSON array of 3 to 7 SceneBeats covering ${duration} seconds.
Each beat MUST follow this schema:
{
  "id": "beat_1",
  "startTime": 0.0,
  "duration": 2.0,
  "emotion": "happy",
  "narrative": "description",
  "facialIntent": { "emotion": "happy", "eyeShape": "normal", "eyeSquint": false, "blinkPattern": "normal", "eyebrowState": "neutral", "mouthType": "smile", "blush": true, "pupilTrackingTarget": "center" },
  "objectIntents": [],
  "vfxIntents": [],
  "audioIntents": [{ "category": "laughter", "description": "sound desc", "timingOffset": 0.1 }],
  "servoIntents": { "headGesture": "center", "leftArmGesture": "wave", "rightArmGesture": "wave", "intensity": "balanced" }
}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${systemPrompt}\nUser Story Prompt: ${prompt}` }] }]
    })
  });
  if (!res.ok) throw new Error(`Gemini API HTTP Error: ${res.status}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
}

async function fetchOpenAISceneDirector(
  prompt: string, 
  duration: number, 
  apiKey: string, 
  endpointUrl: string = 'https://api.openai.com/v1/chat/completions',
  model: string = 'gpt-4o-mini'
): Promise<SceneBeat[]> {
  const systemPrompt = `You are an AI Character Animation Director for Lucky Bot. Output ONLY a JSON array of SceneBeats covering ${duration} seconds according to the schema.`;
  const res = await fetch(endpointUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7
    })
  });
  if (!res.ok) throw new Error(`OpenAI API HTTP Error: ${res.status}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty response from OpenAI');
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
}

async function fetchOllamaSceneDirector(prompt: string, duration: number, url: string, model: string): Promise<SceneBeat[]> {
  const systemPrompt = `You are an AI Character Animation Director for Lucky Bot. Return ONLY a JSON array of SceneBeats for ${duration}s.`;
  const res = await fetch(`${url}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: `${systemPrompt}\nPrompt: ${prompt}`,
      stream: false,
      format: 'json'
    })
  });
  if (!res.ok) throw new Error(`Ollama API HTTP Error: ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.response);
}
