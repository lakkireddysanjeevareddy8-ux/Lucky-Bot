import React, { useState, useEffect, useRef } from 'react';
import { 
  Wand2, 
  Sparkles, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  Edit3, 
  Save, 
  Download, 
  RefreshCw, 
  Volume2, 
  Activity, 
  Layers, 
  Cpu 
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { Robot3DCanvas } from '../simulator/Robot3DCanvas';
import { renderLuckyFace } from '../../engine/ai/proceduralFaceEngine';
import { proceduralAudio } from '../../engine/audio/synth';
import { 
  EmotionType, 
  PersonalityType, 
  VisualStyleType, 
  SoundStyleType, 
  MotionIntensity, 
  HardwareProfileId 
} from '../../types';

const PROMPT_SUGGESTIONS = [
  "Be super happy to see the user, tilt head and flap both arms excitedly while chirping happily",
  "Hear a strange noise, scan curiously left and right with squinting eyes, then make a questioning beep",
  "Get dizzy and confused after spinning around, eyes turn into spirals, arms drooping wobbling",
  "A sassy dance with rapid head bobbing, playful wink, and alternating arm pumps",
  "Sleepy yawn, heavy eyelids drooping shut, arms relaxing down into gentle nap, soft fading lullaby",
  "Surprised gasp! Eyes pop wide open, pupils contract, arms shoot straight up in shock with whistle",
  "Affectionate companion purr, glowing neon heart eyes, cheerful cat mouth, warm melodic chords",
  "Angry tantrum, sharp inward brow slant, jagged zigzag mouth, rapid arm flailing with harsh buzzes"
];

export const AiCreateSection: React.FC = () => {
  const { 
    currentAnimation, 
    generateFromPrompt, 
    isGenerating, 
    generationProgress, 
    generationStage,
    validationReport,
    setActiveSection,
    addToLibrary,
    isPlaying,
    play,
    pause,
    seek,
    currentTime
  } = useStudioStore();

  const [prompt, setPrompt] = useState(currentAnimation.prompt || PROMPT_SUGGESTIONS[0]);
  const [duration, setDuration] = useState<number>(currentAnimation.duration || 3.0);
  const [emotion, setEmotion] = useState<EmotionType>(currentAnimation.emotion || 'happy');
  const [personality, setPersonality] = useState<PersonalityType>(currentAnimation.personality || 'cheerful');
  const [visualStyle, setVisualStyle] = useState<VisualStyleType>(currentAnimation.visualStyle || 'cyberpunk_cyan');
  const [soundStyle, setSoundStyle] = useState<SoundStyleType>(currentAnimation.soundStyle || 'cute_squeaks');
  const [motionIntensity, setMotionIntensity] = useState<MotionIntensity>(currentAnimation.motionIntensity || 'energetic');
  const [hardwareProfile, setHardwareProfile] = useState<HardwareProfileId>('esp32s3_n16r8_st7789');
  const [variationsCount, setVariationsCount] = useState<number>(1);
  const [generationQuality, setGenerationQuality] = useState<'fast' | 'balanced' | 'ultra'>('ultra');

  const canvas2dRef = useRef<HTMLCanvasElement>(null);

  // Playback timer loop
  useEffect(() => {
    let animId: number;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      if (isPlaying) {
        const nextTime = currentTime + dt;
        if (nextTime >= currentAnimation.duration) {
          seek(0);
          pause();
        } else {
          seek(nextTime);
        }
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, currentTime, currentAnimation.duration]);

  // Find current facial frame & servo frame matching currentTime
  const currentFacialFrame = currentAnimation.facialKeyframes.length > 0
    ? currentAnimation.facialKeyframes[Math.min(
        currentAnimation.facialKeyframes.length - 1,
        Math.floor((currentTime / currentAnimation.duration) * currentAnimation.facialKeyframes.length)
      )]
    : undefined;

  const currentServoFrame = currentAnimation.servoKeyframes.length > 0
    ? currentAnimation.servoKeyframes[Math.min(
        currentAnimation.servoKeyframes.length - 1,
        Math.floor((currentTime / currentAnimation.duration) * currentAnimation.servoKeyframes.length)
      )]
    : undefined;

  // Render 2D Canvas Face
  useEffect(() => {
    const canvas = canvas2dRef.current;
    if (canvas && currentFacialFrame) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        renderLuckyFace(ctx, currentFacialFrame, 320, 240, visualStyle);
      }
    }
  }, [currentFacialFrame, visualStyle]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    await generateFromPrompt({
      prompt,
      duration,
      emotion,
      personality,
      visualStyle,
      soundStyle,
      intensity: motionIntensity
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-robot-border/70">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Wand2 className="w-6 h-6 text-cyan-400" />
              AI Animation Production Studio
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              One-Prompt Generation
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate synchronized 320×240 facial expressions, original companion robot vocalizations, and 3-axis SG90 servo choreography from a single natural prompt.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSection('animation_editor')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Open in Manual Editor</span>
          </button>

          <button
            onClick={() => addToLibrary(currentAnimation)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 transition"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save to Library</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls & Prompt / Right Live Synchronized Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Prompt Input & Generation Settings */}
        <div className="lg:col-span-7 space-y-5">
          {/* Prompt Card */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Natural Language Prompt
              </label>
              <span className="text-[10px] font-mono text-slate-500">Supports full companion emotions & gestures</span>
            </div>

            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="Describe your robot routine (e.g. 'Tilt head inquisitively, blink twice, wave right arm, and make a curious high chirp')..."
                className="w-full bg-[#0c101d] border border-robot-border/90 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition resize-none font-sans"
              />
            </div>

            {/* Prompt Quick Suggestion Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-slate-400">Quick Prompt Inspirations:</span>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_SUGGESTIONS.slice(0, 4).map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(s)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-cyan-950/60 hover:text-cyan-300 text-slate-300 border border-slate-700/60 hover:border-cyan-800/60 transition truncate max-w-[280px]"
                    title={s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Selectors Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-robot-border/50">
              {/* Duration Selector */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(parseFloat(e.target.value))}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value={1.5}>1.5s (Quick Reaction)</option>
                  <option value={2.0}>2.0s (Short Gesture)</option>
                  <option value={3.0}>3.0s (Standard Arc)</option>
                  <option value={4.0}>4.0s (Elaborate Beat)</option>
                  <option value={5.0}>5.0s (Full Routine)</option>
                </select>
              </div>

              {/* Emotion Selector */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Primary Emotion</label>
                <select
                  value={emotion}
                  onChange={(e) => setEmotion(e.target.value as EmotionType)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="happy">Happy (Joyful)</option>
                  <option value="excited">Excited (Hyper)</option>
                  <option value="curious">Curious (Inquisitive)</option>
                  <option value="surprised">Surprised (Shock)</option>
                  <option value="sad">Sad (Melancholic)</option>
                  <option value="angry">Angry (Tantrum)</option>
                  <option value="sleepy">Sleepy (Yawn)</option>
                  <option value="dizzy">Dizzy (Spirals)</option>
                  <option value="love">Love (Hearts)</option>
                  <option value="sassy">Sassy (Wink)</option>
                </select>
              </div>

              {/* Visual Style */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Visual Screen Style</label>
                <select
                  value={visualStyle}
                  onChange={(e) => setVisualStyle(e.target.value as VisualStyleType)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="cyberpunk_cyan">Cyberpunk Cyan</option>
                  <option value="kawaii_pastel">Kawaii Pastel Pink</option>
                  <option value="retro_amber">Retro Amber OLED</option>
                  <option value="monochrome_matrix">Monochrome Matrix</option>
                  <option value="emerald_synth">Emerald Synth</option>
                </select>
              </div>

              {/* Sound Style */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Sound Identity</label>
                <select
                  value={soundStyle}
                  onChange={(e) => setSoundStyle(e.target.value as SoundStyleType)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="cute_squeaks">Cute Squeaks & Blips</option>
                  <option value="r2_chirps">R2-D2 FM Sweeps</option>
                  <option value="walle_emotive">Wall-E Emotive Hums</option>
                  <option value="8bit_arcade">8-Bit Retro Chimes</option>
                  <option value="soft_melodic">Soft Melodic Bells</option>
                </select>
              </div>

              {/* Motion Intensity */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Motion Dynamics</label>
                <select
                  value={motionIntensity}
                  onChange={(e) => setMotionIntensity(e.target.value as MotionIntensity)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="subtle">Subtle & Gentle</option>
                  <option value="balanced">Balanced Physical</option>
                  <option value="dramatic">Dramatic Expressions</option>
                  <option value="energetic">Energetic / Hyper</option>
                </select>
              </div>

              {/* Character Personality */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Personality</label>
                <select
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value as PersonalityType)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="cheerful">Cheerful Companion</option>
                  <option value="shy">Shy & Timid</option>
                  <option value="feisty">Feisty & Bold</option>
                  <option value="zen">Zen & Peaceful</option>
                  <option value="mischievous">Mischievous</option>
                  <option value="inquisitive">Inquisitive</option>
                </select>
              </div>

              {/* Hardware Profile */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Hardware Target</label>
                <select
                  value={hardwareProfile}
                  onChange={(e) => setHardwareProfile(e.target.value as HardwareProfileId)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="esp32s3_n16r8_st7789">ESP32-S3 N16R8 (ST7789)</option>
                  <option value="esp32s3_n8r8_ili9341">ESP32-S3 N8R8 (ILI9341)</option>
                  <option value="virtual_simulator">Virtual Simulator Only</option>
                </select>
              </div>

              {/* Generation Quality */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Quality Mode</label>
                <select
                  value={generationQuality}
                  onChange={(e) => setGenerationQuality(e.target.value as any)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  <option value="ultra">Ultra Smooth (24 FPS)</option>
                  <option value="balanced">Balanced (18 FPS)</option>
                  <option value="fast">Fast Draft (12 FPS)</option>
                </select>
              </div>
            </div>

            {/* Action Buttons: Generate & Cancel */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 py-3 px-5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-black flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>Generating Sequence...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Generate Complete Robot Sequence</span>
                  </>
                )}
              </button>

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-4 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                title="Regenerate with variation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Multi-Stage Generation Progress Indicator */}
            {isGenerating && (
              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyan-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    {generationStage}
                  </span>
                  <span className="text-cyan-400 font-bold">{generationProgress}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-300" 
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Generated Storyboard Beats Card */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                AI Generated Storyboard & Emotional Arc
              </h3>
              <span className="text-[10px] font-mono text-slate-500">
                {currentAnimation.storyboard.length} Sequenced Beats
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {currentAnimation.storyboard.map((beat, index) => (
                <div 
                  key={beat.id}
                  className="p-3 rounded-xl bg-[#0c101d] border border-robot-border/70 space-y-2 hover:border-cyan-500/40 transition"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-400 font-bold">Beat {index + 1}</span>
                    <span className="text-slate-500">{beat.time.toFixed(1)}s - {(beat.time + beat.duration).toFixed(1)}s</span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 truncate">{beat.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{beat.description}</p>
                  
                  <div className="pt-2 border-t border-slate-800 space-y-1 text-[10px] font-mono">
                    <div className="text-cyan-300/80 truncate">Face: {beat.facialSummary}</div>
                    <div className="text-purple-300/80 truncate">Motion: {beat.motionSummary}</div>
                    <div className="text-amber-300/80 truncate">Sound: {beat.audioSummary}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quality Validation & Hardware Safety Card */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Automated Quality & Hardware Safety Validation
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {validationReport.score}/100 Score
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {validationReport.passed ? 'PASSED' : 'CHECK NEEDED'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono">
              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Servo Peak Velocity</span>
                <span className={`font-bold ${validationReport.servoSpeedValid ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {validationReport.servoMaxVelocity}°/s (Limit: 480°)
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Audio Peak Amp</span>
                <span className={`font-bold ${!validationReport.audioClipping ? 'text-emerald-400' : 'text-red-400'}`}>
                  {(validationReport.maxAudioAmplitude * 100).toFixed(0)}% (Clean)
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Estimated FPS</span>
                <span className="font-bold text-cyan-400">
                  {validationReport.estimatedFps} FPS (ST7789 SPI)
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-slate-500 block text-[10px]">PSRAM Buffer</span>
                <span className="font-bold text-purple-400">
                  {(validationReport.estimatedPsramBytes / 1024).toFixed(0)} KB (8MB avail)
                </span>
              </div>
            </div>

            {validationReport.recommendations.length > 0 && (
              <p className="text-[11px] text-slate-400 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800">
                💡 <span className="font-semibold text-slate-300">AI Recommendation:</span> {validationReport.recommendations[0]}
              </p>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Live Synchronized 3D Preview & Screen */}
        <div className="lg:col-span-5 space-y-5">
          {/* 3D Robot Simulator Viewport */}
          <div className="bg-robot-card rounded-2xl p-4 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-cyan-400" />
                Live 3D Virtual Robot
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                {currentTime.toFixed(2)}s / {currentAnimation.duration.toFixed(1)}s
              </span>
            </div>

            <div className="w-full h-72 rounded-xl bg-[#090d18] border border-robot-border/80 overflow-hidden relative">
              <Robot3DCanvas
                currentFrame={currentFacialFrame}
                headYaw={currentServoFrame?.headYaw}
                leftArm={currentServoFrame?.leftArm}
                rightArm={currentServoFrame?.rightArm}
                visualStyle={visualStyle}
                onTouchHead={() => {
                  proceduralAudio.playTrack([
                    { time: 0, duration: 0.15, frequency: 1200, endFrequency: 1800, type: 'sine', volume: 0.5 }
                  ]);
                }}
              />
            </div>

            {/* Playback Scrubber & Transport */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-3">
                <button
                  onClick={isPlaying ? pause : play}
                  className="w-8 h-8 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black flex items-center justify-center font-bold transition shadow-md shadow-cyan-500/20"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
                </button>

                <button
                  onClick={() => { pause(); seek(0); }}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"
                  title="Reset to 0s"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Progress bar */}
                <input
                  type="range"
                  min={0}
                  max={currentAnimation.duration}
                  step={0.01}
                  value={currentTime}
                  onChange={(e) => seek(parseFloat(e.target.value))}
                  className="flex-1 accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />

                <span className="text-xs font-mono text-slate-400 min-w-[40px] text-right">
                  {currentTime.toFixed(1)}s
                </span>
              </div>
            </div>
          </div>

          {/* 320x240 Pixel TFT Display Direct Mirror */}
          <div className="bg-robot-card rounded-2xl p-4 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                320×240 TFT Display Direct Mirror
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                ST7789 / ILI9341 1:1 Pixel Match
              </span>
            </div>

            <div className="flex items-center justify-center p-2 rounded-xl bg-black border border-robot-border/80">
              <canvas
                ref={canvas2dRef}
                width={320}
                height={240}
                className="w-full max-w-[320px] h-auto rounded-lg shadow-inner shadow-cyan-500/20 border border-slate-800"
              />
            </div>

            {/* Current Servo Angles Readout */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs pt-1">
              <div className="p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Head Yaw</span>
                <span className="text-cyan-400 font-bold">{currentServoFrame?.headYaw || 90}°</span>
              </div>
              <div className="p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Left Arm</span>
                <span className="text-purple-400 font-bold">{currentServoFrame?.leftArm || 30}°</span>
              </div>
              <div className="p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Right Arm</span>
                <span className="text-emerald-400 font-bold">{currentServoFrame?.rightArm || 150}°</span>
              </div>
            </div>

            {/* Quick 1-Click ESP32 Export Button */}
            <button
              onClick={() => setActiveSection('export_center')}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 transition flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export C++ Code / Binary for ESP32</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
