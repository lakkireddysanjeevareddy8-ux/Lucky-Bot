import React, { useState, useEffect, useRef } from 'react';
import { 
  Music, 
  Play, 
  Plus, 
  Trash2, 
  Download, 
  Volume2, 
  Mic, 
  MicOff, 
  Upload, 
  Sparkles,
  Sliders,
  Scissors,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { proceduralAudio, DEFAULT_LUCKY_VOICE_EFFECTS } from '../../engine/audio/synth';
import { getBuiltinSoundAssets } from '../../engine/audio/soundBank';
import { saveSoundAssetToDB, getAllSoundAssetsFromDB } from '../../engine/storage/db';
import { AudioClip, SoundAsset, VoiceEffectParams } from '../../types';

export const SoundStudioSection: React.FC = () => {
  const { currentAnimation, updateAnimation } = useStudioStore();
  const [selectedClip, setSelectedClip] = useState<number | null>(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null);
  const [soundLibrary, setSoundLibrary] = useState<SoundAsset[]>([]);
  const [activeTab, setActiveTab] = useState<'clips' | 'library' | 'effects'>('clips');
  
  // Voice Processing State
  const [effects, setEffects] = useState<VoiceEffectParams>(DEFAULT_LUCKY_VOICE_EFFECTS);
  const [previewMode, setPreviewMode] = useState<'processed' | 'original'>('processed');
  const [ttsInput, setTtsInput] = useState('Yaaay!');
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const clips: AudioClip[] = currentAnimation.audioClips || [];

  // Load sound assets on mount (Built-in + IndexedDB persistent store)
  useEffect(() => {
    async function loadLibrary() {
      await proceduralAudio.initSoundBank();
      const builtin = getBuiltinSoundAssets();
      const custom = await getAllSoundAssetsFromDB();
      const combined = [...builtin];
      custom.forEach(c => {
        if (!combined.some(b => b.id === c.id)) {
          combined.push(c);
        }
      });
      setSoundLibrary(combined);
    }
    loadLibrary();
  }, []);

  const handlePlayAll = () => {
    if (clips.length > 0) {
      proceduralAudio.playClipsTrack(clips);
    } else {
      proceduralAudio.playTrack(currentAnimation.audioNotes);
    }
  };

  const handlePreviewAsset = (asset: SoundAsset, withEffects: boolean = previewMode === 'processed') => {
    proceduralAudio.playSoundAsset(asset, effects, withEffects);
  };

  const handleInsertClip = (asset: SoundAsset) => {
    const newClip: AudioClip = {
      id: `clip_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      assetId: asset.id,
      name: asset.name,
      time: currentAnimation.duration * 0.25,
      duration: asset.duration,
      trimStart: 0,
      trimEnd: asset.duration,
      volume: 1.0,
      category: asset.category,
      audioBase64: asset.audioBase64,
      transcript: asset.transcript
    };
    const updated = [...clips, newClip];
    updateAnimation({ audioClips: updated });
    setSelectedClip(updated.length - 1);
  };

  const updateClip = (index: number, partial: Partial<AudioClip>) => {
    const updated = [...clips];
    updated[index] = { ...updated[index], ...partial };
    updateAnimation({ audioClips: updated });
  };

  const deleteClip = (index: number) => {
    const updated = clips.filter((_, i) => i !== index);
    updateAnimation({ audioClips: updated });
    setSelectedClip(null);
  };

  const handleExportWav = () => {
    const bytes = proceduralAudio.exportWav(currentAnimation.audioNotes, currentAnimation.duration, clips);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentAnimation.name.toLowerCase().replace(/\s+/g, '_')}_16khz.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Microphone recording
  const handleToggleRecord = async () => {
    if (!isRecording) {
      const ok = await proceduralAudio.startRecording();
      if (ok) {
        setIsRecording(true);
        setRecordingStatus('Recording audio from microphone...');
      } else {
        setRecordingStatus('Microphone access unavailable or denied.');
      }
    } else {
      setIsRecording(false);
      setRecordingStatus('Processing recorded voice...');
      const blob = await proceduralAudio.stopRecording();
      if (blob) {
        const arrayBuf = await blob.arrayBuffer();
        const audioBuf = await proceduralAudio.decodeAudioData(arrayBuf);
        const assetId = `rec_${Date.now()}`;
        const newAsset: SoundAsset = {
          id: assetId,
          name: `User Recording (${audioBuf.duration.toFixed(1)}s)`,
          category: 'vocalization',
          emotion: 'happy',
          duration: audioBuf.duration,
          sampleRate: audioBuf.sampleRate,
          source: 'recorded',
          license: 'User-Recorded-Asset',
          tags: ['microphone', 'custom']
        };
        await saveSoundAssetToDB(newAsset);
        setSoundLibrary(prev => [...prev, newAsset]);
        handleInsertClip(newAsset);
        setRecordingStatus(`Added recorded audio asset (${audioBuf.duration.toFixed(2)}s)`);
      }
    }
  };

  // Import WAV
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setRecordingStatus(`Importing ${file.name}...`);
      const arrayBuf = await file.arrayBuffer();
      const audioBuf = await proceduralAudio.decodeAudioData(arrayBuf);
      const assetId = `imported_${Date.now()}`;
      const newAsset: SoundAsset = {
        id: assetId,
        name: file.name.replace(/\.[^/.]+$/, ''),
        category: 'sfx',
        emotion: 'neutral',
        duration: audioBuf.duration,
        sampleRate: audioBuf.sampleRate,
        source: 'imported',
        license: 'User-Imported-WAV',
        tags: ['imported', 'wav']
      };
      await saveSoundAssetToDB(newAsset);
      setSoundLibrary(prev => [...prev, newAsset]);
      handleInsertClip(newAsset);
      setRecordingStatus(`Imported ${file.name} successfully!`);
    } catch (err) {
      setRecordingStatus(`Failed to decode audio file.`);
    }
  };

  // Kokoro / Local Speech Synthesis
  const handleSynthesizeWord = async () => {
    if (!ttsInput.trim()) return;
    setIsSynthesizing(true);
    setRecordingStatus(`Synthesizing speech for "${ttsInput}"...`);
    try {
      // Attempt local Python TTS server first (Kokoro/Piper/Acoustic backend)
      const res = await fetch('http://127.0.0.1:5055/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsInput })
      });
      if (res.ok) {
        const arrayBuf = await res.arrayBuffer();
        const audioBuf = await proceduralAudio.decodeAudioData(arrayBuf);
        const newAsset: SoundAsset = {
          id: `tts_${Date.now()}`,
          name: `"${ttsInput}" (Kokoro/Local)`,
          category: 'speech',
          emotion: 'happy',
          duration: audioBuf.duration,
          sampleRate: 16000,
          source: 'kokoro_tts',
          license: 'Local-Acoustic-CC0',
          transcript: ttsInput,
          tags: ['spoken', 'word']
        };
        await saveSoundAssetToDB(newAsset);
        setSoundLibrary(prev => [...prev, newAsset]);
        handleInsertClip(newAsset);
        setRecordingStatus(`Generated recognizable speech for "${ttsInput}"!`);
      } else {
        throw new Error('Local TTS server responded with error');
      }
    } catch (e) {
      // High-quality acoustic fallback
      const matchingAsset = soundLibrary.find(a => a.transcript?.toLowerCase() === ttsInput.toLowerCase());
      if (matchingAsset) {
        handleInsertClip(matchingAsset);
        setRecordingStatus(`Inserted authentic phonetic speech asset for "${ttsInput}"`);
      } else {
        setRecordingStatus(`Local TTS backend offline. Use pre-rendered word library or start backend/tts_server.py.`);
      }
    } finally {
      setIsSynthesizing(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Music className="w-6 h-6 text-cyan-400" />
            Companion Robot Sound Studio Pro
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real emotional audio clips, recognizable spoken speech, Lucky Bot cute robotic voice DSP, and 16kHz 16-bit mono I2S export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Record Voice Button */}
          <button
            onClick={handleToggleRecord}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              isRecording 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-800/60'
            }`}
          >
            {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecording ? 'Stop Recording' : 'Record Voice'}</span>
          </button>

          {/* Import WAV */}
          <input
            type="file"
            accept="audio/*"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import WAV</span>
          </button>

          <button
            onClick={handlePlayAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Play Sequence</span>
          </button>

          <button
            onClick={handleExportWav}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export 16kHz WAV</span>
          </button>
        </div>
      </div>

      {recordingStatus && (
        <div className="p-2.5 bg-cyan-950/40 border border-cyan-800/60 rounded-xl text-xs text-cyan-300 font-mono flex items-center justify-between">
          <span>{recordingStatus}</span>
          <button onClick={() => setRecordingStatus(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-robot-border/60 gap-4 text-xs font-medium">
        <button
          onClick={() => setActiveTab('clips')}
          className={`pb-2.5 flex items-center gap-1.5 border-b-2 transition ${
            activeTab === 'clips' ? 'border-cyan-400 text-cyan-300 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Multitrack Audio Clips ({clips.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('library')}
          className={`pb-2.5 flex items-center gap-1.5 border-b-2 transition ${
            activeTab === 'library' ? 'border-cyan-400 text-cyan-300 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Persistent Audio Sound Bank ({soundLibrary.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('effects')}
          className={`pb-2.5 flex items-center gap-1.5 border-b-2 transition ${
            activeTab === 'effects' ? 'border-cyan-400 text-cyan-300 font-bold' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Lucky Voice DSP Processing</span>
        </button>
      </div>

      {/* TAB 1: REAL MULTITRACK CLIPS TIMELINE */}
      {activeTab === 'clips' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  Real Audio Clips Track (Non-Destructive Trimming & Playback)
                </span>
                <span className="text-[10px] font-mono text-cyan-400">Total Duration: {currentAnimation.duration.toFixed(1)}s</span>
              </div>

              {/* Clip Track Visual Canvas */}
              <div className="relative h-44 bg-[#090d18] rounded-xl border border-robot-border p-3 overflow-hidden select-none">
                {/* Time Grid */}
                <div className="absolute inset-0 flex justify-between pointer-events-none opacity-20 px-3">
                  {[0, 0.25, 0.5, 0.75, 1.0].map((t) => (
                    <div key={t} className="h-full border-r border-cyan-400">
                      <span className="text-[9px] font-mono text-cyan-400 pl-1">
                        {(t * currentAnimation.duration).toFixed(1)}s
                      </span>
                    </div>
                  ))}
                </div>

                {/* Audio Clip Blocks */}
                {clips.map((clip, index) => {
                  const leftPercent = (clip.time / currentAnimation.duration) * 100;
                  const widthPercent = Math.max(8, (clip.duration / currentAnimation.duration) * 100);
                  const isSelected = selectedClip === index;

                  return (
                    <div
                      key={clip.id}
                      onClick={() => {
                        setSelectedClip(index);
                        proceduralAudio.playSoundAsset(clip, effects, previewMode === 'processed');
                      }}
                      style={{ left: `${leftPercent}%`, width: `${widthPercent}%`, top: `${15 + (index % 4) * 32}px` }}
                      className={`absolute h-7 rounded-lg px-2.5 flex items-center justify-between text-[11px] font-medium cursor-pointer transition shadow-md ${
                        isSelected
                          ? 'bg-cyan-400 text-black font-bold ring-2 ring-cyan-300'
                          : 'bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60'
                      }`}
                    >
                      <span className="truncate">{clip.transcript ? `"${clip.transcript}"` : clip.name}</span>
                      <span className="text-[9px] opacity-75 font-mono">{clip.duration.toFixed(1)}s</span>
                    </div>
                  );
                })}

                {clips.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs">
                    <p>No audio clips in sequence timeline.</p>
                    <p className="text-[11px] text-slate-600 mt-1">Select an audio asset from the Sound Bank tab to insert into the animation.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Selected Clip Inspector */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-semibold text-slate-200">
                  {selectedClip !== null && clips[selectedClip] ? `Clip Inspector: ${clips[selectedClip].name}` : 'Select a Clip'}
                </span>
                {selectedClip !== null && (
                  <button
                    onClick={() => deleteClip(selectedClip)}
                    className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 font-mono"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>

              {selectedClip !== null && clips[selectedClip] ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">
                      Start Time: {clips[selectedClip].time.toFixed(2)}s
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={currentAnimation.duration - 0.2}
                      step={0.05}
                      value={clips[selectedClip].time}
                      onChange={(e) => updateClip(selectedClip, { time: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">
                      Playback Volume: {Math.round((clips[selectedClip].volume || 1.0) * 100)}%
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={1.5}
                      step={0.05}
                      value={clips[selectedClip].volume || 1.0}
                      onChange={(e) => updateClip(selectedClip, { volume: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                    />
                  </div>

                  <button
                    onClick={() => proceduralAudio.playSoundAsset(clips[selectedClip], effects, previewMode === 'processed')}
                    className="w-full py-2.5 rounded-xl font-bold bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800 transition flex items-center justify-center gap-1.5 mt-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    Audition Clip
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Click any audio clip on the timeline or insert one from the Sound Bank.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOUND BANK ASSET LIBRARY (Real Audio & Speech) */}
      {activeTab === 'library' && (
        <div className="space-y-5">
          {/* Kokoro / Local Speech Generator Input */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Synthesize Understandable Spoken Words (Kokoro / Local TTS Engine):
            </span>
            <div className="flex gap-2">
              <input
                type="text"
                value={ttsInput}
                onChange={(e) => setTtsInput(e.target.value)}
                placeholder="Type a word (e.g. Yaaay!, Hiii!, Bye-bye!, Woohoo!, Yummy!)..."
                className="flex-1 bg-[#090d18] border border-robot-border rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                onClick={handleSynthesizeWord}
                disabled={isSynthesizing || !ttsInput.trim()}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition disabled:opacity-50 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isSynthesizing ? 'Synthesizing...' : 'Generate Real Speech'}</span>
              </button>
            </div>
          </div>

          {/* Sound Bank Grid */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-200">
                Emotional Audio Assets ({soundLibrary.length} sounds) — Separate Preview & Insert Actions
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-mono text-[11px]">Preview Mode:</span>
                <button
                  onClick={() => setPreviewMode(previewMode === 'processed' ? 'original' : 'processed')}
                  className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                    previewMode === 'processed' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {previewMode === 'processed' ? 'Lucky Robot DSP (Active)' : 'Raw Original'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {soundLibrary.map((asset) => (
                <div
                  key={asset.id}
                  className="p-3.5 rounded-xl bg-[#090d18] border border-robot-border/80 space-y-2 hover:border-cyan-600/60 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 truncate">{asset.name}</span>
                    <span className="text-[10px] font-mono text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-800/40">
                      {asset.duration.toFixed(2)}s
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Source: {asset.source}</span>
                    <span className="capitalize">{asset.emotion}</span>
                  </div>

                  <div className="flex gap-2 pt-1 border-t border-slate-800/60">
                    <button
                      onClick={() => handlePreviewAsset(asset)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center justify-center gap-1 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      onClick={() => handleInsertClip(asset)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-xs font-semibold flex items-center justify-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Insert Clip</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LUCKY VOICE DSP PROCESSING */}
      {activeTab === 'effects' && (
        <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4 max-w-xl">
          <span className="text-xs font-semibold text-slate-200 flex items-center gap-2 pb-2 border-b border-slate-800">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Lucky Bot Cartoon Robot Audio DSP Chain (Preserves Intelligibility)
          </span>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                <span>Pitch Shift: +{effects.pitchShiftCents} Cents (Childlike Companion Pitch)</span>
              </div>
              <input
                type="range"
                min={0}
                max={1000}
                step={50}
                value={effects.pitchShiftCents}
                onChange={(e) => setEffects({ ...effects, pitchShiftCents: parseInt(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                <span>Gentle Robot Modulation: {Math.round(effects.robotModulationDepth * 100)}% @ {effects.robotModulationRate}Hz</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={0.35}
                step={0.02}
                value={effects.robotModulationDepth}
                onChange={(e) => setEffects({ ...effects, robotModulationDepth: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                <span>Presence High-Shelf Boost: +{effects.highBoostGain.toFixed(1)} dB</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={effects.highBoostGain}
                onChange={(e) => setEffects({ ...effects, highBoostGain: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
