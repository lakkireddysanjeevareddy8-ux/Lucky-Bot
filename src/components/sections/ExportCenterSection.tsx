import React, { useState } from 'react';
import { Download, FileCode, Archive, Music, Code, CheckCircle2, Copy, HardDrive, Layers, Sparkles } from 'lucide-react';
import JSZip from 'jszip';
import { useStudioStore } from '../../store/useStudioStore';
import { generateArduinoSketch } from '../../engine/hardware/firmwareGenerator';
import { proceduralAudio } from '../../engine/audio/synth';
import { generateSdCardPackage } from '../../engine/storage/sdCardPackager';

export const ExportCenterSection: React.FC = () => {
  const { currentAnimation, library, hardwareConfig } = useStudioStore();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedHeader, setCopiedHeader] = useState(false);
  const [isExportingSd, setIsExportingSd] = useState(false);
  const [sdExportInfo, setSdExportInfo] = useState<string | null>(null);

  const arduinoCode = generateArduinoSketch(hardwareConfig, currentAnimation);

  // Generate C Header File Content
  const servoPointsStr = currentAnimation.servoKeyframes.map(f => 
    `  { ${f.time.toFixed(3)}f, ${Math.round(f.headYaw)}, ${Math.round(f.leftArm)}, ${Math.round(f.rightArm)} }`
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

// Sequence: "${currentAnimation.name}" (${currentAnimation.duration.toFixed(1)}s, ${currentAnimation.emotion})
const uint16_t ANIMATION_KEYFRAME_COUNT = ${currentAnimation.servoKeyframes.length};
const float ANIMATION_DURATION = ${currentAnimation.duration.toFixed(2)}f;

const ServoKeyframe ANIMATION_FRAMES[ANIMATION_KEYFRAME_COUNT] PROGMEM = {
${servoPointsStr}
};

#endif // LUCKY_ANIMATION_H
`;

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
    const bytes = proceduralAudio.exportWav(currentAnimation.audioNotes, currentAnimation.duration, currentAnimation.audioClips);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentAnimation.name.toLowerCase().replace(/\s+/g, '_')}_16khz.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download C Header File
  const handleDownloadHeader = () => {
    const blob = new Blob([headerContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animation_data.h`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // MicroSD FAT32 Package Export
  const handleExportMicroSdPackage = async (exportFullLibrary: boolean = false) => {
    setIsExportingSd(true);
    setSdExportInfo('Generating 16GB MicroSD FAT32 directory structure with manifest...');
    try {
      const animsToPackage = exportFullLibrary && library.length > 0 
        ? library 
        : [currentAnimation];

      const { zipBlob, manifest } = await generateSdCardPackage(animsToPackage);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LuckyBot_16GB_microSD_Package_${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      setSdExportInfo(
        `✓ MicroSD Package Created! (${manifest.storage.totalRequiredMB} MB) Contains ${manifest.animations.length} animations, ${manifest.sounds.length} sound assets, manifest.json, licenses.json.`
      );
    } catch (e) {
      setSdExportInfo(`Error generating MicroSD package: ${(e as Error).message}`);
    } finally {
      setIsExportingSd(false);
    }
  };

  // Download Full ZIP Bundle
  const handleDownloadFullZip = async () => {
    const zip = new JSZip();

    zip.file("LuckyBot_Firmware.ino", arduinoCode);
    zip.file("animation_data.h", headerContent);
    zip.file("animation_project.json", JSON.stringify(currentAnimation, null, 2));

    const wavBytes = proceduralAudio.exportWav(currentAnimation.audioNotes, currentAnimation.duration, currentAnimation.audioClips);
    zip.file("audio_16khz.wav", wavBytes);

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
    -DTFT_MOSI=${hardwareConfig.displayPins.mosi}
    -DTFT_SCLK=${hardwareConfig.displayPins.sclk}
    -DTFT_CS=${hardwareConfig.displayPins.cs}
    -DTFT_DC=${hardwareConfig.displayPins.dc}
    -DTFT_RST=${hardwareConfig.displayPins.rst}
    -DTFT_BL=${hardwareConfig.displayPins.bl}
`;
    zip.file("platformio.ini", pioIni);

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

  const handleCopyHeader = () => {
    navigator.clipboard.writeText(headerContent);
    setCopiedHeader(true);
    setTimeout(() => setCopiedHeader(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Download className="w-6 h-6 text-cyan-400" />
            ESP32 Export & microSD Production Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Export ready-to-flash Arduino IDE / PlatformIO firmware, 16GB microSD FAT32 asset packages, 16kHz audio WAV, or full production ZIP bundles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportMicroSdPackage(false)}
            disabled={isExportingSd}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-black shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition disabled:opacity-50"
          >
            <HardDrive className="w-4 h-4 text-black" />
            <span>{isExportingSd ? 'Packaging SD Card...' : 'Export 16GB MicroSD Package'}</span>
          </button>

          <button
            onClick={handleDownloadFullZip}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-2 transition"
          >
            <Archive className="w-4 h-4" />
            <span>Download ESP32 Code ZIP</span>
          </button>
        </div>
      </div>

      {sdExportInfo && (
        <div className="p-3 bg-cyan-950/40 border border-cyan-800/60 rounded-xl text-xs text-cyan-300 font-mono flex items-center justify-between">
          <span>{sdExportInfo}</span>
          <button onClick={() => setSdExportInfo(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Featured MicroSD Card Architecture Card */}
      <div className="bg-robot-card rounded-2xl p-5 border border-cyan-600/60 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                16GB External MicroSD FAT32 Content Package
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  FAT32 Ready
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Packages structured directories (/animations, /sounds/voices, /sounds/emotions, /motions, /stories, manifest.json, licenses.json) for drag-and-drop onto physical 16GB SD cards.
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleExportMicroSdPackage(true)}
              disabled={isExportingSd}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 transition disabled:opacity-50"
            >
              Export Complete Library ({library.length} Animations)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono pt-2 border-t border-slate-800/80">
          <div className="p-2.5 rounded-lg bg-[#090d18] border border-slate-800">
            <span className="text-slate-500 block text-[10px]">Target Format</span>
            <span className="text-cyan-400 font-bold">FAT32 (16 GB)</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#090d18] border border-slate-800">
            <span className="text-slate-500 block text-[10px]">Audio Streaming</span>
            <span className="text-emerald-400 font-bold">16kHz 16-bit Mono PCM</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#090d18] border border-slate-800">
            <span className="text-slate-500 block text-[10px]">Deduplication</span>
            <span className="text-purple-400 font-bold">Shared Asset Reuse</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#090d18] border border-slate-800">
            <span className="text-slate-500 block text-[10px]">Firmware Fallback</span>
            <span className="text-amber-400 font-bold">Flash Fail-Safe</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
            <FileCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Arduino Sketch (.ino)</h4>
            <p className="text-[11px] text-slate-400 mt-1">Complete executable sketch with DMA display, servos, and microSD audio streaming.</p>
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
            <p className="text-[11px] text-slate-400 mt-1">16-bit 16kHz mono uncompressed PCM audio mixed from real emotional audio clips.</p>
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
            <p className="text-[11px] text-slate-400 mt-1">PROGMEM flash table of all keyframe servo angles for zero-RAM fallback playback.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCopyHeader}
              className="flex-1 py-2 rounded-lg text-xs font-mono font-medium bg-emerald-950 text-emerald-300 hover:bg-emerald-900 border border-emerald-800 transition flex items-center justify-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedHeader ? 'Copied!' : 'Copy Header'}</span>
            </button>
            <button
              onClick={handleDownloadHeader}
              className="px-2.5 py-2 rounded-lg text-xs font-mono font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition"
              title="Download .h file"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-robot-card border border-robot-border hover:border-cyan-500/40 transition space-y-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <Archive className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-200">Project JSON (.json)</h4>
            <p className="text-[11px] text-slate-400 mt-1">Full animation project metadata, storyboard, face vectors, and audio clip tracks.</p>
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
            Generated ESP32-S3 C++ Arduino Firmware (MicroSD Streaming & Fallback Engine)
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
