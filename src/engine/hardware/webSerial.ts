export class WebSerialManager {
  private port: any = null;
  private writer: any = null;
  private reader: any = null;
  private isConnected: boolean = false;
  private onDataCallback: ((data: string) => void) | null = null;

  public isSupported(): boolean {
    return 'serial' in navigator;
  }

  public async connect(baudRate: number = 115200): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera.');
    }

    try {
      this.port = await (navigator as any).serial.requestPort();
      await this.port.open({ baudRate });
      this.writer = this.port.writable.getWriter();
      this.isConnected = true;
      this.startReading();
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
    }
  }

  public async sendServoPositions(headYaw: number, leftArm: number, rightArm: number): Promise<void> {
    if (!this.isConnected || !this.writer) return;

    // Packet format: [0xAA, 0x55, CMD_SERVO(0x01), HEAD, LEFT, RIGHT, CHECKSUM, 0x0D, 0x0A]
    const packet = new Uint8Array([
      0xAA,
      0x55,
      0x01,
      Math.round(headYaw) & 0xFF,
      Math.round(leftArm) & 0xFF,
      Math.round(rightArm) & 0xFF,
      (headYaw + leftArm + rightArm) & 0xFF,
      0x0D,
      0x0A
    ]);

    try {
      await this.writer.write(packet);
    } catch (e) {
      console.warn('Failed to send servo packet:', e);
    }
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
    const readableStreamClosed = this.port.readable.pipeTo(decoder.writable);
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
}

export const webSerial = new WebSerialManager();
