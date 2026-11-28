import React, { useState } from 'react';
import { GitFork, Plus, Play, Sparkles, Layers, Cpu, ArrowRight } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { BehaviourNode, BehaviourEdge } from '../../types';

export const BehaviourDesignerSection: React.FC = () => {
  const { behaviourGraph, updateBehaviourGraph, setActiveSection } = useStudioStore();
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const nodes = behaviourGraph.nodes;
  const edges = behaviourGraph.edges;

  const handleAddNode = (type: BehaviourNode['type'], label: string) => {
    const newNode: BehaviourNode = {
      id: 'node_' + Date.now().toString(36),
      label,
      type,
      x: 100 + Math.random() * 300,
      y: 100 + Math.random() * 200,
      properties: {}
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
            Companion Behaviour Graph Designer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Build reactive state machines: connect physical touch triggers, sound thresholds, and timers to animated reactions.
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
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none" />

            {/* Render Nodes */}
            <div className="relative z-10 space-y-4">
              <div className="text-[11px] font-mono text-slate-400 mb-2">Active State Transition Flows:</div>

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

                      {/* Outgoing edges summary */}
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

        {/* Right: Selected Node Properties */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              Node Configuration
            </h3>

            {selectedNode ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Node Title</label>
                  <input
                    type="text"
                    value={nodes.find(n => n.id === selectedNode)?.label || ''}
                    onChange={(e) => {
                      const updated = nodes.map(n => n.id === selectedNode ? { ...n, label: e.target.value } : n);
                      updateBehaviourGraph({ nodes: updated, edges });
                    }}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Trigger Event Source</label>
                  <select className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
                    <option value="touch_head">Head Touch (Pin 1)</option>
                    <option value="touch_left">Left Arm Touch (Pin 2)</option>
                    <option value="sound_mic">INMP441 Sound Peak (&gt;65dB)</option>
                    <option value="idle_timeout">Idle Standby Timer (15s)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      const updatedNodes = nodes.filter(n => n.id !== selectedNode);
                      const updatedEdges = edges.filter(e => e.from !== selectedNode && e.to !== selectedNode);
                      updateBehaviourGraph({ nodes: updatedNodes, edges: updatedEdges });
                      setSelectedNode(null);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-mono text-red-400 hover:bg-red-950/40 border border-red-900/50 transition"
                  >
                    Delete Node
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                Click any node on the graph to configure triggers and conditions.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
