# Lucky Bot Companion Protocol Specification (v1.0)

> Official Wi-Fi & BLE Interface Protocol for Customer Companion Mobile App and Lucky Bot ESP32-S3 Firmware

---

## 1. Architecture Overview

The **Lucky Bot Animation Studio Pro** is the authoring and production tool. The future customer-facing **Lucky Bot Mobile App** acts as the wireless bridge connecting the physical robot to voice models, cloud services, and companion interaction engines over Wi-Fi (WebSocket / HTTP REST) and Bluetooth Low Energy (BLE).

```
[Customer Mobile App / Cloud AI]
        ↕ (Wi-Fi WebSocket / BLE JSON Frames)
[ESP32-S3 Hardware Controller]
        ├─→ 320×240 Landscape TFT Display (ST7789)
        ├─→ 3x SG90 Actuators (Head Yaw, Left Arm, Right Arm)
        ├─→ MAX98357A I2S Class-D Speaker (16kHz 16-bit Mono)
        └─← INMP441 Microphone & Capacitive Touch Sensors
```

---

## 2. Command Packet Format (JSON Schema)

Every wireless command sent to Lucky Bot adheres to this structured schema:

```json
{
  "version": "1.0",
  "messageId": "msg_894129412",
  "timestamp": 1732800000,
  "type": "command",
  "category": "animation | speech | gesture | state",
  "payload": {},
  "interruptible": true
}
```

---

## 3. Core Interaction Modes

### 3.1 Speaking Mode (`speech.speak`)
When the customer app receives an AI response (e.g. from Gemini or OpenAI voice), it streams synthesized audio and synchronized phoneme flags to Lucky Bot:
```json
{
  "version": "1.0",
  "type": "command",
  "category": "speech",
  "payload": {
    "action": "speak",
    "audioUrl": "http://192.168.1.50/stream/voice_01.wav",
    "emotion": "happy",
    "gesture": "head_tilt",
    "lipSyncEnabled": true
  },
  "interruptible": true
}
```

### 3.2 Listening Mode (`state.listen`)
Triggered when the user begins speaking or wakes the robot:
```json
{
  "version": "1.0",
  "type": "command",
  "category": "state",
  "payload": {
    "action": "listen",
    "eyeShape": "wide",
    "pupilTarget": "user_face",
    "headAngle": 90,
    "micStreamEnabled": true
  }
}
```

### 3.3 Thinking Mode (`state.think`)
Triggered while waiting for AI generation:
```json
{
  "version": "1.0",
  "type": "command",
  "category": "state",
  "payload": {
    "action": "think",
    "eyeShape": "squint",
    "pupilTarget": "look_up",
    "headAngle": 105,
    "vfx": "floating_question_dot"
  }
}
```

### 3.4 Direct Playback by Animation ID (`animation.play`)
Plays an offline routine pre-compiled and stored in the ESP32 SPIFFS/PSRAM library:
```json
{
  "version": "1.0",
  "type": "command",
  "category": "animation",
  "payload": {
    "animationId": "anim_mosquito_chase",
    "loop": false,
    "speed": 1.0
  },
  "interruptible": true
}
```

### 3.5 Immediate Interruption & Cancellation (`system.abort`)
Immediately halts any current servo movement or sound playback, easing the servos safely back to neutral ($90^\circ, 30^\circ, 150^\circ$):
```json
{
  "version": "1.0",
  "type": "command",
  "category": "system",
  "payload": {
    "action": "abort",
    "easeToNeutral": true,
    "fadeAudioMs": 50
  }
}
```

---

## 4. Hardware Telemetry & Event Uplink

Lucky Bot transmits real-time event packets back to the mobile app:
```json
{
  "version": "1.0",
  "type": "event",
  "source": "lucky_bot_hw",
  "event": "touch_head | touch_left | touch_right | sound_detected | low_battery | servo_stall",
  "data": {
    "sensorPin": 1,
    "rawReading": 22,
    "threshold": 40
  }
}
```
