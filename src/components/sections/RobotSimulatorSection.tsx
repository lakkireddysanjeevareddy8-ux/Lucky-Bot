import React, { useState } from 'react';
import { Bot, Play, Pause, RotateCcw, Volume2, Sparkles, Activity, Eye, Hand, Radio } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { Robot3DCanvas } from '../simulator/Robot3DCanvas';
import { proceduralAudio } from '../../engine/audio/synth';

export const RobotSimulatorSection: React.FC = () => {
  const { currentAnimation, currentTime, seek, isPlaying, play, pause } = useStudioStore();

  const [sensorFeedback, setSensorFeedback] = useState<string | null>(null);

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

  const triggerSensor = (name: string, noteFreq: number) => {
    setSensorFeedback(`Triggered: ${name}`);
    proceduralAudio.playTrack([
      { time: 0, duration: 0.12, frequency: noteFreq, endFrequency: noteFreq * 1.4, type: 'sine', volume: 0.5 }
    ]);
    setTimeout(() => setSensorFeedback(null), 1800);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-cyan-400" />
            Virtual Robot Physics Simulator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Test full-body companion robot choreography, interactive sensor stimuli, and live screen rendering before flashing to physical hardware.
          </p>
        </div>

        {sensorFeedback && (
          <div className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono animate-bounce">
            {sensorFeedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main 3D Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="w-full h-96 rounded-xl bg-[#080c16] border border-robot-border overflow-hidden relative">
              <Robot3DCanvas
                currentFrame={currentFacialFrame}
                headYaw={currentServoFrame?.headYaw}
                leftArm={currentServoFrame?.leftArm}
                rightArm={currentServoFrame?.rightArm}
                visualStyle={currentAnimation.visualStyle}
                onTouchHead={() => triggerSensor('Head Capacitive Touch', 1350)}
                onTouchLeftArm={() => triggerSensor('Left Arm Touch', 980)}
                onTouchRightArm={() => triggerSensor('Right Arm Touch', 1120)}
              />
            </div>

            {/* Transport & Timeline Scrubber */}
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

        {/* Right: Virtual Sensor Simulator Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800 flex items-center gap-2">
              <Hand className="w-4 h-4 text-cyan-400" />
              Simulate Physical Sensor Stimuli
            </h3>

            <div className="space-y-2">
              <button
                onClick={() => triggerSensor('Head Capacitive Touch (Pin 1)', 1350)}
                className="w-full p-3 rounded-xl bg-[#0c101d] hover:bg-cyan-950/50 hover:text-cyan-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between"
              >
                <span>Pet Head (Touch Pad)</span>
                <span className="text-[10px] text-cyan-400">GPIO 1</span>
              </button>

              <button
                onClick={() => triggerSensor('Left Arm Touch (Pin 2)', 980)}
                className="w-full p-3 rounded-xl bg-[#0c101d] hover:bg-purple-950/50 hover:text-purple-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between"
              >
                <span>Hold Left Hand</span>
                <span className="text-[10px] text-purple-400">GPIO 2</span>
              </button>

              <button
                onClick={() => triggerSensor('Right Arm Touch (Pin 3)', 1120)}
                className="w-full p-3 rounded-xl bg-[#0c101d] hover:bg-emerald-950/50 hover:text-emerald-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between"
              >
                <span>Hold Right Hand</span>
                <span className="text-[10px] text-emerald-400">GPIO 3</span>
              </button>

              <button
                onClick={() => triggerSensor('INMP441 Clap / Loud Voice (>70dB)', 750)}
                className="w-full p-3 rounded-xl bg-[#0c101d] hover:bg-amber-950/50 hover:text-amber-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between"
              >
                <span>Loud Sound / Voice Clap</span>
                <span className="text-[10px] text-amber-400">INMP441</span>
              </button>
            </div>

            {/* Current Joint Angles Telemetry */}
            <div className="pt-3 border-t border-slate-800 space-y-2 text-xs font-mono">
              <span className="text-[11px] text-slate-400 block">Live Kinematics Angles:</span>
              <div className="flex justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-cyan-400">Head Yaw:</span>
                <span>{currentServoFrame?.headYaw || 90}°</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-purple-400">Left Arm:</span>
                <span>{currentServoFrame?.leftArm || 30}°</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-emerald-400">Right Arm:</span>
                <span>{currentServoFrame?.rightArm || 150}°</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
