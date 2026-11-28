import { 
  EmotionType, 
  PersonalityType, 
  VisualStyleType, 
  SoundStyleType, 
  MotionIntensity 
} from '../../types';

export interface ParsedPromptResult {
  emotion: EmotionType;
  secondaryEmotion?: EmotionType;
  duration: number;
  intensity: MotionIntensity;
  personality: PersonalityType;
  visualStyle: VisualStyleType;
  soundStyle: SoundStyleType;
  tags: string[];
  intentDescription: string;
  detectedActions: {
    headTilt: boolean;
    headScan: boolean;
    headNod: boolean;
    armsWave: boolean;
    armsFlap: boolean;
    armsRaise: boolean;
    armsDroop: boolean;
    blinking: boolean;
    eyeWide: boolean;
    eyeSquint: boolean;
    heartEyes: boolean;
    spiralEyes: boolean;
    happyBounce: boolean;
  };
}

const EMOTION_KEYWORDS: Record<string, EmotionType> = {
  happy: 'happy',
  joy: 'happy',
  glad: 'happy',
  smile: 'happy',
  cheerful: 'happy',
  delight: 'happy',
  excited: 'excited',
  hyper: 'excited',
  celebrate: 'celebrating',
  party: 'celebrating',
  victory: 'celebrating',
  curious: 'curious',
  wonder: 'curious',
  inquisitive: 'curious',
  inspect: 'curious',
  investigate: 'curious',
  surprised: 'surprised',
  shock: 'surprised',
  gasp: 'surprised',
  wow: 'surprised',
  amazed: 'surprised',
  sad: 'sad',
  unhappy: 'sad',
  cry: 'sad',
  tear: 'sad',
  sorrow: 'sad',
  depressed: 'sad',
  angry: 'angry',
  furious: 'angry',
  mad: 'angry',
  rage: 'angry',
  grumpy: 'angry',
  sleepy: 'sleepy',
  tired: 'sleepy',
  yawn: 'sleepy',
  exhausted: 'sleepy',
  nap: 'sleepy',
  dizzy: 'dizzy',
  confused: 'dizzy',
  spinning: 'dizzy',
  woozy: 'dizzy',
  love: 'love',
  adore: 'love',
  affection: 'love',
  romantic: 'love',
  crush: 'love',
  heart: 'love',
  think: 'thinking',
  ponder: 'thinking',
  calculating: 'thinking',
  solve: 'thinking',
  sassy: 'sassy',
  cheeky: 'sassy',
  smug: 'sassy',
  flirt: 'sassy',
  scared: 'scared',
  afraid: 'scared',
  fear: 'scared',
  spooked: 'scared',
  tremble: 'scared',
};

