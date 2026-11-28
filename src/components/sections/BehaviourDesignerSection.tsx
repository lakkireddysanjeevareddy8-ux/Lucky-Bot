import React, { useState } from 'react';
import { GitFork, Plus, Play, Sparkles, Layers, Cpu, ArrowRight, ShieldCheck, Code } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { BehaviourNode, BehaviourEdge, PersonalityType } from '../../types';

export const BehaviourDesignerSection: React.FC = () => {
  const { behaviourGraph, updateBehaviourGraph, setActiveSection, currentAnimation } = useStudioStore();
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [personality, setPersonality] = useState<PersonalityType>('cheerful');
  const [cooldown, setCooldown] = useState(5.0);
  const [soundThreshold, setSoundThreshold] = useState(65);

  const nodes = behaviourGraph.nodes;
  const edges = behaviourGraph.edges;

  const handleAddNode = (type: BehaviourNode['type'], label: string) => {
    const newNode: BehaviourNode = {
      id: 'node_' + Date.now().toString(36),
      label,
      type,
      x: 100 + Math.random() * 300,
      y: 100 + Math.random() * 200,
      properties: {
        cooldownSeconds: cooldown
      }
    };
    updateBehaviourGraph({
      nodes: [...nodes, newNode],
      edges
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <GitFork className="w-6 h-6 text-cyan-400" />
            Executable Behaviour State Machine Designer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Design reactive autonomous behaviours: link capacitive touch electrodes and sound triggers to animations with cooldowns and repetition guards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAddNode('trigger', 'Capacitive Touch Trigger')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 transition"
          >
            + Add Sensor Trigger
          </button>
          <button
            onClick={() => handleAddNode('action', 'Play Animation Routine')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-black transition"
          >
            + Add Reaction Action
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Graph Viewport */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#090d18] rounded-2xl p-5 border border-robot-border shadow-xl min-h-[460px] relative overflow-hidden select-none">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                <span>Active State Machine Nodes:</span>
                <span className="text-cyan-400">Personality: {personality.toUpperCase()} • Cooldown: {cooldown}s</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {nodes.map((node) => {
                  const isSelected = selectedNode === node.id;
                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-4 rounded-xl border transition shadow-lg cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-950/70 border-cyan-400 ring-2 ring-cyan-400/30'
                          : 'bg-robot-card border-robot-border hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          node.type === 'trigger' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          node.type === 'action' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                          'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        }`}>
                          {node.type}
                        </span>
                        <span className="text-slate-500">ID: {node.id.slice(0, 8)}</span>
                      </div>

                      <h4 className="text-sm font-semibold text-slate-100 mt-2">{node.label}</h4>

                      <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400">
                        {edges.filter(e => e.from === node.id).map(e => (
                          <div key={e.id} className="flex items-center gap-1.5 text-cyan-300/80">
                            <ArrowRight className="w-3 h-3" />
                            <span>{e.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Node Properties & Personality Settings */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              Autonomous Behaviour Profile
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Companion Personality</label>
                <select
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value as PersonalityType)}
                  className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="cheerful">Cheerful (Frequent purrs & waves)</option>
                  <option value="curious">Curious (Inquisitive scanning & head tilts)</option>
                  <option value="shy">Shy (Cautious touch reactions & soft blushes)</option>
                  <option value="feisty">Feisty (Playful teasing & fast flutters)</option>
                  <option value="zen">Zen (Calm micro-movements & soft drones)</option>
                  <option value="playful">Playful (Spontaneous dances & games)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Interaction Cooldown: {cooldown}s
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={0.5}
                  value={cooldown}
                  onChange={(e) => setCooldown(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  INMP441 Sound Trigger Threshold: {soundThreshold} dB
                </label>
                <input
                  type="range"
                  min={40}
                  max={90}
                  step={1}
                  value={soundThreshold}
                  onChange={(e) => setSoundThreshold(parseInt(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-800/40 text-[11px] text-cyan-300 font-mono space-y-1">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold">Repetition Guard Active</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  The ESP32 runtime state machine enforces weighted anti-repetition to prevent playing the same reaction twice in a row.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
