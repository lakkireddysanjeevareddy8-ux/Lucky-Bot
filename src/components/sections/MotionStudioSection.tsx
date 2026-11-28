import React, { useState } from 'react';
import { Activity, Play, Pause, RotateCcw, AlertTriangle, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { ServoFrame } from '../../types';

const MOTION_PRESETS = [
  { name: 'Happy Arm Flap', head: 90, left: 110, right: 70 },
  { name: 'Wave Hello (Right)', head: 80, left: 30, right: 155 },
  { name: 'Inquisitive Tilt', head: 115, left: 45, right: 135 },
  { name: 'Sleepy Relax', head: 95, left: 18, right: 162 },
  { name: 'Defensive Stance', head: 90, left: 130, right: 50 },
  { name: 'Neutral Standby', head: 90, left: 30, right: 150 }
];

export const MotionStudioSection: React.FC = () => {
  const { currentAnimation, updateAnimation, currentTime, seek, isPlaying, play, pause } = useStudioStore();

  const servoFrames = currentAnimation.servoKeyframes;

  // Active frame index
  const frameIndex = Math.min(
    Math.max(0, Math.floor((currentTime / currentAnimation.duration) * servoFrames.length)),
    Math.max(0, servoFrames.length - 1)
  );

  const activeFrame: ServoFrame = servoFrames[frameIndex] || {
    time: 0,
    headYaw: 90,
    leftArm: 30,
    rightArm: 150
  };

  const updateServoAngle = (joint: 'headYaw' | 'leftArm' | 'rightArm', angle: number) => {
    const updated = [...servoFrames];
    if (!updated[frameIndex]) return;
    updated[frameIndex] = { ...updated[frameIndex], [joint]: angle };
    updateAnimation({ servoKeyframes: updated });
  };

  const applyPreset = (preset: typeof MOTION_PRESETS[0]) => {
    updateServoAngle('headYaw', preset.head);
    updateServoAngle('leftArm', preset.left);
    updateServoAngle('rightArm', preset.right);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-cyan-400" />
            3-Axis Servo Motion Studio
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Choreograph Head Yaw (horizontal rotation), Left Arm, and Right Arm with organic physics easing and SG90 safety limits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>SG90 S-Curve Limiter Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 3-Axis Trajectory Curves */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Servo Angles Over Time ({currentAnimation.duration.toFixed(1)}s)
              </span>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Head Yaw
                </span>
                <span className="flex items-center gap-1 text-purple-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Left Arm
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Right Arm
                </span>
              </div>
            </div>

            {/* Trajectory Graph Plot */}
            <div className="relative h-56 bg-[#090d18] rounded-xl border border-robot-border p-3 overflow-hidden select-none">
              {/* Neutral horizontal guide (90 deg) */}
              <div className="absolute top-1/2 left-0 right-0 border-b border-dashed border-slate-700 pointer-events-none">
                <span className="text-[9px] font-mono text-slate-500 pl-2 -mt-4 block">90° Neutral</span>
              </div>

              {/* Scrubber needle */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-10 shadow-lg shadow-cyan-500/50"
                style={{ left: `${(currentTime / currentAnimation.duration) * 100}%` }}
              />

              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                {/* Head Yaw Path (Cyan) */}
                <path
                  d={servoFrames.reduce((acc, f, i) => {
                    const x = (f.time / currentAnimation.duration) * 100;
                    const y = 100 - (f.headYaw / 180) * 100;
                    return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                  }, '')}
                  fill="none"
                  stroke="#00f0ff"
                  strokeWidth="2"
                />

                {/* Left Arm Path (Purple) */}
                <path
                  d={servoFrames.reduce((acc, f, i) => {
                    const x = (f.time / currentAnimation.duration) * 100;
                    const y = 100 - (f.leftArm / 180) * 100;
                    return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                  }, '')}
                  fill="none"
                  stroke="#a855f7"
                  strokeWidth="2"
                />

                {/* Right Arm Path (Emerald) */}
                <path
                  d={servoFrames.reduce((acc, f, i) => {
                    const x = (f.time / currentAnimation.duration) * 100;
                    const y = 100 - (f.rightArm / 180) * 100;
                    return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                  }, '')}
                  fill="none"
                  stroke="#00ff88"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Playback Transport */}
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

        {/* Right: Real-time Servo Angle Controls & Presets */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200">
              Joint Angle Sliders (Frame #{frameIndex + 1})
            </h3>

            {/* Head Yaw */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 font-semibold">Head Yaw (Horizontal)</span>
                <span className="text-slate-200">{activeFrame.headYaw}°</span>
              </div>
              <input
                type="range"
                min={20}
                max={160}
                value={activeFrame.headYaw}
                onChange={(e) => updateServoAngle('headYaw', parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>20° (Full Left)</span>
                <span>90° (Center)</span>
                <span>160° (Full Right)</span>
              </div>
            </div>

            {/* Left Arm */}
            <div className="space-y-1 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-purple-400 font-semibold">Left Arm Pitch</span>
                <span className="text-slate-200">{activeFrame.leftArm}°</span>
              </div>
              <input
                type="range"
                min={15}
                max={165}
                value={activeFrame.leftArm}
                onChange={(e) => updateServoAngle('leftArm', parseInt(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer h-2 bg-slate-800 rounded"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>15° (Rest Down)</span>
                <span>90° (Horizontal)</span>
                <span>165° (Raised High)</span>
              </div>
            </div>

            {/* Right Arm */}
            <div className="space-y-1 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-semibold">Right Arm Pitch</span>
                <span className="text-slate-200">{activeFrame.rightArm}°</span>
              </div>
              <input
                type="range"
                min={15}
                max={165}
                value={activeFrame.rightArm}
                onChange={(e) => updateServoAngle('rightArm', parseInt(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>165° (Rest Down)</span>
                <span>90° (Horizontal)</span>
                <span>15° (Raised High)</span>
              </div>
            </div>

            {/* Quick Motion Presets */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-mono text-slate-400 block">
                Instant Motion Clip Presets:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {MOTION_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(p)}
                    className="p-2 text-left rounded-lg bg-[#0c101d] hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 font-mono transition"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
