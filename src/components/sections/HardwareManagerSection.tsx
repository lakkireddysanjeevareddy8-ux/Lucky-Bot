import React, { useState } from 'react';
import { Cpu, Usb, Radio, Sliders, Volume2, Monitor, Activity } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { webSerial } from '../../engine/hardware/webSerial';

export const HardwareManagerSection: React.FC = () => {
  const { hardwareConfig, setHardwareConfig, liveState, updateLiveState } = useStudioStore();
  const [baudRate, setBaudRate] = useState(115200);
  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Web Serial Subsystem Pro 3.0 Initialized.',
    '[SYSTEM] Ready to connect to ESP32-S3 USB CDC.'
  ]);

  const handleConnect = async () => {
    try {
      await webSerial.connect(baudRate);
      updateLiveState({ connectedViaSerial: true, serialPortName: 'ESP32-S3 CDC' });
      setLogs(prev => [...prev, '[SERIAL] Connected to ESP32-S3 successfully.']);

      webSerial.onData((data) => {
        setLogs(prev => [...prev.slice(-40), `[ESP32 -> PC] ${data.trim()}`]);
      });
    } catch (err: any) {
      setLogs(prev => [...prev, `[SERIAL ERROR] ${err.message}`]);
    }
  };

  const handleDisconnect = async () => {
    await webSerial.disconnect();
    updateLiveState({ connectedViaSerial: false, serialPortName: null });
    setLogs(prev => [...prev, '[SERIAL] Disconnected from ESP32-S3.']);
  };

  const handleTestServo = async (joint: 'head' | 'left' | 'right' | 'all') => {
    if (!liveState.connectedViaSerial) {
      alert('Please connect to your ESP32-S3 over Web Serial first!');
      return;
    }
    await webSerial.runServoTestSweep(joint);
    setLogs(prev => [...prev, `[PC -> ESP32] Executing hardware sweep test for ${joint} servo.`]);
  };

  const handleTestDisplay = async () => {
    if (!liveState.connectedViaSerial) {
      alert('Please connect to your ESP32-S3 over Web Serial first!');
      return;
    }
    await webSerial.runDisplayTest('color_bars');
    setLogs(prev => [...prev, `[PC -> ESP32] Sent display pattern test command.`]);
  };

  const handleTestSpeaker = async () => {
    if (!liveState.connectedViaSerial) {
      alert('Please connect to your ESP32-S3 over Web Serial first!');
      return;
    }
    await webSerial.runSpeakerTest(980);
    setLogs(prev => [...prev, `[PC -> ESP32] Sent 980Hz I2S audio tone test command.`]);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            Hardware Manager & Diagnostics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Connect to your physical ESP32-S3 over Web Serial to stream live animation packets, calibrate servo horn trims, and run diagnostic tests.
          </p>
        </div>

        <button
          onClick={liveState.connectedViaSerial ? handleDisconnect : handleConnect}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            liveState.connectedViaSerial
              ? 'bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30'
              : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20'
          }`}
        >
          <Usb className="w-4 h-4" />
          <span>{liveState.connectedViaSerial ? 'Disconnect ESP32' : 'Connect ESP32 (Web Serial)'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Calibration Trims & Diagnostic Test Modes */}
        <div className="lg:col-span-6 space-y-4">
          {/* Diagnostic Test Panel */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-3">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              Hardware Diagnostic Test Modes
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleTestDisplay}
                disabled={!liveState.connectedViaSerial}
                className="p-3 rounded-xl bg-[#0c101d] hover:bg-cyan-950/50 hover:text-cyan-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between disabled:opacity-40"
              >
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  <span>Test Display (ST7789)</span>
                </div>
              </button>

              <button
                onClick={handleTestSpeaker}
                disabled={!liveState.connectedViaSerial}
                className="p-3 rounded-xl bg-[#0c101d] hover:bg-purple-950/50 hover:text-purple-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between disabled:opacity-40"
              >
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-purple-400" />
                  <span>Test Speaker (MAX98357A)</span>
                </div>
              </button>

              <button
                onClick={() => handleTestServo('head')}
                disabled={!liveState.connectedViaSerial}
                className="p-3 rounded-xl bg-[#0c101d] hover:bg-emerald-950/50 hover:text-emerald-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between disabled:opacity-40"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Sweep Head Yaw</span>
                </div>
              </button>

              <button
                onClick={() => handleTestServo('all')}
                disabled={!liveState.connectedViaSerial}
                className="p-3 rounded-xl bg-[#0c101d] hover:bg-amber-950/50 hover:text-amber-300 text-slate-200 border border-slate-800 text-left text-xs font-mono transition flex items-center justify-between disabled:opacity-40"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  <span>Sweep All 3 Servos</span>
                </div>
              </button>
            </div>
          </div>

          {/* Servo Calibration Trims & Inversions */}
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              Servo Horn Zero-Point Trims & Inversions
            </h3>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Head Yaw Trim: {hardwareConfig.servoCalibration?.headTrim || 0}°</span>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hardwareConfig.servoCalibration?.headInvert || false}
                      onChange={(e) => setHardwareConfig({
                        servoCalibration: { ...hardwareConfig.servoCalibration, headInvert: e.target.checked }
                      })}
                      className="accent-cyan-400"
                    />
                    <span className="text-[10px] text-slate-500">Invert</span>
                  </label>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={hardwareConfig.servoCalibration?.headTrim || 0}
                  onChange={(e) => setHardwareConfig({
                    servoCalibration: { ...hardwareConfig.servoCalibration, headTrim: parseInt(e.target.value) }
                  })}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Left Arm Trim: {hardwareConfig.servoCalibration?.leftTrim || 0}°</span>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hardwareConfig.servoCalibration?.leftInvert || false}
                      onChange={(e) => setHardwareConfig({
                        servoCalibration: { ...hardwareConfig.servoCalibration, leftInvert: e.target.checked }
                      })}
                      className="accent-cyan-400"
                    />
                    <span className="text-[10px] text-slate-500">Invert</span>
                  </label>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={hardwareConfig.servoCalibration?.leftTrim || 0}
                  onChange={(e) => setHardwareConfig({
                    servoCalibration: { ...hardwareConfig.servoCalibration, leftTrim: parseInt(e.target.value) }
                  })}
                  className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-400">Right Arm Trim: {hardwareConfig.servoCalibration?.rightTrim || 0}°</span>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hardwareConfig.servoCalibration?.rightInvert || false}
                      onChange={(e) => setHardwareConfig({
                        servoCalibration: { ...hardwareConfig.servoCalibration, rightInvert: e.target.checked }
                      })}
                      className="accent-cyan-400"
                    />
                    <span className="text-[10px] text-slate-500">Invert</span>
                  </label>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={hardwareConfig.servoCalibration?.rightTrim || 0}
                  onChange={(e) => setHardwareConfig({
                    servoCalibration: { ...hardwareConfig.servoCalibration, rightTrim: parseInt(e.target.value) }
                  })}
                  className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Serial Console */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                Live Web Serial Terminal (115200 Baud)
              </h3>
              <button
                onClick={() => setLogs([])}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300"
              >
                Clear Log
              </button>
            </div>

            <div className="h-96 rounded-xl bg-black border border-slate-800 p-3 font-mono text-[11px] overflow-y-auto space-y-1 text-slate-300">
              {logs.map((log, index) => (
                <div key={index} className="leading-relaxed">
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
