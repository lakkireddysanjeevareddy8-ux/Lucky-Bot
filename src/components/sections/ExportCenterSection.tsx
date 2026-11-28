import React, { useState } from 'react';
import { Download, FileCode, Archive, Music, Code, CheckCircle2, Sparkles, Copy } from 'lucide-react';
import JSZip from 'jszip';
import { useStudioStore } from '../../store/useStudioStore';
import { generateArduinoSketch } from '../../engine/hardware/firmwareGenerator';
import { proceduralAudio } from '../../engine/audio/synth';

export const ExportCenterSection: React.FC = () => {
  const { currentAnimation, hardwareConfig } = useStudioStore();
  const [copiedCode, setCopiedCode] = useState(false);

  const arduinoCode = generateArduinoSketch(hardwareConfig, currentAnimation);

  // Download Single Arduino .ino
  const handleDownloadIno = () => {
    const blob = new Blob([arduinoCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LuckyBot_ESP32_${currentAnimation.name.replace(/\s+/g, '_')}.ino`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download WAV Audio file
  const handleDownloadWav = () => {
    const bytes = proceduralAudio.exportWav(currentAnimation.audioNotes, currentAnimation.duration);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentAnimation.name.toLowerCase().replace(/\s+/g, '_')}_16khz.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download Full ZIP Bundle
  const handleDownloadFullZip = async () => {
    const zip = new JSZip();

    // 1. Arduino Sketch
    zip.file("LuckyBot_Firmware.ino", arduinoCode);

    // 2. Project JSON
    zip.file("animation_project.json", JSON.stringify(currentAnimation, null, 2));

    // 3. Audio WAV
    const wavBytes = proceduralAudio.exportWav(currentAnimation.audioNotes, currentAnimation.duration);
    zip.file("audio_16khz.wav", wavBytes);

    // 4. PlatformIO config
    const pioIni = `[env:esp32-s3-devkitc-1]
platform = espressif32
board = esp32-s3-devkitc-1
framework = arduino
monitor_speed = 115200
lib_deps =
    bodmer/TFT_eSPI@^2.5.43
    madhephaestus/ESP32Servo@^3.0.5
build_flags =
    -DBOARD_HAS_PSRAM
    -mfix-esp32-psram-cache-issue
    -DUSER_SETUP_LOADED=1
    -DST7789_DRIVER=1
    -DTFT_WIDTH=320
    -DTFT_HEIGHT=240
    -DTFT_MOSI=11
    -DTFT_SCLK=12
    -DTFT_CS=10
    -DTFT_DC=9
    -DTFT_RST=14
    -DTFT_BL=13
`;
    zip.file("platformio.ini", pioIni);

    // 5. C Header Animation Array (.h)
    const servoPointsStr = currentAnimation.servoKeyframes.map(f => 
      `  { ${f.time.toFixed(3)}f, ${f.headYaw}, ${f.leftArm}, ${f.rightArm} }`
    ).join(',\n');

    const headerContent = `#ifndef LUCKY_ANIMATION_H
#define LUCKY_ANIMATION_H

#include <Arduino.h>

struct ServoKeyframe {
  float timeSec;
  uint8_t headYaw;
  uint8_t leftArm;
  uint8_t rightArm;
};

// Animation: "${currentAnimation.name}" (${currentAnimation.duration}s, ${currentAnimation.emotion})
const uint16_t ANIMATION_KEYFRAME_COUNT = ${currentAnimation.servoKeyframes.length};
const ServoKeyframe ANIMATION_FRAMES[] PROGMEM = {
${servoPointsStr}
};

#endif
`;
    zip.file("animation_data.h", headerContent);

    // Generate ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LuckyBot_ESP32_Bundle_${currentAnimation.name.replace(/\s+/g, '_')}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(arduinoCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Download className="w-6 h-6 text-cyan-400" />
            ESP32 Export & Firmware Production Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Export ready-to-flash Arduino IDE / PlatformIO firmware, 16kHz audio WAV, C header keyframes, or full production ZIP bundles.
          </p>
        </div>

        <button
          onClick={handleDownloadFullZip}
          className="px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-black shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition"
        >
          <Archive className="w-4 h-4 text-black" />
          <span>Download All-In-One ESP32 ZIP</span>
        </button>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <FileCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Arduino Sketch (.ino)</h4>
            <p className="text-[11px] text-slate-400 mt-1">Complete plug-and-play sketch for Arduino IDE with TFT_eSPI & ESP32Servo.</p>
          </div>
          <button
            onClick={handleDownloadIno}
            className="w-full py-2 rounded-lg text-xs font-mono font-medium bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800 transition"
          >
            Download .ino
          </button>
        </div>

        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <Music className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">16kHz Audio (.wav)</h4>
            <p className="text-[11px] text-slate-400 mt-1">16-bit 16kHz mono uncompressed PCM audio for MAX98357A I2S streaming.</p>
          </div>
          <button
            onClick={handleDownloadWav}
            className="w-full py-2 rounded-lg text-xs font-mono font-medium bg-purple-950 text-purple-300 hover:bg-purple-900 border border-purple-800 transition"
          >
            Download .wav
          </button>
        </div>

        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Code className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">C Header Array (.h)</h4>
            <p className="text-[11px] text-slate-400 mt-1">PROGMEM flash table of all keyframe servo angles for zero-RAM playback.</p>
          </div>
          <button
            onClick={handleCopyCode}
            className="w-full py-2 rounded-lg text-xs font-mono font-medium bg-emerald-950 text-emerald-300 hover:bg-emerald-900 border border-emerald-800 transition"
          >
            {copiedCode ? 'Copied!' : 'Copy Header Code'}
          </button>
        </div>

        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Archive className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Project JSON (.json)</h4>
            <p className="text-[11px] text-slate-400 mt-1">Full animation project metadata, storyboard, face vectors, and audio notes.</p>
          </div>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(currentAnimation, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `luckybot_project_${currentAnimation.id}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="w-full py-2 rounded-lg text-xs font-mono font-medium bg-amber-950 text-amber-300 hover:bg-amber-900 border border-amber-800 transition"
          >
            Download .json
          </button>
        </div>
      </div>

      {/* Live Firmware Source Code Viewer */}
      <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            Generated ESP32-S3 C++ Arduino Firmware
          </h3>
          <button
            onClick={handleCopyCode}
            className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedCode ? 'Copied to Clipboard!' : 'Copy Code'}
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-black border border-slate-800 text-[11px] font-mono text-slate-300 max-h-80 overflow-y-auto leading-relaxed select-all">
          {arduinoCode}
        </pre>
      </div>
    </div>
  );
};
