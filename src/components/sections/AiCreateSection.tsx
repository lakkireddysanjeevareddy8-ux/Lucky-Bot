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
  MessageSquare, 
  Send, 
  Layers, 
  Cpu, 
  Undo, 
  Redo, 
  ChevronDown, 
  ChevronUp 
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
  "A mosquito enters the screen. Lucky Bot notices it, follows it with its eyes, becomes irritated, tries to catch it, misses, gets angry and finally starts crying.",
  "Lucky Bot eats a delicious red strawberry, chews happily with puffed cheeks, then celebrates with confetti sparkles!",
  "A glass of water appears. Lucky Bot drinks it with thirsty gulps, then gives a cute surprise hiccup!",
  "A glowing butterfly flutters in. Lucky Bot reaches out gently, butterfly lands, and robot waves goodbye joyfully.",
  "Sleepy yawn! Heavy eyelids droop shut, arms relax down into cozy nap with floating dream bubbles.",
  "Lucky Bot opens a birthday gift box, confetti explodes and robot does a happy celebration dance!"
];

const REFINEMENT_CHIPS = [
  "Make this animation cuter",
  "Make the eyes bigger",
  "Improve the crying effect",
  "Slow down the arm movements",
  "Add a funny ending",
  "Replace the strawberry with an apple",
  "Make the sound more expressive"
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
    currentTime,
    refineWithAI,
    refinementHistory,
    undo,
    redo,
    historyIndex,
    history
  } = useStudioStore();

  const [prompt, setPrompt] = useState(currentAnimation.prompt || PROMPT_SUGGESTIONS[0]);
  const [duration, setDuration] = useState<number>(currentAnimation.duration || 14.0);
  const [emotion, setEmotion] = useState<EmotionType>(currentAnimation.emotion || 'happy');
  const [personality, setPersonality] = useState<PersonalityType>(currentAnimation.personality || 'cheerful');
  const [visualStyle, setVisualStyle] = useState<VisualStyleType>(currentAnimation.visualStyle || 'lucky_signature');
  const [soundStyle, setSoundStyle] = useState<SoundStyleType>(currentAnimation.soundStyle || 'expressive_vocal');
  const [motionIntensity, setMotionIntensity] = useState<MotionIntensity>(currentAnimation.motionIntensity || 'balanced');
  const [hardwareProfile, setHardwareProfile] = useState<HardwareProfileId>('esp32s3_n16r8_st7789');
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [refinementInput, setRefinementInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const canvas2dRef = useRef<HTMLCanvasElement>(null);

  // Playback loop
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

  // Current facial frame & servo frame matching currentTime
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

  // Render 2D Canvas Face with Objects & VFX
  useEffect(() => {
    const canvas = canvas2dRef.current;
    if (canvas && currentFacialFrame) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Overlay objects at current time
        const activeFrameWithScene = {
          ...currentFacialFrame,
          objects: currentAnimation.objects?.filter(o => currentTime >= o.time && currentTime <= o.time + o.duration),
          vfx: currentAnimation.vfx?.filter(v => currentTime >= v.time && currentTime <= v.time + v.duration)
        };
        renderLuckyFace(ctx, activeFrameWithScene, 320, 240, visualStyle);
      }
    }
  }, [currentFacialFrame, visualStyle, currentTime, currentAnimation.objects, currentAnimation.vfx]);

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

  const handleSendRefinement = async (text: string) => {
    if (!text.trim() || isRefining) return;
    setIsRefining(true);
    await refineWithAI(text);
    setRefinementInput('');
    setIsRefining(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-robot-border/70">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Wand2 className="w-6 h-6 text-cyan-400" />
              AI Animation Production Studio Pro 3.0
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              AI Director Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate cinematic, multi-beat story animations with synchronized 320×240 graphics, object interactions, particle VFX, expressive vocalizations, and 3-axis kinematics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo / Redo */}
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 disabled:opacity-40 transition"
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 disabled:opacity-40 transition"
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveSection('animation_editor')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Multitrack Editor</span>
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Prompt & Story Direction (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Prompt Input Card */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Natural-Language Story Prompt
              </label>
              
              {/* Generation Source Badge */}
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                currentAnimation.generationSource === 'gemini' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' :
                currentAnimation.generationSource === 'openai' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                currentAnimation.generationSource === 'ollama' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
              }`}>
                Source: {currentAnimation.generationSource === 'offline_procedural' ? 'Offline Procedural Director v3.0' : currentAnimation.modelIdentifier || currentAnimation.generationSource}
              </span>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="Describe complete stories (e.g. 'A mosquito enters the screen. Lucky Bot notices it, follows it with its eyes, becomes irritated, tries to catch it, misses, gets angry and finally starts crying')..."
              className="w-full bg-[#0c101d] border border-robot-border/90 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition resize-none font-sans"
            />

            {/* Quick Inspiration Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-slate-400">Cinematic Story Inspirations:</span>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_SUGGESTIONS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPrompt(s);
                      if (s.includes('mosquito')) setDuration(14.0);
                      else if (s.includes('strawberry') || s.includes('gift')) setDuration(8.0);
                      else setDuration(5.0);
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-cyan-950/60 hover:text-cyan-300 text-slate-300 border border-slate-700/60 hover:border-cyan-800/60 transition truncate max-w-[320px]"
                    title={s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 py-3 px-5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-black flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>Directing Complete Story...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Generate Complete Robot Animation</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="px-3 py-3 rounded-xl text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1"
                title="Toggle Advanced Controls"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{showAdvanced ? 'Hide Options' : 'Options'}</span>
                {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            </div>

            {/* Expandable Advanced Options */}
            {showAdvanced && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-robot-border/50">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Duration (1s - 60s)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step={0.5}
                    value={duration}
                    onChange={(e) => setDuration(parseFloat(e.target.value) || 3.0)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Visual Style</label>
                  <select
                    value={visualStyle}
                    onChange={(e) => setVisualStyle(e.target.value as VisualStyleType)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2 py-1.5 text-xs text-slate-200"
                  >
                    <option value="lucky_signature">Lucky Signature (#26C9F4 / OLED)</option>
                    <option value="cyberpunk_cyan">Cyberpunk Cyan</option>
                    <option value="cartoon_vibrant">Cartoon Vibrant</option>
                    <option value="kawaii_pastel">Kawaii Pastel Pink</option>
                    <option value="retro_amber">Retro Amber OLED</option>
                    <option value="monochrome_matrix">Monochrome Matrix</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Sound Style</label>
                  <select
                    value={soundStyle}
                    onChange={(e) => setSoundStyle(e.target.value as SoundStyleType)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2 py-1.5 text-xs text-slate-200"
                  >
                    <option value="expressive_vocal">Expressive Robot Vocals</option>
                    <option value="cute_squeaks">Cute Squeaks & Purrs</option>
                    <option value="r2_chirps">R2-D2 FM Sweeps</option>
                    <option value="walle_emotive">Wall-E Emotive Hums</option>
                    <option value="8bit_arcade">8-Bit Retro Chimes</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Motion Dynamics</label>
                  <select
                    value={motionIntensity}
                    onChange={(e) => setMotionIntensity(e.target.value as MotionIntensity)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2 py-1.5 text-xs text-slate-200"
                  >
                    <option value="subtle">Subtle & Gentle</option>
                    <option value="balanced">Balanced Physical</option>
                    <option value="dramatic">Dramatic Expressions</option>
                    <option value="energetic">Energetic / Hyper</option>
                  </select>
                </div>
              </div>
            )}

            {/* Progress Bar */}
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

          {/* Conversational AI Refinement Assistant */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                Conversational AI Refinement Assistant
              </h3>
              <span className="text-[10px] font-mono text-slate-500">Edit without replacing unchanged tracks</span>
            </div>

            {/* Quick Refinement Chips */}
            <div className="flex flex-wrap gap-1.5">
              {REFINEMENT_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendRefinement(chip)}
                  disabled={isRefining}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-[#0c101d] hover:bg-purple-950/60 hover:text-purple-300 text-slate-300 border border-slate-800 hover:border-purple-800/60 transition disabled:opacity-40"
                >
                  + {chip}
                </button>
              ))}
            </div>

            {/* Chat Input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={refinementInput}
                onChange={(e) => setRefinementInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendRefinement(refinementInput)}
                placeholder="Ask AI to refine (e.g. 'Make the crying tears more dramatic', 'Slow down the arms', 'Add a funny ending')..."
                className="flex-1 bg-[#0c101d] border border-robot-border rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-400 font-sans"
              />
              <button
                onClick={() => handleSendRefinement(refinementInput)}
                disabled={isRefining || !refinementInput.trim()}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition disabled:opacity-40 flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Refine</span>
              </button>
            </div>

            {/* Refinement History Log */}
            {refinementHistory.length > 0 && (
              <div className="max-h-36 overflow-y-auto space-y-1.5 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
                {refinementHistory.slice(-4).map((entry, idx) => (
                  <div key={idx} className={`p-2 rounded-lg ${entry.role === 'user' ? 'bg-slate-900/60 text-slate-300' : 'bg-purple-950/40 text-purple-200 border border-purple-800/40'}`}>
                    <span className="font-semibold text-slate-400">[{entry.role === 'user' ? 'User Instruction' : 'AI Director'}]: </span>
                    {entry.text}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Structured Scene Beats Breakdown */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Cinematic Scene Beats ({currentAnimation.storyboard.length} Acts)
              </h3>
              <span className="text-[10px] font-mono text-cyan-400">Total Duration: {currentAnimation.duration.toFixed(1)}s</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {currentAnimation.storyboard.map((beat, index) => (
                <div 
                  key={beat.id}
                  className="p-3 rounded-xl bg-[#0c101d] border border-robot-border/70 space-y-2 hover:border-cyan-500/40 transition"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-400 font-bold">Act {index + 1}</span>
                    <span className="text-slate-500">{beat.time.toFixed(1)}s - {(beat.time + beat.duration).toFixed(1)}s</span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 truncate">{beat.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{beat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Preview & Quality (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 3D Robot Viewport */}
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

            {/* Transport Scrubber */}
            <div className="flex items-center gap-3 pt-1">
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

              <input
                type="range"
                min={0}
                max={currentAnimation.duration}
                step={0.01}
                value={currentTime}
                onChange={(e) => seek(parseFloat(e.target.value))}
                className="flex-1 accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />

              <span className="text-xs font-mono text-slate-400 min-w-[45px] text-right">
                {currentTime.toFixed(1)}s
              </span>
            </div>
          </div>

          {/* 320x240 Pixel TFT Display Direct Mirror */}
          <div className="bg-robot-card rounded-2xl p-4 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                320×240 TFT Display Direct Mirror
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                ST7789 1:1 Pixel Match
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

            {/* Current Servo Angles */}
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

            {/* Quality Score & Safety Report */}
            <div className="p-3 rounded-xl bg-[#0c101d] border border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Validation Score: {validationReport.score}/100</span>
              </div>
              <span className="text-emerald-400 font-bold">
                Max V: {validationReport.servoMaxVelocity}°/s (&lt;380°)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
