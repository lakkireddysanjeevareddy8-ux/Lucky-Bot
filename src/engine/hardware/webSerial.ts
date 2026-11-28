export interface HardwareCapabilities {
  firmwareVersion: string;
  psramAvailableKB: number;
  displayDetected: boolean;
  servosReady: boolean;
}

export class WebSerialManager {
  private port: any = null;
  private writer: any = null;
  private reader: any = null;
  private isConnected: boolean = false;
  private onDataCallback: ((data: string) => void) | null = null;
  private capabilities: HardwareCapabilities | null = null;

  public isSupported(): boolean {
    return 'serial' in navigator;
  }

  public async connect(baudRate: number = 115200): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Web Serial API is not supported in this browser. Please use Google Chrome, Microsoft Edge, or Opera.');
    }

    try {
      this.port = await (navigator as any).serial.requestPort();
      await this.port.open({ baudRate });
      this.writer = this.port.writable.getWriter();
      this.isConnected = true;
      this.startReading();

      // Query hardware capabilities upon connection
      setTimeout(() => this.queryCapabilities(), 400);

      return true;
    } catch (err: any) {
      console.error('Serial connection error:', err);
      this.isConnected = false;
      throw err;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      if (this.reader) {
        await this.reader.cancel();
        this.reader = null;
      }
      if (this.writer) {
        await this.writer.close();
        this.writer = null;
      }
      if (this.port) {
        await this.port.close();
        this.port = null;
      }
    } finally {
      this.isConnected = false;
      this.capabilities = null;
    }
  }

  // Sends structured framed packet: [0xAA, 0x55, LEN, CMD, PAYLOAD..., CRC_L, CRC_H, 0x55, 0xAA]
  private async sendFramedPacket(cmd: number, payload: number[]): Promise<void> {
    if (!this.isConnected || !this.writer) return;

    const len = payload.length;
    let crc = cmd + len;
    for (let i = 0; i < len; i++) {
      crc = (crc + (payload[i] & 0xFF)) & 0xFFFF;
    }

    const packet = new Uint8Array([
      0xAA,
      0x55,
      len & 0xFF,
      cmd & 0xFF,
      ...payload.map(b => b & 0xFF),
      crc & 0xFF,
      (crc >> 8) & 0xFF,
      0x55,
      0xAA
    ]);

    try {
      await this.writer.write(packet);
    } catch (e) {
      console.warn('Failed to write framed serial packet:', e);
    }
  }

  public async sendServoPositions(headYaw: number, leftArm: number, rightArm: number): Promise<void> {
    // CMD 0x01: Live Servo Packet
    const h = Math.round(Math.max(20, Math.min(160, headYaw)));
    const l = Math.round(Math.max(15, Math.min(165, leftArm)));
    const r = Math.round(Math.max(15, Math.min(165, rightArm)));
    await this.sendFramedPacket(0x01, [h, l, r]);
  }

  public async queryCapabilities(): Promise<void> {
    // CMD 0x10: Query Hardware Info
    await this.sendFramedPacket(0x10, []);
  }

  public async runDisplayTest(pattern: 'red' | 'green' | 'blue' | 'color_bars' | 'grid'): Promise<void> {
    // CMD 0x20: Display Test
    const pCode = pattern === 'red' ? 1 : pattern === 'green' ? 2 : pattern === 'blue' ? 3 : pattern === 'color_bars' ? 4 : 5;
    await this.sendFramedPacket(0x20, [pCode]);
  }

  public async runSpeakerTest(freqHz: number = 880): Promise<void> {
    // CMD 0x21: Audio Tone Test
    const fLow = freqHz & 0xFF;
    const fHigh = (freqHz >> 8) & 0xFF;
    await this.sendFramedPacket(0x21, [fLow, fHigh]);
  }

  public async runServoTestSweep(servoId: 'head' | 'left' | 'right' | 'all'): Promise<void> {
    // CMD 0x23: Individual Servo Test Sweep
    const sCode = servoId === 'head' ? 1 : servoId === 'left' ? 2 : servoId === 'right' ? 3 : 4;
    await this.sendFramedPacket(0x23, [sCode]);
  }

  public async sendCommand(cmd: string): Promise<void> {
    if (!this.isConnected || !this.writer) return;
    const encoder = new TextEncoder();
    await this.writer.write(encoder.encode(cmd + '\n'));
  }

  public onData(cb: (data: string) => void) {
    this.onDataCallback = cb;
  }

  private async startReading() {
    const decoder = new TextDecoderStream();
    if (!this.port || !this.port.readable) return;
    this.port.readable.pipeTo(decoder.writable);
    this.reader = decoder.readable.getReader();

    try {
      while (true) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value && this.onDataCallback) {
          this.onDataCallback(value);
        }
      }
    } catch (error) {
      console.warn('Serial read loop ended:', error);
    }
  }

  public getConnected(): boolean {
    return this.isConnected;
  }

  public getCapabilities(): HardwareCapabilities | null {
    return this.capabilities;
  }
}

export const webSerial = new WebSerialManager();
