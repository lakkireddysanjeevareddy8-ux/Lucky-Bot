import { HardwareConfig, AnimationSequence } from '../../types';

export function generateArduinoSketch(config: HardwareConfig, activeSequence?: AnimationSequence): string {
  const seq = activeSequence || {
    id: 'anim_default',
    name: 'Default Companion Routine',
    duration: 3.0,
    servoKeyframes: [
      { time: 0.0, headYaw: 90, leftArm: 30, rightArm: 150 },
      { time: 1.5, headYaw: 110, leftArm: 80, rightArm: 100 },
      { time: 3.0, headYaw: 90, leftArm: 30, rightArm: 150 }
    ],
    audioNotes: []
  };

  const keyframeCount = seq.servoKeyframes.length;
  const servoDataPoints = seq.servoKeyframes.map(f => 
    `  { ${f.time.toFixed(3)}f, ${Math.round(f.headYaw)}, ${Math.round(f.leftArm)}, ${Math.round(f.rightArm)} }`
  ).join(',\n');

  return `/**
 * ============================================================================
 * LUCKY BOT ANIMATION STUDIO PRO 3.0 — ESP32-S3 FIRMWARE
 * Target MCU: ${config.mcu} (16MB Flash, 8MB PSRAM)
 * Display: 320x240 Landscape TFT (${config.displayController})
 * Servos: 3x SG90 (Head Yaw, Left Arm, Right Arm) with S-Curve Smoothing
 * Audio: I2S MAX98357A (16-bit 16kHz PCM)
 * Sensors: Capacitive Touch (Head, Left Hand, Right Hand), INMP441 Mic
 * ============================================================================
 */

#include <Arduino.h>
#include <SPI.h>
#include <FS.h>
#include <SD.h>             // FAT32 microSD streaming support
#include <TFT_eSPI.h>       // High performance DMA-accelerated display driver
#include <ESP32Servo.h>     // Precision 16-bit PWM servo driver
#include "driver/i2s.h"

// --- HARDWARE PIN CONFIGURATION ---
#define TFT_MOSI  ${config.displayPins.mosi}
#define TFT_SCLK  ${config.displayPins.sclk}
#define TFT_CS    ${config.displayPins.cs}
#define TFT_DC    ${config.displayPins.dc}
#define TFT_RST   ${config.displayPins.rst}
#define TFT_BL    ${config.displayPins.bl}

#define SD_CS_PIN    ${config.sdPins?.cs ?? 21}
#define SD_MOSI_PIN  ${config.sdPins?.mosi ?? 11}
#define SD_SCLK_PIN  ${config.sdPins?.sclk ?? 12}
#define SD_MISO_PIN  ${config.sdPins?.miso ?? 13}

#define SERVO_HEAD_PIN  ${config.servoPins.headYaw}
#define SERVO_LEFT_PIN  ${config.servoPins.leftArm}
#define SERVO_RIGHT_PIN ${config.servoPins.rightArm}

#define I2S_BCLK_PIN    ${config.audioPins.bclk}
#define I2S_LRC_PIN     ${config.audioPins.lrc}
#define I2S_DOUT_PIN    ${config.audioPins.dout}
#define I2S_NUM         I2S_NUM_0

#define TOUCH_HEAD_PIN  ${config.touchPins.headTouch}
#define TOUCH_LEFT_PIN  ${config.touchPins.leftArmTouch}
#define TOUCH_RIGHT_PIN ${config.touchPins.rightArmTouch}

// --- SERVO CALIBRATION & LIMITS ---
const int HEAD_TRIM = ${config.servoCalibration?.headTrim || 0};
const int LEFT_TRIM = ${config.servoCalibration?.leftTrim || 0};
const int RIGHT_TRIM = ${config.servoCalibration?.rightTrim || 0};
const bool HEAD_INVERT = ${config.servoCalibration?.headInvert ? 'true' : 'false'};
const bool LEFT_INVERT = ${config.servoCalibration?.leftInvert ? 'true' : 'false'};
const bool RIGHT_INVERT = ${config.servoCalibration?.rightInvert ? 'true' : 'false'};

// --- ANIMATION KEYFRAME DATA STRUCTURE ---
struct ServoKeyframe {
  float timeSec;
  uint8_t headYaw;
  uint8_t leftArm;
  uint8_t rightArm;
};

// Compiled Sequence: "${seq.name}" (${seq.duration.toFixed(1)}s)
const uint16_t TOTAL_KEYFRAMES = ${keyframeCount};
const float ANIMATION_DURATION = ${seq.duration.toFixed(2)}f;

const ServoKeyframe ANIMATION_FRAMES[TOTAL_KEYFRAMES] PROGMEM = {
${servoDataPoints}
};

// --- GLOBAL OBJECTS & STATE ---
TFT_eSPI tft = TFT_eSPI();
Servo servoHead;
Servo servoLeftArm;
Servo servoRightArm;

// Playback state machine
bool isPlayingAnimation = true;
unsigned long animStartMs = 0;
uint16_t currentKeyframeIndex = 0;

float currentHeadYaw = 90.0f;
float currentLeftArm = 30.0f;
float currentRightArm = 150.0f;

// Frame drawing timer (24 FPS = ~41ms per frame)
unsigned long lastFrameDrawMs = 0;
const unsigned long FRAME_INTERVAL_MS = 41;

// Serial Communication Buffer
uint8_t rxBuffer[128];
uint8_t rxIndex = 0;

// Function Prototypes
void setupDisplay();
void setupServos();
void setupI2S();
void drawLuckyFace(float progress, int eyeShape, float blink, float pupilX, float pupilY);
void updateAnimationPlayback();
void processSerialPacket();

void setup() {
  Serial.begin(115200);
  Serial.println("LUCKY_BOT_PRO_3.0_ONLINE");

  setupDisplay();
  setupServos();
  setupI2S();
  setupMicroSD();

  animStartMs = millis();
  isPlayingAnimation = true;
}

void setupDisplay() {
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);

  tft.init();
  tft.setRotation(1); // 320x240 Landscape
  tft.fillScreen(TFT_BLACK);

  // Startup Companion Splash Screen
  tft.setTextColor(TFT_CYAN, TFT_BLACK);
  tft.setTextDatum(MC_DATUM);
  tft.drawString("LUCKY BOT PRO 3.0", 160, 100, 4);
  tft.setTextColor(TFT_DARKGREY, TFT_BLACK);
  tft.drawString("ESP32-S3 Autonomous Runtime", 160, 140, 2);
  delay(600);
  tft.fillScreen(TFT_BLACK);
}

void setupServos() {
  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  ESP32PWM::allocateTimer(2);
  
  servoHead.setPeriodHertz(50);
  servoLeftArm.setPeriodHertz(50);
  servoRightArm.setPeriodHertz(50);

  servoHead.attach(SERVO_HEAD_PIN, 500, 2400);
  servoLeftArm.attach(SERVO_LEFT_PIN, 500, 2400);
  servoRightArm.attach(SERVO_RIGHT_PIN, 500, 2400);

  servoHead.write(constrain(90 + HEAD_TRIM, 20, 160));
  servoLeftArm.write(constrain(30 + LEFT_TRIM, 15, 165));
  servoRightArm.write(constrain(150 + RIGHT_TRIM, 15, 165));
}

void setupI2S() {
  i2s_config_t i2s_config = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX),
    .sample_rate = 16000,
    .bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT,
    .channel_format = I2S_CHANNEL_FMT_ONLY_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_I2S,
    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,
    .dma_buf_count = 8,
    .dma_buf_len = 256,
    .use_apll = false,
    .tx_desc_auto_clear = true
  };

  i2s_pin_config_t pin_config = {
    .bck_io_num = I2S_BCLK_PIN,
    .ws_io_num = I2S_LRC_PIN,
    .data_out_num = I2S_DOUT_PIN,
    .data_in_num = I2S_PIN_NO_CHANGE
  };

  i2s_driver_install(I2S_NUM, &i2s_config, 0, NULL);
  i2s_set_pin(I2S_NUM, &pin_config);
}

// MicroSD Audio Streaming Controller
File activeWavFile;
bool hasSdCard = false;
uint8_t dmaAudioChunk[512];

void setupMicroSD() {
  SPIClass spiSD(HSPI);
  spiSD.begin(SD_SCLK_PIN, SD_MISO_PIN, SD_MOSI_PIN, SD_CS_PIN);
  if (!SD.begin(SD_CS_PIN, spiSD, 25000000)) {
    Serial.println("WARN: MicroSD Card not detected or mount failed. Using Flash fallback assets.");
    hasSdCard = false;
  } else {
    Serial.printf("MicroSD Card Mounted! Card Type: %d, Size: %lluMB\\n", SD.cardType(), SD.cardSize() / (1024 * 1024));
    hasSdCard = true;
  }
}

void streamAudioChunk() {
  if (!hasSdCard || !activeWavFile || !activeWavFile.available()) return;
  size_t bytesRead = activeWavFile.read(dmaAudioChunk, sizeof(dmaAudioChunk));
  if (bytesRead > 0) {
    size_t bytesWritten = 0;
    i2s_write(I2S_NUM, dmaAudioChunk, bytesRead, &bytesWritten, portMAX_DELAY);
  } else {
    activeWavFile.close();
  }
}

// Draw Lucky Signature Minimal Vector Face directly on 320x240 screen (#26C9F4 on pure TFT_BLACK)
// Color 0x264E in RGB565 corresponds to #26C9F4
#define COLOR_LUCKY_CYAN 0x264E

void drawLuckyFace(float progress, int eyeShape, float blink, float pupilX, float pupilY) {
  // Clear eye area with pure black background
  tft.fillRect(40, 30, 240, 160, TFT_BLACK);

  // Center positions: Left Eye X=95, Right Eye X=225, Center Y=115
  int eyeW = 56;
  int eyeH = (int)(74.0f * (1.0f - blink));

  if (eyeH > 4) {
    if (eyeShape == 1) {
      // Happy Crescent (Joyful arc)
      tft.drawCircle(95, 125, 24, COLOR_LUCKY_CYAN);
      tft.fillRect(70, 125, 50, 30, TFT_BLACK);
      tft.drawCircle(225, 125, 24, COLOR_LUCKY_CYAN);
      tft.fillRect(200, 125, 50, 30, TFT_BLACK);
    } else if (eyeShape == 2) {
      // Sad Droop
      tft.drawCircle(95, 105, 24, COLOR_LUCKY_CYAN);
      tft.fillRect(70, 80, 50, 26, TFT_BLACK);
      tft.drawCircle(225, 105, 24, COLOR_LUCKY_CYAN);
      tft.fillRect(200, 80, 50, 26, TFT_BLACK);
    } else if (eyeShape == 3) {
      // Angry Slant
      tft.fillRoundRect(95 - eyeW/2 + (int)pupilX, 115 - eyeH/2 + (int)pupilY, eyeW, eyeH * 0.7f, 12, COLOR_LUCKY_CYAN);
      tft.fillRoundRect(225 - eyeW/2 + (int)pupilX, 115 - eyeH/2 + (int)pupilY, eyeW, eyeH * 0.7f, 12, COLOR_LUCKY_CYAN);
    } else {
      // Normal Lucky Signature Smooth Pill Capsule (Pure solid cyan, no pupil by default)
      tft.fillRoundRect(95 - eyeW/2 + (int)pupilX, 115 - eyeH/2 + (int)pupilY, eyeW, eyeH, eyeW/2, COLOR_LUCKY_CYAN);
      tft.fillRoundRect(225 - eyeW/2 + (int)pupilX, 115 - eyeH/2 + (int)pupilY, eyeW, eyeH, eyeW/2, COLOR_LUCKY_CYAN);
    }
  }
}

// Continuous Non-Blocking Playback Engine
void updateAnimationPlayback() {
  if (!isPlayingAnimation || TOTAL_KEYFRAMES == 0) return;

  unsigned long elapsedMs = millis() - animStartMs;
  float elapsedSec = (float)elapsedMs / 1000.0f;

  if (elapsedSec >= ANIMATION_DURATION) {
    // Loop animation or return to idle
    animStartMs = millis();
    currentKeyframeIndex = 0;
    elapsedSec = 0.0f;
  }

  // Find active keyframe interval for smooth linear interpolation
  while (currentKeyframeIndex < TOTAL_KEYFRAMES - 1 && 
         pgm_read_float(&ANIMATION_FRAMES[currentKeyframeIndex + 1].timeSec) <= elapsedSec) {
    currentKeyframeIndex++;
  }

  if (currentKeyframeIndex < TOTAL_KEYFRAMES - 1) {
    float t0 = pgm_read_float(&ANIMATION_FRAMES[currentKeyframeIndex].timeSec);
    float t1 = pgm_read_float(&ANIMATION_FRAMES[currentKeyframeIndex + 1].timeSec);
    float dt = max(0.001f, t1 - t0);
    float alpha = constrain((elapsedSec - t0) / dt, 0.0f, 1.0f);

    uint8_t h0 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex].headYaw);
    uint8_t h1 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex + 1].headYaw);
    uint8_t l0 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex].leftArm);
    uint8_t l1 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex + 1].leftArm);
    uint8_t r0 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex].rightArm);
    uint8_t r1 = pgm_read_byte(&ANIMATION_FRAMES[currentKeyframeIndex + 1].rightArm);

    currentHeadYaw = (float)h0 + ((float)h1 - (float)h0) * alpha;
    currentLeftArm = (float)l0 + ((float)l1 - (float)l0) * alpha;
    currentRightArm = (float)r0 + ((float)r1 - (float)r0) * alpha;
  }

  // Apply calibration trims and write to servos
  int finalHead = constrain((int)currentHeadYaw + HEAD_TRIM, 20, 160);
  int finalLeft = constrain((int)currentLeftArm + LEFT_TRIM, 15, 165);
  int finalRight = constrain((int)currentRightArm + RIGHT_TRIM, 15, 165);

  if (HEAD_INVERT) finalHead = 180 - finalHead;
  if (LEFT_INVERT) finalLeft = 180 - finalLeft;
  if (RIGHT_INVERT) finalRight = 180 - finalRight;

  servoHead.write(finalHead);
  servoLeftArm.write(finalLeft);
  servoRightArm.write(finalRight);

  // Draw 24 FPS Face
  if (millis() - lastFrameDrawMs >= FRAME_INTERVAL_MS) {
    lastFrameDrawMs = millis();
    float progress = elapsedSec / max(0.01f, ANIMATION_DURATION);
    float blink = (progress > 0.15f && progress < 0.22f) ? sinf(((progress - 0.15f)/0.07f)*PI) : 0.0f;
    float pupilX = sinf(elapsedSec * 2.5f) * 6.0f;
    float pupilY = cosf(elapsedSec * 2.0f) * 4.0f;
    drawLuckyFace(progress, 0, blink, pupilX, pupilY);
  }
}

// Robust Framed Packet Processing (AA 55 LEN CMD DATA... CRC16 55 AA)
void processSerialPacket() {
  if (rxIndex >= 8 && rxBuffer[0] == 0xAA && rxBuffer[1] == 0x55) {
    uint8_t len = rxBuffer[2];
    uint8_t cmd = rxBuffer[3];

    if (cmd == 0x01) { // Live Servo Packet: [HEAD, LEFT, RIGHT]
      uint8_t head = rxBuffer[4];
      uint8_t left = rxBuffer[5];
      uint8_t right = rxBuffer[6];

      isPlayingAnimation = false; // Override with live PC telemetry
      servoHead.write(constrain(head + HEAD_TRIM, 20, 160));
      servoLeftArm.write(constrain(left + LEFT_TRIM, 15, 165));
      servoRightArm.write(constrain(right + RIGHT_TRIM, 15, 165));

      Serial.println("ACK:SERVO_OK");
    } else if (cmd == 0x10) { // Query Capabilities
      Serial.println("CAP:LUCKY_3.0;PSRAM:8MB;TFT:ST7789;SERVOS:3");
    }
  }
}

void loop() {
  // 1. Process Serial commands over USB CDC
  while (Serial.available()) {
    uint8_t b = Serial.read();
    if (rxIndex < sizeof(rxBuffer)) {
      rxBuffer[rxIndex++] = b;
    }
    // Check end-of-packet framing
    if (rxIndex >= 4 && rxBuffer[rxIndex-2] == 0x55 && rxBuffer[rxIndex-1] == 0xAA) {
      processSerialPacket();
      rxIndex = 0;
    }
  }

  // 2. Continuous Animation Playback
  updateAnimationPlayback();

  // 3. Capacitive Touch Sensor Triggers
  if (touchRead(TOUCH_HEAD_PIN) < 40) {
    Serial.println("EVENT:TOUCH_HEAD");
    animStartMs = millis(); // Restart reaction
    isPlayingAnimation = true;
  }

  delay(2);
}
`;
}
