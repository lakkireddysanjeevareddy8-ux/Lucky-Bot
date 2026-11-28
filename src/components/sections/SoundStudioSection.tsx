import React, { useState } from 'react';
import { Music, Play, Plus, Trash2, Download, Volume2, Sparkles } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { proceduralAudio } from '../../engine/audio/synth';
import { AudioNote } from '../../types';

export const SoundStudioSection: React.FC = () => {
  const { currentAnimation, updateAnimation } = useStudioStore();
  const [selectedNote, setSelectedNote] = useState<number | null>(0);

  const notes = currentAnimation.audioNotes;

  const handlePlayAll = () => {
    proceduralAudio.playTrack(notes);
  };

  const handlePlaySingle = (note: AudioNote) => {
    proceduralAudio.playNote(note);
  };

  const handleExportWav = () => {
    const bytes = proceduralAudio.exportWav(notes, currentAnimation.duration);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentAnimation.name.toLowerCase().replace(/\s+/g, '_')}_16khz.wav`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addNote = () => {
    const newNote: AudioNote = {
      time: currentAnimation.duration * 0.5,
      duration: 0.15,
      frequency: 880,
      endFrequency: 1200,
      type: 'sine',
      volume: 0.5
    };
    updateAnimation({ audioNotes: [...notes, newNote] });
    setSelectedNote(notes.length);
  };

  const updateNote = (index: number, partial: Partial<AudioNote>) => {
    const updated = [...notes];
    updated[index] = { ...updated[index], ...partial };
    updateAnimation({ audioNotes: updated });
  };

  const deleteNote = (index: number) => {
    updateAnimation({ audioNotes: notes.filter((_, i) => i !== index) });
    setSelectedNote(null);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Music className="w-6 h-6 text-cyan-400" />
            Companion Robot Sound Studio
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Design original robot vocalizations, FM frequency sweeps, cute squeaks, and export 16kHz 16-bit mono WAV for MAX98357A I2S.
          </p>
        </div>

        <div className="flex items-center gap-2">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Waveform & Note Timeline */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">
                Audio Event Timeline ({notes.length} notes)
              </span>
              <button
                onClick={addNote}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-cyan-950 text-cyan-300 border border-cyan-800 hover:bg-cyan-900 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Sound Note
              </button>
            </div>

            {/* Note Tracks Visualization */}
            <div className="relative h-44 bg-[#090d18] rounded-xl border border-robot-border p-3 overflow-hidden select-none">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex justify-between pointer-events-none opacity-20 px-3">
                {[0, 0.25, 0.5, 0.75, 1.0].map((t) => (
                  <div key={t} className="h-full border-r border-cyan-400">
                    <span className="text-[9px] font-mono text-cyan-400 pl-1">
                      {(t * currentAnimation.duration).toFixed(1)}s
                    </span>
                  </div>
                ))}
              </div>

              {/* Note blocks */}
              {notes.map((note, index) => {
                const leftPercent = (note.time / currentAnimation.duration) * 100;
                const widthPercent = Math.max(6, (note.duration / currentAnimation.duration) * 100);
                const isSelected = selectedNote === index;

                return (
                  <div
                    key={index}
                    onClick={() => {
                      setSelectedNote(index);
                      handlePlaySingle(note);
                    }}
                    style={{ left: `${leftPercent}%`, width: `${widthPercent}%`, top: `${20 + (index % 4) * 28}px` }}
                    className={`absolute h-6 rounded-md px-2 flex items-center justify-between text-[10px] font-mono cursor-pointer transition shadow-md ${
                      isSelected
                        ? 'bg-cyan-400 text-black font-bold ring-2 ring-cyan-300'
                        : 'bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60'
                    }`}
                  >
                    <span className="truncate">{Math.round(note.frequency)}Hz</span>
                  </div>
                );
              })}
            </div>

            {/* Quick Virtual Synth Keyboard */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 block">
                Quick Audition Synthesizer Pad (Companion Robot Chirps):
              </span>
              <div className="flex gap-2">
                {[
                  { label: 'Happy Chirp', f0: 987, f1: 1567, type: 'sine' },
                  { label: 'Curious Tilt', f0: 659, f1: 880, type: 'triangle' },
                  { label: 'Sad Droop', f0: 440, f1: 220, type: 'sine' },
                  { label: 'FM Laser Chirp', f0: 1200, f1: 400, type: 'fm_chirp' },
                  { label: 'Cute Beep', f0: 1760, f1: 1760, type: 'square' }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => proceduralAudio.playNote({
                      time: 0,
                      duration: 0.12,
                      frequency: preset.f0,
                      endFrequency: preset.f1,
                      type: preset.type as any,
                      volume: 0.5,
                      modFrequency: 50,
                      modIndex: 8
                    })}
                    className="flex-1 py-2 px-1 text-center rounded-lg bg-slate-900 hover:bg-cyan-950/60 hover:text-cyan-300 text-slate-300 border border-slate-800 text-[11px] font-mono transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Selected Note Param Inspector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-200">
                {selectedNote !== null ? `Note #${selectedNote + 1} Inspector` : 'Select a Note'}
              </span>
              {selectedNote !== null && (
                <button
                  onClick={() => deleteNote(selectedNote)}
                  className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1 font-mono"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>

            {selectedNote !== null && notes[selectedNote] ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    Start Frequency: {Math.round(notes[selectedNote].frequency)} Hz
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={2500}
                    step={10}
                    value={notes[selectedNote].frequency}
                    onChange={(e) => updateNote(selectedNote, { frequency: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    End Frequency (Sweep): {Math.round(notes[selectedNote].endFrequency || notes[selectedNote].frequency)} Hz
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={2500}
                    step={10}
                    value={notes[selectedNote].endFrequency || notes[selectedNote].frequency}
                    onChange={(e) => updateNote(selectedNote, { endFrequency: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Waveform Oscillator</label>
                  <select
                    value={notes[selectedNote].type}
                    onChange={(e) => updateNote(selectedNote, { type: e.target.value as any })}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="sine">Sine Wave (Pure / Melodic)</option>
                    <option value="triangle">Triangle Wave (Soft Warm Vowel)</option>
                    <option value="square">Square Wave (8-Bit Retro)</option>
                    <option value="fm_chirp">FM Chirp (R2-D2 Sweep)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">
                    Volume: {Math.round(notes[selectedNote].volume * 100)}%
                  </label>
                  <input
                    type="range"
                    min={0.05}
                    max={0.9}
                    step={0.05}
                    value={notes[selectedNote].volume}
                    onChange={(e) => updateNote(selectedNote, { volume: parseFloat(e.target.value) })}
                    className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                  />
                </div>

                <button
                  onClick={() => handlePlaySingle(notes[selectedNote])}
                  className="w-full py-2.5 rounded-xl font-bold bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800 transition flex items-center justify-center gap-1.5 mt-2"
                >
                  <Volume2 className="w-4 h-4" />
                  Audition Note
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                Click any note block in the timeline to edit frequency & synthesis parameters.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
