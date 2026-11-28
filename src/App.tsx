import React from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { useStudioStore } from './store/useStudioStore';

// 12 Navigation Sections
import { AiCreateSection } from './components/sections/AiCreateSection';
import { BatchGeneratorSection } from './components/sections/BatchGeneratorSection';
import { AnimationEditorSection } from './components/sections/AnimationEditorSection';
import { SoundStudioSection } from './components/sections/SoundStudioSection';
import { MotionStudioSection } from './components/sections/MotionStudioSection';
import { AssetLibrarySection } from './components/sections/AssetLibrarySection';
import { AnimationLibrarySection } from './components/sections/AnimationLibrarySection';
import { BehaviourDesignerSection } from './components/sections/BehaviourDesignerSection';
import { RobotSimulatorSection } from './components/sections/RobotSimulatorSection';
import { HardwareManagerSection } from './components/sections/HardwareManagerSection';
import { ExportCenterSection } from './components/sections/ExportCenterSection';
import { ProjectSettingsSection } from './components/sections/ProjectSettingsSection';

export const App: React.FC = () => {
  const { activeSection } = useStudioStore();

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'ai_create':
        return <AiCreateSection />;
      case 'batch_generator':
        return <BatchGeneratorSection />;
      case 'animation_editor':
        return <AnimationEditorSection />;
      case 'sound_studio':
        return <SoundStudioSection />;
      case 'motion_studio':
        return <MotionStudioSection />;
      case 'asset_library':
        return <AssetLibrarySection />;
      case 'animation_library':
        return <AnimationLibrarySection />;
      case 'behaviour_designer':
        return <BehaviourDesignerSection />;
      case 'robot_simulator':
        return <RobotSimulatorSection />;
      case 'hardware_manager':
        return <HardwareManagerSection />;
      case 'export_center':
        return <ExportCenterSection />;
      case 'project_settings':
        return <ProjectSettingsSection />;
      default:
        return <AiCreateSection />;
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0a0d14] overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0a0d14]">
          {renderActiveSection()}
        </main>
      </div>
    </div>
  );
};

export default App;
