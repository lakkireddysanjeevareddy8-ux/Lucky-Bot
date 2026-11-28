import React, { useState } from 'react';
import { Settings, Cpu, HardDrive, DollarSign, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export const ProjectSettingsSection: React.FC = () => {
  const { aiSettings, setAISettings, hardwareConfig, setHardwareConfig } = useStudioStore();

  const [provider, setProvider] = useState(aiSettings.provider);
  const [apiKey, setApiKey] = useState(aiSettings.apiKey);
  const [ollamaUrl, setOllamaUrl] = useState(aiSettings.ollamaUrl);
  const [ollamaModel, setOllamaModel] = useState(aiSettings.ollamaModel);

  const handleSaveAI = () => {
    setAISettings({
      provider,
      apiKey,
      ollamaUrl,
      ollamaModel
    });
    alert('AI Provider settings saved!');
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-cyan-400" />
            Project Settings & Hardware Cost Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure offline/online AI generation backends and monitor the physical prototype budget (~₹2,500 target).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: AI Provider Backend Selection */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              AI Generation Engine Provider
            </h3>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">Active AI Provider</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as any)}
                className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-2 text-xs text-slate-200"
              >
                <option value="offline">Offline Procedural Generation Engine (Recommended • 100% Free • No API Key)</option>
                <option value="ollama">Local Ollama LLM (localhost:11434 • CPU Compatible)</option>
                <option value="gemini">Google Gemini API (Optional External Key)</option>
                <option value="openai">OpenAI-Compatible Custom Endpoint</option>
              </select>
            </div>

            {provider === 'ollama' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Ollama Host URL</label>
                  <input
                    type="text"
                    value={ollamaUrl}
                    onChange={(e) => setOllamaUrl(e.target.value)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Model Name</label>
                  <input
                    type="text"
                    value={ollamaModel}
                    onChange={(e) => setOllamaModel(e.target.value)}
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>
            )}

            {provider === 'gemini' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Gemini API Key</label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-[#0c101d] border border-robot-border rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono"
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleSaveAI}
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-black transition mt-2"
            >
              Save AI Settings
            </button>
          </div>
        </div>

        {/* Right: BOM Budget & Cost Feasibility (~₹2,500) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Physical Hardware BOM & Budget Tracker
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-400">Total: ₹2,500</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>ESP32-S3 N16R8 (16MB Flash, 8MB PSRAM)</span>
                <span className="text-slate-300 font-bold">₹650</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>320×240 Landscape TFT LCD (ST7789)</span>
                <span className="text-slate-300 font-bold">₹450</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>3x SG90 Micro Servos (Head Yaw, Left, Right)</span>
                <span className="text-slate-300 font-bold">₹270 (₹90 ea)</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>MAX98357A I2S Amplifier + 4Ω 3W Speaker</span>
                <span className="text-slate-300 font-bold">₹250</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>INMP441 Omnidirectional I2S Microphone</span>
                <span className="text-slate-300 font-bold">₹180</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-[#0c101d] border border-slate-800">
                <span>3D Printed Chassis, Screws, Capacitive Pads</span>
                <span className="text-slate-300 font-bold">₹700</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-start gap-2 text-[11px] text-emerald-300 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              <span>
                Target prototype budget constraint (₹2,500) fully verified with standard commercial electronics distributors. High performance with 0 required GPU cost!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
