import React, { useState, useRef, useEffect } from 'react';
import { 
  Film, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Sliders, 
  Eye, 
  Smile, 
  Sparkles, 
  ChevronRight, 
  Layers 
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { renderLuckyFace } from '../../engine/ai/proceduralFaceEngine';
import { FacialFrame, EyeParams, MouthParams } from '../../types';

export const AnimationEditorSection: React.FC = () => {
  const { 
    currentAnimation, 
    updateAnimation, 
    currentTime, 
    seek, 
    isPlaying, 
    play, 
    pause 
  } = useStudioStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [onionSkin, setOnionSkin] = useState(false);
  const [selectedEye, setSelectedEye] = useState<'both' | 'left' | 'right'>('both');

  // Find or interpolate current facial frame
  const frameIndex = Math.min(
    Math.max(0, Math.floor((currentTime / currentAnimation.duration) * currentAnimation.facialKeyframes.length)),
    Math.max(0, currentAnimation.facialKeyframes.length - 1)
  );
  const activeFrame = currentAnimation.facialKeyframes[frameIndex] || {
    time: 0,
    leftEye: { x: -65, y: 0, width: 54, height: 72, pupilX: 0, pupilY: 0, pupilSize: 10, eyelidTop: 0, eyelidBottom: 0, eyelidAngle: 0, glowIntensity: 0.8, shape: 'normal', color: '#00f0ff' },
    rightEye: { x: 65, y: 0, width: 54, height: 72, pupilX: 0, pupilY: 0, pupilSize: 10, eyelidTop: 0, eyelidBottom: 0, eyelidAngle: 0, glowIntensity: 0.8, shape: 'normal', color: '#00f0ff' },
    mouth: { type: 'smile', width: 44, height: 14, y: 45, curve: 0.6 },
    accessories: { blush: true, blushIntensity: 0.7, sweatDrop: false, tearDrop: false, sparkles: false, questionMark: false, exclamationMark: false, heartOverlay: false }
  };

  // Render on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderLuckyFace(ctx, activeFrame, 320, 240, currentAnimation.visualStyle);
  }, [activeFrame, currentAnimation.visualStyle]);

  // Update Eye Attribute helper
  const updateEyeAttr = (key: keyof EyeParams, val: any) => {
    const newFrames = [...currentAnimation.facialKeyframes];
    if (!newFrames[frameIndex]) return;

    const frame = { ...newFrames[frameIndex] };
    if (selectedEye === 'both' || selectedEye === 'left') {
      frame.leftEye = { ...frame.leftEye, [key]: val };
    }
    if (selectedEye === 'both' || selectedEye === 'right') {
      frame.rightEye = { ...frame.rightEye, [key]: val };
    }
    newFrames[frameIndex] = frame;
    updateAnimation({ facialKeyframes: newFrames });
  };

  const updateMouthAttr = (key: keyof MouthParams, val: any) => {
    const newFrames = [...currentAnimation.facialKeyframes];
    if (!newFrames[frameIndex]) return;
    const frame = { ...newFrames[frameIndex] };
    frame.mouth = { ...frame.mouth, [key]: val };
    newFrames[frameIndex] = frame;
    updateAnimation({ facialKeyframes: newFrames });
  };

  const toggleAccessory = (key: keyof FacialFrame['accessories']) => {
    const newFrames = [...currentAnimation.facialKeyframes];
    if (!newFrames[frameIndex]) return;
    const frame = { ...newFrames[frameIndex] };
    frame.accessories = { ...frame.accessories, [key]: !frame.accessories[key] };
    newFrames[frameIndex] = frame;
    updateAnimation({ facialKeyframes: newFrames });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Film className="w-6 h-6 text-cyan-400" />
            Manual Facial Animation & Timeline Editor
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Fine-tune eye pupils, curved eyelids, mouth shapes, and accessories frame-by-frame.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setOnionSkin(!onionSkin)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition border ${
              onionSkin ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            Onion Skinning: {onionSkin ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 320x240 Canvas & Transport */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Pixel Canvas (320×240) • Frame #{frameIndex + 1}
              </span>
              <span className="text-xs font-mono text-cyan-400">
                {currentTime.toFixed(2)}s
              </span>
            </div>

            <div className="flex items-center justify-center p-3 rounded-xl bg-black border border-robot-border">
              <canvas
                ref={canvasRef}
                width={320}
                height={240}
                className="w-full max-w-[360px] h-auto rounded-lg shadow-2xl border border-slate-800"
              />
            </div>

            {/* Timeline Scrubber */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={isPlaying ? pause : play}
                  className="w-8 h-8 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black flex items-center justify-center font-bold transition"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
                </button>
                <button
                  onClick={() => { pause(); seek(0); }}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <input
                  type="range"
                  min={0}
                  max={currentAnimation.duration}
                  step={0.02}
                  value={currentTime}
                  onChange={(e) => seek(parseFloat(e.target.value))}
                  className="flex-1 accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />

                <span className="text-xs font-mono text-slate-300 min-w-[50px] text-right">
                  {currentTime.toFixed(2)}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Fine-tuning Sliders & Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-semibold text-slate-200">Eye Parameter Controls</span>
              </div>

              <div className="flex rounded-lg bg-slate-900 p-0.5 border border-slate-800 text-[11px] font-mono">
                {(['both', 'left', 'right'] as const).map(target => (
                  <button
                    key={target}
                    onClick={() => setSelectedEye(target)}
                    className={`px-2.5 py-0.5 rounded capitalize ${selectedEye === target ? 'bg-cyan-500 text-black font-semibold' : 'text-slate-400'}`}
                  >
                    {target}
                  </button>
                ))}
              </div>
            </div>

            {/* Eye Shape Select & Pupil Offsets */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Eye Shape</label>
                <select
                  value={activeFrame.leftEye.shape}
                  onChange={(e) => updateEyeAttr('shape', e.target.value)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="normal">Normal Capsule</option>
                  <option value="heart">Heart Shape</option>
                  <option value="spiral">Hypnotic Spiral</option>
                  <option value="squint">Squint Line</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Top Eyelid Closure: {Math.round(activeFrame.leftEye.eyelidTop * 100)}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={activeFrame.leftEye.eyelidTop}
                  onChange={(e) => updateEyeAttr('eyelidTop', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Pupil Saccade X: {Math.round(activeFrame.leftEye.pupilX)}px
                </label>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={1}
                  value={activeFrame.leftEye.pupilX}
                  onChange={(e) => updateEyeAttr('pupilX', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Pupil Saccade Y: {Math.round(activeFrame.leftEye.pupilY)}px
                </label>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={1}
                  value={activeFrame.leftEye.pupilY}
                  onChange={(e) => updateEyeAttr('pupilY', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>
            </div>

            {/* Mouth Controls */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Smile className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-semibold text-slate-200">Mouth Parameters</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Mouth Expression</label>
                  <select
                    value={activeFrame.mouth.type}
                    onChange={(e) => updateMouthAttr('type', e.target.value)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="smile">Smile Arch</option>
                    <option value="open_smile">Open Joyful Smile</option>
                    <option value="frown">Frown Arch</option>
                    <option value="o_mouth">Open "O" Surprise</option>
                    <option value="cat_3">Kawaii Cat :3</option>
                    <option value="zigzag">Angry Zigzag</option>
                    <option value="line">Neutral Line</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    Curve Depth: {Math.round(activeFrame.mouth.curve * 100)}%
                  </label>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.05}
                    value={activeFrame.mouth.curve}
                    onChange={(e) => updateMouthAttr('curve', parseFloat(e.target.value))}
                    className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                  />
                </div>
              </div>
            </div>

            {/* Accessories & Overlays */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-mono text-slate-400 block">Accessories & Emotional Overlays</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => toggleAccessory('blush')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition border ${
                    activeFrame.accessories.blush ? 'bg-pink-500/20 text-pink-300 border-pink-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  Cheek Blush
                </button>
                <button
                  onClick={() => toggleAccessory('tearDrop')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition border ${
                    activeFrame.accessories.tearDrop ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  Tear Drop
                </button>
                <button
                  onClick={() => toggleAccessory('sweatDrop')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition border ${
                    activeFrame.accessories.sweatDrop ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  Sweat Drop
                </button>
                <button
                  onClick={() => toggleAccessory('questionMark')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition border ${
                    activeFrame.accessories.questionMark ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  Query (?)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
