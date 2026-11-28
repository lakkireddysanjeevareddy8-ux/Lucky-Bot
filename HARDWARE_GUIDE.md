# Lucky Bot — Hardware & Pinout Guide

## 1. ESP32-S3 Pin Configuration (Default Profile)

### 320×240 SPI TFT Display (ST7789 / ILI9341)
| Signal | ESP32-S3 GPIO | Description |
|---|---|---|
| **MOSI (SDA)** | GPIO 11 | SPI Data Out |
| **SCLK (SCK)** | GPIO 12 | SPI Clock |
| **CS** | GPIO 10 | Chip Select |
| **DC** | GPIO 9 | Data / Command |
| **RST** | GPIO 14 | Reset |
| **BL (LED)** | GPIO 13 | Backlight PWM control |
| **VCC** | 3.3V | Logic Power |
| **GND** | GND | Ground |

### SG90 Servo Actuators (PWM 50Hz)
| Joint | ESP32-S3 GPIO | Motion Range | Neutral |
|---|---|---|---|
| **Head Yaw** | GPIO 4 | 20° to 160° | 90° (Center) |
| **Left Arm Pitch** | GPIO 5 | 15° to 165° | 30° (Down) |
| **Right Arm Pitch** | GPIO 6 | 15° to 165° | 150° (Down) |

> **Power Caution**: Power all 3 servos from an external 5V 2A power supply (e.g., USB 5V rail). Connect all GND pins together (common ground). Do not power servos directly from the ESP32 3.3V LDO regulator.

### MAX98357A I2S Audio Amplifier (16kHz 16-Bit Mono)
| Signal | ESP32-S3 GPIO | Description |
|---|---|---|
| **BCLK** | GPIO 15 | Bit Clock |
| **LRC (WS)** | GPIO 16 | Word Select (Left/Right Clock) |
| **DOUT (DIN)** | GPIO 17 | I2S Data Stream |
| **GAIN** | GND | Default 9dB gain (clean for 4Ω 3W speaker) |
| **SD_MODE** | 3.3V or Float | Left channel only mode |
| **VIN** | 5V | Clean 5V amplifier power |
| **GND** | GND | Common ground |

### Capacitive Touch Inputs
| Electrode Location | ESP32-S3 GPIO | Trigger Threshold |
|---|---|---|
| **Head Petting Pad** | GPIO 1 (Touch 1) | < 40 reading |
| **Left Hand Hold** | GPIO 2 (Touch 2) | < 40 reading |
| **Right Hand Hold** | GPIO 3 (Touch 3) | < 40 reading |

---

## 2. Flashing Instructions (Arduino IDE)

1. Open Arduino IDE 2.x.
2. Select Board: **ESP32S3 Dev Module**.
3. Board Settings:
   - **Flash Size**: 16MB (128Mb)
   - **PSRAM**: OPI PSRAM
   - **USB CDC On Boot**: Enabled
   - **Partition Scheme**: 16M Flash (3MB APP / 9.9MB FATFS or SPIFFS)
4. Install Libraries via Arduino Library Manager:
   - `TFT_eSPI` by Bodmer
   - `ESP32Servo` by Kevin Harrington
5. Configure `User_Setup.h` in TFT_eSPI to match the GPIO pinout above.
6. Connect ESP32-S3 via USB-C cable and click **Upload**.
