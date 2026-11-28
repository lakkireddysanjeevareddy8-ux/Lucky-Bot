import { AnimationSequence } from '../../types';
import { parsePrompt } from './promptParser';
import { generateStoryboard } from './storyboardEngine';
import { generateFacialAnimation } from './proceduralFaceEngine';
import { generateAudioTrack } from '../audio/synth';
import { generateServoAnimation } from '../motion/kinematics';

export interface GenerationRequest {
  prompt: string;
  duration?: number;
  emotion?: string;
  intensity?: string;
  personality?: string;
  visualStyle?: string;
  soundStyle?: string;
  provider?: 'offline' | 'ollama' | 'gemini' | 'openai';
  apiKey?: string;
  ollamaUrl?: string;
  ollamaModel?: string;
}

export async function generateAnimationSequence(req: GenerationRequest): Promise<AnimationSequence> {
  // 1. Initial Prompt Analysis & Parameter Extraction
  const parsed = parsePrompt(req.prompt);

  // Override with user selectors if explicitly provided
  if (req.duration && req.duration > 0) parsed.duration = req.duration;
  if (req.emotion) parsed.emotion = req.emotion as any;
  if (req.intensity) parsed.intensity = req.intensity as any;
  if (req.personality) parsed.personality = req.personality as any;
  if (req.visualStyle) parsed.visualStyle = req.visualStyle as any;
  if (req.soundStyle) parsed.soundStyle = req.soundStyle as any;

  // 2. If provider is Ollama/Gemini/OpenAI and online, try to refine the storyboard narrative
  // Otherwise, use our high quality offline procedural pipeline
  let storyboard = generateStoryboard(parsed);

  if (req.provider === 'ollama' && req.ollamaUrl) {
    try {
      const refined = await fetchOllamaEnhancement(req.prompt, req.ollamaUrl, req.ollamaModel || 'llama3');
      if (refined && refined.length > 0) {
        storyboard = refined;
      }
    } catch (e) {
      console.warn('Ollama connection failed, falling back to offline procedural engine:', e);
    }
  } else if (req.provider === 'gemini' && req.apiKey) {
    try {
      const refined = await fetchGeminiEnhancement(req.prompt, req.apiKey);
      if (refined && refined.length > 0) {
        storyboard = refined;
      }
    } catch (e) {
      console.warn('Gemini API call failed, falling back to offline procedural engine:', e);
    }
  }

  // 3. Generate Synchronized Subsystems
  const facialKeyframes = generateFacialAnimation(parsed);
  const audioNotes = generateAudioTrack(parsed);
  const servoKeyframes = generateServoAnimation(parsed);

  const id = 'anim_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6);
  const name = formatAnimationName(req.prompt, parsed.emotion);

  return {
    id,
    name,
    description: parsed.intentDescription,
    prompt: req.prompt,
    createdAt: new Date().toISOString(),
    duration: parsed.duration,
    fps: 24,
    emotion: parsed.emotion,
    personality: parsed.personality,
    visualStyle: parsed.visualStyle,
    soundStyle: parsed.soundStyle,
    motionIntensity: parsed.intensity,
    storyboard,
    facialKeyframes,
    servoKeyframes,
    audioNotes,
    tags: parsed.tags
  };
}

function formatAnimationName(prompt: string, emotion: string): string {
  const clean = prompt.replace(/[^\w\s]/gi, '').trim();
  const words = clean.split(/\s+/).slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return words.length > 3 ? words : `${emotion.toUpperCase()} Routine`;
}

async function fetchOllamaEnhancement(prompt: string, url: string, model: string) {
  const systemPrompt = `You are an AI character animator. Return ONLY a JSON array of 3-4 storyboard beats for robot expression with keys: id, time, duration, title, emotion, description, facialSummary, motionSummary, audioSummary.`;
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
  const data = await res.json();
  return JSON.parse(data.response);
}

async function fetchGeminiEnhancement(prompt: string, apiKey: string) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
  const systemPrompt = `You are a robotic character animation director. Output valid JSON array of 3-4 storyboard beats for robot animation with fields: id, time, duration, title, emotion, description, facialSummary, motionSummary, audioSummary.`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${systemPrompt}\nPrompt: ${prompt}` }] }]
    })
  });
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
}
