import React from 'react';
import { 
  Sparkles, 
  Layers, 
  Play, 
  Pause, 
  RotateCcw, 
  Cpu, 
  Usb, 
  Download, 
  Volume2 
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { webSerial } from '../../engine/hardware/webSerial';

export const Navbar: React.FC = () => {
  const { 
    currentAnimation, 
    isPlaying, 
    play, 
    pause, 
    seek, 
    liveState, 
    updateLiveState,
    setActiveSection 
  } = useStudioStore();

  const handleSerialToggle = async () => {
    if (liveState.connectedViaSerial) {
      await webSerial.disconnect();
      updateLiveState({ connectedViaSerial: false, serialPortName: null });
    } else {
      try {
        await webSerial.connect(115200);
        updateLiveState({ connectedViaSerial: true, serialPortName: 'ESP32-S3 USB CDC' });
      } catch (err: any) {
        alert(err.message || 'Failed to connect via Web Serial');
      }
    }
  };

  return (
    <header className="h-14 border-b border-robot-border bg-robot-panel/90 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
          <div className="w-full h-full bg-[#0a0d14] rounded-[10px] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-wide text-white">LUCKY BOT</span>
            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              PRO 2.0
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono -mt-0.5">AI Robot Animation Studio</p>
        </div>
      </div>

      {/* Center Quick Transport Bar */}
      <div className="hidden md:flex items-center gap-3 bg-[#0a0e1a] px-3 py-1.5 rounded-lg border border-robot-border/60">
        <span className="text-xs text-slate-300 font-medium max-w-[200px] truncate">
          {currentAnimation.name}
        </span>
        <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
          {currentAnimation.duration.toFixed(1)}s • {currentAnimation.emotion}
        </span>

        <div className="h-4 w-px bg-slate-700" />

        <button
          onClick={isPlaying ? pause : play}
          className="w-7 h-7 rounded-md bg-cyan-500 hover:bg-cyan-400 text-black flex items-center justify-center font-bold transition shadow-md shadow-cyan-500/20"
          title={isPlaying ? 'Pause' : 'Play animation'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black ml-0.5" />}
        </button>

        <button
          onClick={() => { pause(); seek(0); }}
          className="w-7 h-7 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition"
          title="Reset to 0s"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right Controls: Hardware status & Quick Export */}
      <div className="flex items-center gap-2.5">
        {/* Web Serial Hardware Connection Button */}
        <button
          onClick={handleSerialToggle}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition border ${
            liveState.connectedViaSerial
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
          }`}
          title="Connect physical ESP32-S3 over Web Serial"
        >
          <Usb className={`w-3.5 h-3.5 ${liveState.connectedViaSerial ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
          <span>{liveState.connectedViaSerial ? 'ESP32 Connected' : 'Connect ESP32'}</span>
        </button>

        {/* Quick Export Button */}
        <button
          onClick={() => setActiveSection('export_center')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black transition shadow-md shadow-cyan-500/20"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
