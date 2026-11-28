# Lucky Bot — AI Robot Animation Studio Pro 2.0

> Professional AI-First Production Platform for Expressive Companion Robots (ESP32-S3 + 320×240 TFT + 3-Axis Servos + I2S Audio)

---

## 1. Overview & Primary Objective

**AI Robot Animation Studio Pro 2.0** transforms natural language text prompts into synchronized, expressive companion robot animation sequences. Inspired by the entertainment quality, emotional expressiveness, and organic movements of premium desktop companion robots, Lucky Bot features an original visual character language, sound identity, and 3-axis physical kinematics.

### Primary Workflow
```
TEXT PROMPT 
  ↓ (Natural language intent parsing)
AI STORYBOARD 
  ↓ (Multi-beat narrative arc & timing)
VISUAL ASSETS 
  ↓ (320×240 glowing neon screen glyphs)
FACIAL ANIMATION 
  ↓ (Blinks, pupil saccades, eyelid curves, blush)
ORIGINAL SOUND GENERATION 
  ↓ (Web Audio FM chirps, Wall-E hums, cute squeaks)
SERVO CHOREOGRAPHY 
  ↓ (Head Yaw, Left Arm, Right Arm with S-curve easing)
SYNCHRONIZED TIMELINE 
  ↓ (24 FPS continuous multi-track timeline)
QUALITY VALIDATION 
  ↓ (SG90 velocity limit, audio headroom, PSRAM footprint)
3D PREVIEW 
  ↓ (Three.js real-time robot simulator with screen texture)
ESP32 EXPORT 
  ↓ (Arduino sketch, C header array, 16kHz WAV, PlatformIO ZIP)
```

---

## 2. Hardware Architecture & Feasibility (₹2,500 Target)

| Component | Specification | Unit Cost (INR) |
|---|---|---|
| **MCU** | ESP32-S3-WROOM-1 N16R8 (16MB Flash, 8MB PSRAM) | ₹650 |
| **Display** | 320×240 2.4" or 2.8" Landscape SPI TFT (ST7789 / ILI9341) | ₹450 |
| **Actuators** | 3x SG90 9g Micro Servos (Head Yaw, Left Arm, Right Arm) | ₹270 (₹90 ea) |
| **Audio DAC** | MAX98357A I2S Class D Amplifier + 4Ω 3W Speaker | ₹250 |
| **Microphone** | INMP441 Omnidirectional I2S Digital Mic | ₹180 |
| **Sensors** | Capacitive Touch Electrodes (Head pet, Left hand, Right hand) | ₹50 |
| **Chassis** | 3D Printed PETG/PLA Shell + Fasteners & Bearings | ₹650 |
| **Total** | | **₹2,500** |

---

## 3. Technology Stack

- **Frontend Core**: React 19, TypeScript, Vite, Tailwind CSS, Zustand
- **3D Simulator**: Three.js WebGL renderer with dynamic 320×240 CanvasTexture
- **Audio Subsystem**: Web Audio API Procedural Synthesizer (FM modulation, chirps, squeaks, 16kHz WAV exporter)
- **Kinematics Engine**: S-curve trajectory generator with jerk limiting and SG90 velocity guard (< 480°/s)
- **AI Generation Engine**: Offline Procedural Generation Engine (100% free, runs instantly on any Windows PC without dedicated GPU), with optional Ollama, Gemini API, or OpenAI endpoints
- **Hardware Integration**: Web Serial API for real-time live mirror & servo packet streaming over USB CDC
- **Packaging**: JSZip bundle exporter for multi-file firmware projects

---

## 4. Studio Navigation (12 Sections)

1. **AI Create**: Default landing workspace with prompt input, duration, emotional intensity, personality, style selectors, and synchronized preview.
2. **Batch Generator**: Bulk routine production from prompt lists or CSV files.
3. **Animation Editor**: Frame-by-frame manual facial editor with eyelid curves, pupil saccades, and mouth shapes.
4. **Sound Studio**: Procedural synthesizer with FM frequency sweep envelopes and 16kHz WAV exporter.
5. **Motion Studio**: 3-axis SG90 servo choreography with trajectory graph and motion presets.
6. **Asset Library**: Categorized repository of eyes, mouths, sounds, gestures, and overlays.
7. **Animation Library**: Collection of ready-to-use companion routines (Happy Greeting, Curious Scan, Sleepy Yawn, etc.).
8. **Behaviour Designer**: Reactive node-based state machine linking capacitive touch and microphone sound triggers to animation actions.
9. **Robot Simulator**: High-fidelity 3D virtual Lucky Bot with interactive touch feedback.
10. **Hardware Manager**: Web Serial connection, live telemetry stream, and GPIO pinout configuration.
11. **Export Center**: 1-click downloads for Arduino sketches, C headers, WAV audio, and PlatformIO ZIP bundles.
12. **Project Settings**: AI provider configuration and hardware budget tracker.

---

## 5. Getting Started

### Prerequisites
- Node.js v18+ (tested on Node v24)
- Modern browser with Web Serial support (Chrome, Edge, Opera)

### Development Server
```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build
```bash
npm run build
```
The optimized production bundle is generated in `dist/`.
