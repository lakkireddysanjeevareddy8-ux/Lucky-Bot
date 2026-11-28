import React, { useState, useEffect } from 'react';
import { Cpu, Usb, CheckCircle2, AlertCircle, RefreshCw, Send, Radio, Sliders } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { webSerial } from '../../engine/hardware/webSerial';

export const HardwareManagerSection: React.FC = () => {
  const { hardwareConfig, setHardwareConfig, liveState, updateLiveState, currentAnimation } = useStudioStore();
  const [baudRate, setBaudRate] = useState(115200);
  const [logs, setLogs] = useState<string[]>([
    '[SYSTEM] Web Serial Subsystem Initialized.',
    '[SYSTEM] Ready to connect to ESP32-S3 USB CDC COM port.'
  ]);

  // Handle Serial Connect
  const handleConnect = async () => {
    try {
      await webSerial.connect(baudRate);
      updateLiveState({ connectedViaSerial: true, serialPortName: 'ESP32-S3 CDC' });
      setLogs(prev => [...prev, '[SERIAL] Connected to ESP32-S3 successfully at 115200 baud.']);

      webSerial.onData((data) => {
        setLogs(prev => [...prev.slice(-30), `[ESP32 -> PC] ${data.trim()}`]);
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

  const handleTestServo = async () => {
    if (!liveState.connectedViaSerial) {
      alert('Please connect to your ESP32-S3 over Web Serial first!');
      return;
    }
    // Sweep servos: 90, 60, 120
    await webSerial.sendServoPositions(110, 80, 100);
    setLogs(prev => [...prev, '[PC -> ESP32] Sent test servo packet: Head=110°, Left=80°, Right=100°']);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0d14] text-slate-100">
      <div className="flex items-center justify-between pb-4 border-b border-robot-border/70">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            Hardware Manager & Web Serial Live Mirror
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Connect directly to your ESP32-S3 over USB CDC to stream real-time servo positions, test pinouts, and calibrate horn centers.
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
        {/* Left: Hardware Pin Mappings */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <h3 className="text-xs font-semibold text-slate-200 pb-2 border-b border-slate-800">
              ESP32-S3 GPIO Pin Mapping Profile
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">TFT SPI Controller</span>
                <span className="text-cyan-400 font-bold">{hardwareConfig.displayController} (320×240)</span>
                <span className="text-[10px] text-slate-400 block mt-1">MOSI: {hardwareConfig.displayPins.mosi} • SCLK: {hardwareConfig.displayPins.sclk} • CS: {hardwareConfig.displayPins.cs}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">SG90 Servo Pins (PWM)</span>
                <span className="text-purple-400 font-bold">3x LEDC Channels</span>
                <span className="text-[10px] text-slate-400 block mt-1">Head: {hardwareConfig.servoPins.headYaw} • Left: {hardwareConfig.servoPins.leftArm} • Right: {hardwareConfig.servoPins.rightArm}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">I2S Audio (MAX98357A)</span>
                <span className="text-amber-400 font-bold">16kHz 16-Bit Mono</span>
                <span className="text-[10px] text-slate-400 block mt-1">BCLK: {hardwareConfig.audioPins.bclk} • LRC: {hardwareConfig.audioPins.lrc} • DOUT: {hardwareConfig.audioPins.dout}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0c101d] border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Capacitive Touch Pins</span>
                <span className="text-emerald-400 font-bold">Touch 1, 2, 3</span>
                <span className="text-[10px] text-slate-400 block mt-1">Head: {hardwareConfig.touchPins.headTouch} • Left: {hardwareConfig.touchPins.leftArmTouch} • Right: {hardwareConfig.touchPins.rightArmTouch}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={handleTestServo}
                disabled={!liveState.connectedViaSerial}
                className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-cyan-950 text-cyan-300 hover:bg-cyan-900 border border-cyan-800 transition disabled:opacity-40"
              >
                Send Live Servo Test Packet
              </button>
            </div>
          </div>
        </div>

        {/* Right: Serial Console Log Viewport */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-robot-card rounded-2xl p-5 border border-robot-border shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" />
                Live Serial Terminal (115200 Baud)
              </h3>
              <button
                onClick={() => setLogs([])}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300"
              >
                Clear Log
              </button>
            </div>

            <div className="h-64 rounded-xl bg-black border border-slate-800 p-3 font-mono text-[11px] overflow-y-auto space-y-1 text-slate-300">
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
