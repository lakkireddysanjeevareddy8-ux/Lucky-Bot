import React, { useState } from 'react';
import { Layers, Sparkles, Play, Download, CheckCircle2, RefreshCw, XCircle, HardDrive, DollarSign } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { generateAnimationSequence } from '../../engine/ai/aiService';
import { AnimationSequence } from '../../types';

export const BatchGeneratorSection: React.FC = () => {
  const { setCurrentAnimation, setActiveSection, addToLibrary } = useStudioStore();

  const [batchPrompts, setBatchPrompts] = useState<string>(
    "Happy greeting when user waves hello\n" +
    "A mosquito enters, robot tracks it, gets irritated and tries to catch it\n" +
    "Lucky Bot eats a fresh strawberry and munches happily\n" +
    "Lucky Bot drinks water, hiccups and looks surprised\n" +
    "Sleepy yawn when idle for 60 seconds with floating dream bubbles\n" +
    "Sassy victory celebration with arm pumps and wink\n" +
    "Surprised shock reaction when picked up suddenly"
  );

  const [isProcessing, setIsProcessing] = useState(false);
  const [cancelRequested, setCancelRequested] = useState(false);
  const [completedSequences, setCompletedSequences] = useState<AnimationSequence[]>([]);
  const [progress, setProgress] = useState(0);

  const lines = batchPrompts.split('\n').map(p => p.trim()).filter(p => p.length > 0);

  // Hardware Resource & Provider Cost Estimations
  const estimatedFlashKB = lines.length * 120; // ~120KB per sequence with delta encoding
  const estimatedCost = '$0.00 (Offline Procedural Director)';

  const handleRunBatch = async () => {
    if (lines.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setCancelRequested(false);
    setProgress(0);
    const results: AnimationSequence[] = [];

    for (let i = 0; i < lines.length; i++) {
      if (cancelRequested) break;
      const p = lines[i];
      try {
        const seq = await generateAnimationSequence({ prompt: p, duration: 4.0 });
        results.push(seq);
        addToLibrary(seq);
      } catch (err) {
        console.error('Batch item failed:', err);
      }
      setProgress(Math.round(((i + 1) / lines.length) * 100));
    }

    setCompletedSequences(results);
    setIsProcessing(false);
  };

  const handleCancel = () => {
    setCancelRequested(true);
    setIsProcessing(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-cyan-400" />
            Intelligent Batch Animation Suite Generator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate 10, 50, or 100+ distinct companion routines with emotional diversity, duplicate detection, and hardware budget estimation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <label className="text-xs font-semibold text-slate-200 block">
              Prompt List (One complete routine per line)
            </label>
            <textarea
              rows={9}
              value={batchPrompts}
              onChange={(e) => setBatchPrompts(e.target.value)}
              className="w-full bg-[#0c101d] border border-robot-border rounded-xl p-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
            />

            {/* Batch Metrics / Estimator */}
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#0c101d] border border-slate-800 text-[11px] font-mono">
              <div className="flex items-center gap-2 text-slate-300">
                <HardDrive className="w-4 h-4 text-cyan-400" />
                <span>Est. Flash Footprint: ~{estimatedFlashKB} KB</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Cost: {estimatedCost}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRunBatch}
                disabled={isProcessing}
                className="flex-1 py-3 px-5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-black flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>Processing Batch ({progress}%)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-black" />
                    <span>Generate Batch ({lines.length} Routines)</span>
                  </>
                )}
              </button>

              {isProcessing && (
                <button
                  onClick={handleCancel}
                  className="px-4 py-3 rounded-xl text-xs font-semibold bg-red-950 text-red-300 border border-red-800 hover:bg-red-900 transition flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4 min-h-[360px]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200">
                Batch Generation Output ({completedSequences.length})
              </h3>
              {completedSequences.length > 0 && (
                <button
                  onClick={() => setActiveSection('export_center')}
                  className="text-xs font-mono text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export All as Combined ESP32 Pack
                </button>
              )}
            </div>

            {completedSequences.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                <Layers className="w-10 h-10 stroke-[1.5]" />
                <p className="text-xs">No batch items generated yet. Run the prompt list on the left.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {completedSequences.map((seq) => (
                  <div
                    key={seq.id}
                    className="p-3 rounded-xl bg-[#0c101d] border border-robot-border hover:border-cyan-500/50 transition flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{seq.name}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {seq.duration.toFixed(1)}s • {seq.emotion} • {seq.motionIntensity}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setCurrentAnimation(seq);
                          setActiveSection('ai_create');
                        }}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800 transition flex items-center gap-1"
                      >
                        <Play className="w-3 h-3 fill-cyan-300" />
                        Preview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
