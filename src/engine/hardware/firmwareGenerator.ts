import { HardwareConfig, AnimationSequence } from '../../types';

export function generateArduinoSketch(config: HardwareConfig, activeSequence?: AnimationSequence): string {
  return `/**
 * ============================================================================
 * LUCKY BOT ANIMATION STUDIO PRO 2.0 — ESP32-S3 FIRMWARE
 * Target MCU: ${config.mcu} (16MB Flash, 8MB PSRAM)
 * Display: 320x240 Landscape TFT (${config.displayController})
 * Servos: 3x SG90 (Head Yaw, Left Arm, Right Arm)
 * Audio: I2S MAX98357A (16-bit 16kHz PCM)
 * ============================================================================
 */

#include <Arduino.h>
#include <SPI.h>
#include <TFT_eSPI.h>       // Fast DMA-accelerated display library
#include <ESP32Servo.h>     // High-precision ESP32 PWM servo library
#include "driver/i2s.h"

// --- HARDWARE PIN CONFIGURATION ---
// 320x240 TFT Display Pins
#define TFT_MOSI  ${config.displayPins.mosi}
#define TFT_SCLK  ${config.displayPins.sclk}
#define TFT_CS    ${config.displayPins.cs}
#define TFT_DC    ${config.displayPins.dc}
#define TFT_RST   ${config.displayPins.rst}
#define TFT_BL    ${config.displayPins.bl}

// Servo Pins (PWM LEDC Channels)
#define SERVO_HEAD_PIN  ${config.servoPins.headYaw}
#define SERVO_LEFT_PIN  ${config.servoPins.leftArm}
#define SERVO_RIGHT_PIN ${config.servoPins.rightArm}

// I2S Audio Pins (MAX98357A)
#define I2S_BCLK_PIN    ${config.audioPins.bclk}
#define I2S_LRC_PIN     ${config.audioPins.lrc}
#define I2S_DOUT_PIN    ${config.audioPins.dout}
#define I2S_NUM         I2S_NUM_0

// Touch Pins
#define TOUCH_HEAD_PIN  ${config.touchPins.headTouch}
#define TOUCH_LEFT_PIN  ${config.touchPins.leftArmTouch}
#define TOUCH_RIGHT_PIN ${config.touchPins.rightArmTouch}

// --- GLOBAL OBJECTS ---
TFT_eSPI tft = TFT_eSPI();
Servo servoHead;
Servo servoLeftArm;
Servo servoRightArm;

// Global Robot State
volatile int currentHeadYaw = 90;
volatile int currentLeftArm = 30;
volatile int currentRightArm = 150;

// Serial Protocol Buffer
uint8_t rxBuffer[64];
uint8_t rxIndex = 0;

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

  // Home positions
  servoHead.write(currentHeadYaw);
  servoLeftArm.write(currentLeftArm);
  servoRightArm.write(currentRightArm);
}

void setupDisplay() {
  pinMode(TFT_BL, OUTPUT);
  digitalWrite(TFT_BL, HIGH);

  tft.init();
  tft.setRotation(1); // 320x240 landscape
  tft.fillScreen(TFT_BLACK);

  // Splash Screen
  tft.setTextColor(TFT_CYAN, TFT_BLACK);
  tft.setTextDatum(MC_DATUM);
  tft.drawString("LUCKY BOT PRO 2.0", 160, 100, 4);
  tft.setTextColor(TFT_DARKGREY, TFT_BLACK);
  tft.drawString("ESP32-S3 Online & Ready", 160, 140, 2);
}

void setup() {
  Serial.begin(115200);
  Serial.println("LUCKY_BOT_INIT_OK");

  setupDisplay();
  setupServos();
  setupI2S();

  delay(500);
  tft.fillScreen(TFT_BLACK);
}

void processSerialPacket() {
  if (rxIndex >= 9 && rxBuffer[0] == 0xAA && rxBuffer[1] == 0x55) {
    uint8_t cmd = rxBuffer[2];
    if (cmd == 0x01) { // Live Servo Packet
      uint8_t head = rxBuffer[3];
      uint8_t left = rxBuffer[4];
      uint8_t right = rxBuffer[5];
      uint8_t checksum = rxBuffer[6];

      if (((head + left + right) & 0xFF) == checksum) {
        currentHeadYaw = constrain(head, 20, 160);
        currentLeftArm = constrain(left, 15, 165);
        currentRightArm = constrain(right, 15, 165);

        servoHead.write(currentHeadYaw);
        servoLeftArm.write(currentLeftArm);
        servoRightArm.write(currentRightArm);
      }
    }
  }
}

void loop() {
  // Read Serial Commands from Lucky Bot Studio over Web Serial
  while (Serial.available()) {
    uint8_t b = Serial.read();
    if (rxIndex < sizeof(rxBuffer)) {
      rxBuffer[rxIndex++] = b;
    }
    if (b == 0x0A) { // End of packet
      processSerialPacket();
      rxIndex = 0;
    }
  }

  // Capacitive Touch Interaction
  if (touchRead(TOUCH_HEAD_PIN) < 40) {
    Serial.println("EVENT:TOUCH_HEAD");
    // Play happy reaction...
  }

  delay(5);
}
`;
}
