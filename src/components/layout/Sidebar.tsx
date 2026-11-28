import React from 'react';
import { 
  Wand2, 
  Layers, 
  Film, 
  Music, 
  Activity, 
  FolderKanban, 
  Sparkles, 
  GitFork, 
  Bot, 
  Cpu, 
  Download, 
  Settings 
} from 'lucide-react';
import { useStudioStore, StudioSection } from '../../store/useStudioStore';

interface NavItem {
  id: StudioSection;
  label: string;
  badge?: string;
  icon: React.ElementType;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'ai_create', label: 'AI Create', badge: 'Primary', icon: Wand2 },
  { id: 'batch_generator', label: 'Batch Generator', icon: Layers },
  { id: 'animation_editor', label: 'Animation Editor', icon: Film },
  { id: 'sound_studio', label: 'Sound Studio', icon: Music },
  { id: 'motion_studio', label: 'Motion Studio', icon: Activity },
  { id: 'asset_library', label: 'Asset Library', icon: FolderKanban },
  { id: 'animation_library', label: 'Animation Library', icon: Sparkles },
  { id: 'behaviour_designer', label: 'Behaviour Designer', icon: GitFork },
  { id: 'robot_simulator', label: 'Robot Simulator', icon: Bot },
  { id: 'hardware_manager', label: 'Hardware Manager', icon: Cpu },
  { id: 'export_center', label: 'Export Center', icon: Download },
  { id: 'project_settings', label: 'Project Settings', icon: Settings }
];

export const Sidebar: React.FC = () => {
  const { activeSection, setActiveSection } = useStudioStore();

  return (
    <aside className="w-60 border-r border-robot-border bg-robot-panel flex flex-col justify-between shrink-0 select-none">
      <div className="p-3 space-y-1">
        <div className="px-2 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500">
          Studio Navigation
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition group ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Target Spec Indicator Footer */}
      <div className="p-3 m-2 rounded-xl bg-[#0d1220] border border-robot-border/60 text-[11px] font-mono space-y-1">
        <div className="flex items-center justify-between text-slate-400">
          <span>Target Profile:</span>
          <span className="text-cyan-400 font-semibold">ESP32-S3</span>
        </div>
        <div className="flex items-center justify-between text-slate-500 text-[10px]">
          <span>Display:</span>
          <span>320×240 TFT</span>
        </div>
        <div className="flex items-center justify-between text-slate-500 text-[10px]">
          <span>Servos:</span>
          <span>3x SG90 PWM</span>
        </div>
        <div className="flex items-center justify-between text-slate-500 text-[10px]">
          <span>Audio:</span>
          <span>I2S MAX98357A</span>
        </div>
      </div>
    </aside>
  );
};