export function parsePrompt(promptText: string): ParsedPromptResult {
  const lower = promptText.toLowerCase();

  // 1. Detect Primary Emotion
  let detectedEmotion: EmotionType = 'happy';
  let matchedKeyword = '';

  for (const [kw, emo] of Object.entries(EMOTION_KEYWORDS)) {
    if (new RegExp(`\\b${kw}\\b`, 'i').test(lower)) {
      detectedEmotion = emo;
      matchedKeyword = kw;
      break;
    }
  }

  // 2. Detect Duration (e.g., "for 4 seconds", "2s", "5 sec")
  let duration = 3.0; // default 3 seconds
  const secMatch = lower.match(/(\d+(\.\d+)?)\s*(?:seconds?|secs?|s)\b/);
  if (secMatch) {
    const val = parseFloat(secMatch[1]);
    if (!isNaN(val) && val >= 1.0 && val <= 10.0) {
      duration = val;
    }
  } else if (lower.includes('quick') || lower.includes('short')) {
    duration = 2.0;
  } else if (lower.includes('long') || lower.includes('elaborate')) {
    duration = 4.5;
  }

  // 3. Detect Intensity
  let intensity: MotionIntensity = 'balanced';
  if (lower.includes('super') || lower.includes('extreme') || lower.includes('intense') || lower.includes('crazy') || lower.includes('hyper')) {
    intensity = 'energetic';
  } else if (lower.includes('dramatic') || lower.includes('big') || lower.includes('wild')) {
    intensity = 'dramatic';
  } else if (lower.includes('subtle') || lower.includes('gentle') || lower.includes('slight') || lower.includes('soft') || lower.includes('slow')) {
    intensity = 'subtle';
  }

  // 4. Detect Specific Actions
  const detectedActions = {
    headTilt: /tilt|cock head|angle head/.test(lower),
    headScan: /scan|look around|look left|look right|search/.test(lower),
    headNod: /nod|agree|yes/.test(lower),
    armsWave: /wave|waving|greet|hello|hi/.test(lower),
    armsFlap: /flap|flutter|wings|excitedly/.test(lower),
    armsRaise: /raise arms|arms up|cheer|hurray|hands up/.test(lower),
    armsDroop: /droop|arms down|hang|relax|tired/.test(lower),
    blinking: /blink|winking|flutter eyes/.test(lower),
    eyeWide: /wide eyes|pop|huge eyes|shocked eyes/.test(lower),
    eyeSquint: /squint|skeptical|narrow eyes/.test(lower),
    heartEyes: /heart eyes|love eyes|hearts/.test(lower),
    spiralEyes: /spiral|dizzy eyes|hypnotic/.test(lower),
    happyBounce: /bounce|jump|hop|bob/.test(lower)
  };

  // 5. Detect Personality
  let personality: PersonalityType = 'cheerful';
  if (lower.includes('shy') || lower.includes('timid')) personality = 'shy';
  else if (lower.includes('feisty') || lower.includes('angry') || lower.includes('bold')) personality = 'feisty';
  else if (lower.includes('zen') || lower.includes('calm') || lower.includes('peaceful')) personality = 'zen';
  else if (lower.includes('mischievous') || lower.includes('tricky') || lower.includes('sneaky')) personality = 'mischievous';
  else if (lower.includes('curious') || lower.includes('inquisitive') || lower.includes('smart')) personality = 'inquisitive';

  // 6. Visual & Sound Styles based on emotion & prompt (Default: lucky_signature #26C9F4 on #000000 OLED)
  let visualStyle: VisualStyleType = 'lucky_signature';
  if (lower.includes('matrix') || lower.includes('green')) visualStyle = 'monochrome_matrix';
  else if (lower.includes('kawaii') || lower.includes('pink') || lower.includes('pastel')) visualStyle = 'kawaii_pastel';
  else if (lower.includes('amber') || lower.includes('retro')) visualStyle = 'retro_amber';
  else if (lower.includes('emerald') || lower.includes('cyberpunk')) visualStyle = 'cyberpunk_cyan';
  else if (lower.includes('cartoon') || lower.includes('vibrant')) visualStyle = 'cartoon_vibrant';

  let soundStyle: SoundStyleType = 'expressive_vocal';
  if (lower.includes('r2') || lower.includes('chirp')) soundStyle = 'r2_chirps';
  else if (lower.includes('walle')) soundStyle = 'walle_emotive';
  else if (lower.includes('8bit') || lower.includes('arcade')) soundStyle = '8bit_arcade';
  else if (lower.includes('squeak')) soundStyle = 'cute_squeaks';
  else if (lower.includes('melody') || lower.includes('music')) soundStyle = 'soft_melodic';

  const tags = [
    detectedEmotion,
    intensity,
    personality,
    `${duration.toFixed(1)}s`,
    'ai-generated'
  ];

  return {
    emotion: detectedEmotion,
    duration,
    intensity,
    personality,
    visualStyle,
    soundStyle,
    tags,
    intentDescription: `A ${intensity} ${detectedEmotion} expression sequence lasting ${duration.toFixed(1)}s with synchronized facial gestures, companion vocalizations, and 3-axis servo choreography.`,
    detectedActions
  };
}
