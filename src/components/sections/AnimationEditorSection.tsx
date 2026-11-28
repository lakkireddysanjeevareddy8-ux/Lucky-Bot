import React, { useState, useRef, useEffect } from 'react';
import { 
  Film, 
  Play, 
  Pause, 
  RotateCcw, 
  Eye, 
  Smile, 
  Sparkles, 
  Music, 
  Activity, 
  Layers, 
  Box, 
  Sliders, 
  ZoomIn, 
  ZoomOut, 
  Repeat 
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
    pause,
    isLooping,
    toggleLoop 
  } = useStudioStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [onionSkin, setOnionSkin] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<string>('eyes');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);

  const duration = currentAnimation.duration || 3.0;
  const frameIndex = Math.min(
    Math.max(0, Math.floor((currentTime / duration) * currentAnimation.facialKeyframes.length)),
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
    const activeWithScene = {
      ...activeFrame,
      objects: currentAnimation.objects?.filter(o => currentTime >= o.time && currentTime <= o.time + o.duration),
      vfx: currentAnimation.vfx?.filter(v => currentTime >= v.time && currentTime <= v.time + v.duration)
    };
    renderLuckyFace(ctx, activeWithScene, 320, 240, currentAnimation.visualStyle);
  }, [activeFrame, currentAnimation.visualStyle, currentTime, currentAnimation.objects, currentAnimation.vfx]);

  const updateEyeAttr = (key: keyof EyeParams, val: any) => {
    const newFrames = [...currentAnimation.facialKeyframes];
    if (!newFrames[frameIndex]) return;
    const frame = { ...newFrames[frameIndex] };
    frame.leftEye = { ...frame.leftEye, [key]: val };
    frame.rightEye = { ...frame.rightEye, [key]: val };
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

  const TRACKS = [
    { id: 'left_eye', label: 'Left Eye & Brow', icon: Eye, color: 'text-cyan-400' },
    { id: 'right_eye', label: 'Right Eye & Brow', icon: Eye, color: 'text-cyan-400' },
    { id: 'mouth', label: 'Mouth & Cheeks', icon: Smile, color: 'text-purple-400' },
    { id: 'objects', label: 'Object Interactions', icon: Box, color: 'text-amber-400' },
    { id: 'vfx', label: 'Particles & VFX', icon: Sparkles, color: 'text-pink-400' },
    { id: 'audio', label: 'Audio Vocalizations', icon: Music, color: 'text-blue-400' },
    { id: 'head_servo', label: 'Head Yaw Servo', icon: Activity, color: 'text-emerald-400' },
    { id: 'left_arm', label: 'Left Arm Servo', icon: Activity, color: 'text-emerald-400' },
    { id: 'right_arm', label: 'Right Arm Servo', icon: Activity, color: 'text-emerald-400' }
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Film className="w-6 h-6 text-cyan-400" />
            Multitrack Animation Timeline Editor
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Frame-accurate multitrack editor with independent lanes for Eyes, Eyebrows, Mouth, Objects, VFX, Audio, and 3-Axis Servos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.25))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(Math.min(3.0, zoomLevel + 0.25))}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={toggleLoop}
            className={`p-1.5 rounded-lg border transition ${isLooping ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
            title="Toggle Loop"
          >
            <Repeat className="w-4 h-4" />
          </button>
          <button
            onClick={() => setOnionSkin(!onionSkin)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition border ${onionSkin ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
          >
            Onion Skinning: {onionSkin ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 320x240 Canvas Mirror */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Pixel Canvas (320×240) • Frame #{frameIndex + 1}
              </span>
              <span className="text-xs font-mono text-cyan-400">
                {currentTime.toFixed(2)}s / {duration.toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center justify-center p-3 rounded-xl bg-black border border-robot-border">
              <canvas
                ref={canvasRef}
                width={320}
                height={240}
                className="w-full max-w-[340px] h-auto rounded-lg shadow-2xl border border-slate-800"
              />
            </div>

            {/* Transport Controls */}
            <div className="flex items-center gap-3 pt-2">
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
                max={duration}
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

        {/* Right: Selected Frame Parameter Sliders */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Active Frame Inspector & Parameter Tuning
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Eye Shape</label>
                <select
                  value={activeFrame.leftEye.shape}
                  onChange={(e) => updateEyeAttr('shape', e.target.value)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="normal">Normal Capsule</option>
                  <option value="heart">Heart Shape</option>
                  <option value="crescent">Happy Crescent</option>
                  <option value="spiral">Hypnotic Spiral</option>
                  <option value="wide">Surprise Wide</option>
                  <option value="angry_slant">Angry Slant</option>
                  <option value="teardrop">Crying Teardrop</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Mouth Expression</label>
                <select
                  value={activeFrame.mouth.type}
                  onChange={(e) => updateMouthAttr('type', e.target.value)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="smile">Smile Arch</option>
                  <option value="open_smile">Open Smile</option>
                  <option value="laugh">Laughter Smile</option>
                  <option value="cat_3">Kawaii Cat :3</option>
                  <option value="eat_chew">Munch & Chew</option>
                  <option value="drink_gulp">Drink Gulp</option>
                  <option value="cry">Crying Downturned</option>
                  <option value="frown">Frown</option>
                  <option value="zigzag">Angry Zigzag</option>
                  <option value="o_mouth">Open "O"</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Eyelid Closure: {Math.round(activeFrame.leftEye.eyelidTop * 100)}%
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
                  Pupil X: {Math.round(activeFrame.leftEye.pupilX)}px
                </label>
                <input
                  type="range"
                  min={-16}
                  max={16}
                  step={1}
                  value={activeFrame.leftEye.pupilX}
                  onChange={(e) => updateEyeAttr('pupilX', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Pupil Y: {Math.round(activeFrame.leftEye.pupilY)}px
                </label>
                <input
                  type="range"
                  min={-14}
                  max={14}
                  step={1}
                  value={activeFrame.leftEye.pupilY}
                  onChange={(e) => updateEyeAttr('pupilY', parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Squash & Stretch: {((activeFrame.leftEye.squashY || 1.0) * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min={0.7}
                  max={1.3}
                  step={0.02}
                  value={activeFrame.leftEye.squashY || 1.0}
                  onChange={(e) => updateEyeAttr('squashY', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Multitrack Timeline Editor */}
      <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3 select-none">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-semibold text-slate-200">Multitrack Timeline Lanes</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Authoritative Master Clock: {currentTime.toFixed(2)}s / {duration.toFixed(1)}s
          </span>
        </div>

        {/* Timeline Tracks Grid */}
        <div className="space-y-1.5 overflow-x-auto">
          {TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div key={track.id} className="flex items-center h-8 bg-[#090d18] rounded-lg border border-slate-800/80 overflow-hidden text-xs font-mono">
                {/* Lane Header */}
                <div className="w-44 px-3 flex items-center gap-2 bg-[#0c101d] border-r border-slate-800 shrink-0">
                  <Icon className={`w-3.5 h-3.5 ${track.color}`} />
                  <span className="truncate text-slate-300 text-[11px]">{track.label}</span>
                </div>

                {/* Track Lane Body */}
                <div 
                  className="flex-1 h-full relative cursor-pointer hover:bg-slate-900/40 transition"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const newTime = (clickX / rect.width) * duration;
                    seek(newTime);
                  }}
                >
                  {/* Scrubber Needle Cursor */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-20 pointer-events-none"
                    style={{ left: `${(currentTime / duration) * 100}%` }}
                  />

                  {/* Render Object/VFX/Beat blocks */}
                  {track.id === 'objects' && currentAnimation.objects?.map(obj => (
                    <div
                      key={obj.id}
                      style={{
                        left: `${(obj.time / duration) * 100}%`,
                        width: `${Math.max(4, (obj.duration / duration) * 100)}%`
                      }}
                      className="absolute top-1 bottom-1 rounded bg-amber-500/30 border border-amber-500/60 px-1 text-[9px] text-amber-200 truncate flex items-center"
                    >
                      {obj.name}
                    </div>
                  ))}

                  {track.id === 'vfx' && currentAnimation.vfx?.map(v => (
                    <div
                      key={v.id}
                      style={{
                        left: `${(v.time / duration) * 100}%`,
                        width: `${Math.max(4, (v.duration / duration) * 100)}%`
                      }}
                      className="absolute top-1 bottom-1 rounded bg-pink-500/30 border border-pink-500/60 px-1 text-[9px] text-pink-200 truncate flex items-center"
                    >
                      {v.type}
                    </div>
                  ))}

                  {track.id === 'audio' && currentAnimation.audioNotes?.map((note, nIdx) => (
                    <div
                      key={nIdx}
                      style={{
                        left: `${(note.time / duration) * 100}%`,
                        width: `${Math.max(2, (note.duration / duration) * 100)}%`
                      }}
                      className="absolute top-1 bottom-1 rounded bg-blue-500/40 border border-blue-400/70"
                    />
                  ))}

                  {/* Default keyframe markers across the duration */}
                  <div className="absolute inset-0 flex justify-between px-2 pointer-events-none opacity-15">
                    {[0, 0.25, 0.5, 0.75, 1.0].map(p => (
                      <div key={p} className="h-full border-r border-slate-600" />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
