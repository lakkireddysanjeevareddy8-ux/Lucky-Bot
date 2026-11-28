import { FacialFrame, EyeParams, MouthParams, AccessoryParams, EmotionType, VisualStyleType } from '../../types';
import { ParsedPromptResult } from './promptParser';

export function getStyleColor(style: VisualStyleType): { primary: string; secondary: string; glow: string; background: string } {
  switch (style) {
    case 'cyberpunk_cyan':
      return { primary: '#00f0ff', secondary: '#7000ff', glow: 'rgba(0, 240, 255, 0.6)', background: '#05070d' };
    case 'retro_amber':
      return { primary: '#ffaa00', secondary: '#ff5500', glow: 'rgba(255, 170, 0, 0.6)', background: '#0f0a02' };
    case 'kawaii_pastel':
      return { primary: '#ff77aa', secondary: '#77e8ff', glow: 'rgba(255, 119, 170, 0.6)', background: '#0d0612' };
    case 'monochrome_matrix':
      return { primary: '#00ff66', secondary: '#008833', glow: 'rgba(0, 255, 102, 0.6)', background: '#020f05' };
    case 'emerald_synth':
      return { primary: '#00f2fe', secondary: '#4facfe', glow: 'rgba(0, 242, 254, 0.6)', background: '#040b14' };
    default:
      return { primary: '#00f0ff', secondary: '#7000ff', glow: 'rgba(0, 240, 255, 0.6)', background: '#05070d' };
  }
}

export function generateFacialAnimation(parsed: ParsedPromptResult): FacialFrame[] {
  const { emotion, duration, visualStyle, detectedActions } = parsed;
  const fps = 24;
  const totalFrames = Math.round(duration * fps);
  const frames: FacialFrame[] = [];
  const styleColor = getStyleColor(visualStyle).primary;

  for (let i = 0; i <= totalFrames; i++) {
    const time = i / fps;
    const progress = time / duration; // 0.0 to 1.0

    // Natural blink at ~15% and ~85% duration
    const isBlinking = (progress > 0.12 && progress < 0.20) || (progress > 0.82 && progress < 0.88);
    const blinkAmount = isBlinking ? Math.sin(((progress - 0.12) / 0.08) * Math.PI) : 0;

    // Organic pupil saccade micro-motion
    const saccadeX = Math.sin(time * 3.5) * 4;
    const saccadeY = Math.cos(time * 2.8) * 3;

    // Base eye parameters
    let eyeShape: EyeParams['shape'] = 'normal';
    let eyelidTop = Math.min(1, Math.max(0, blinkAmount));
    let eyelidBottom = 0;
    let eyelidAngle = 0;
    let eyeScaleY = 1.0;
    let pupilSize = 10;
    let mouthType: MouthParams['type'] = 'smile';
    let mouthCurve = 0.5;
    let mouthHeight = 12;
    let blush = false;
    let teardrop = false;
    let sweatdrop = false;

    // Apply Emotion specifics
    switch (emotion) {
      case 'happy':
      case 'celebrating':
        blush = true;
        eyelidBottom = 0.35; // friendly squint
        mouthType = 'smile';
        mouthCurve = 0.85 + Math.sin(time * 8) * 0.1;
        break;

      case 'excited':
        blush = true;
        eyeShape = detectedActions.heartEyes ? 'heart' : 'normal';
        eyeScaleY = 1.15 + Math.sin(time * 12) * 0.1;
        mouthType = 'open_smile';
        mouthHeight = 22 + Math.sin(time * 10) * 4;
        break;

      case 'surprised':
      case 'scared':
        eyeScaleY = 1.35;
        pupilSize = 6; // dilated/contracted
        mouthType = 'o_mouth';
        mouthHeight = 26;
        sweatdrop = emotion === 'scared';
        break;

      case 'sad':
        eyelidTop = 0.45;
        eyelidAngle = -16; // sad slant
        mouthType = 'frown';
        mouthCurve = -0.7;
        teardrop = true;
        break;

      case 'angry':
        eyelidTop = 0.5;
        eyelidAngle = 22; // angry inward slant
        mouthType = 'zigzag';
        mouthCurve = -0.4;
        break;

      case 'sleepy':
        eyelidTop = 0.75 + Math.sin(time * 2) * 0.1;
        mouthType = 'line';
        mouthCurve = 0;
        break;

      case 'dizzy':
        eyeShape = 'spiral';
        mouthType = 'wavy';
        mouthCurve = Math.sin(time * 10);
        sweatdrop = true;
        break;

      case 'love':
        eyeShape = 'heart';
        blush = true;
        mouthType = 'cat_3';
        mouthCurve = 0.8;
        break;

      case 'thinking':
        eyelidAngle = 10;
        mouthType = 'line';
        mouthCurve = 0.1;
        break;

      case 'sassy':
        eyelidAngle = 12;
        mouthType = 'cat_3';
        mouthCurve = 0.7;
        break;

      default:
        mouthType = 'smile';
        mouthCurve = 0.4;
        break;
    }

    if (detectedActions.heartEyes) eyeShape = 'heart';
    if (detectedActions.spiralEyes) eyeShape = 'spiral';

    const leftEye: EyeParams = {
      x: -65 + (emotion === 'curious' ? 8 : 0),
      y: 0,
      width: 54,
      height: 72 * eyeScaleY,
      pupilX: saccadeX + (emotion === 'curious' ? 10 : 0),
      pupilY: saccadeY,
      pupilSize,
      eyelidTop,
      eyelidBottom,
      eyelidAngle: -eyelidAngle,
      glowIntensity: 0.8 + Math.sin(time * 4) * 0.2,
      shape: eyeShape,
      color: styleColor
    };

    const rightEye: EyeParams = {
      x: 65 + (emotion === 'curious' ? 8 : 0),
      y: 0,
      width: 54,
      height: 72 * eyeScaleY,
      pupilX: saccadeX + (emotion === 'curious' ? 10 : 0),
      pupilY: saccadeY,
      pupilSize,
      eyelidTop: emotion === 'sassy' && progress > 0.3 && progress < 0.7 ? 0.95 : eyelidTop, // playful wink
      eyelidBottom,
      eyelidAngle: eyelidAngle,
      glowIntensity: 0.8 + Math.sin(time * 4) * 0.2,
      shape: eyeShape,
      color: styleColor
    };

    const mouth: MouthParams = {
      type: mouthType,
      width: 44,
      height: mouthHeight,
      y: 45,
      curve: mouthCurve
    };

    const accessories: AccessoryParams = {
      blush,
      blushIntensity: blush ? 0.75 : 0,
      sweatDrop: sweatdrop,
      tearDrop: teardrop,
      sparkles: emotion === 'excited' || emotion === 'celebrating',
      questionMark: emotion === 'curious',
      exclamationMark: emotion === 'surprised',
      heartOverlay: emotion === 'love'
    };

    frames.push({
      time,
      leftEye,
      rightEye,
      mouth,
      accessories
    });
  }

  return frames;
}

// Canvas 2D Renderer for 320x240 Screen
export function renderLuckyFace(
  ctx: CanvasRenderingContext2D,
  frame: FacialFrame,
  width: number = 320,
  height: number = 240,
  visualStyle: VisualStyleType = 'cyberpunk_cyan'
) {
  const colors = getStyleColor(visualStyle);
  const centerX = width / 2;
  const centerY = height / 2 - 10;

  // Clear background
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);

  // Subtle OLED subtle scanline background grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw Eyes
  drawEye(ctx, frame.leftEye, centerX + frame.leftEye.x, centerY + frame.leftEye.y, colors);
  drawEye(ctx, frame.rightEye, centerX + frame.rightEye.x, centerY + frame.rightEye.y, colors);

  // Draw Mouth
  drawMouth(ctx, frame.mouth, centerX, centerY + frame.mouth.y, colors);

  // Draw Accessories
  if (frame.accessories.blush) {
    drawBlush(ctx, centerX - 95, centerY + 28, frame.accessories.blushIntensity, colors);
    drawBlush(ctx, centerX + 95, centerY + 28, frame.accessories.blushIntensity, colors);
  }

  if (frame.accessories.tearDrop) {
    drawTearDrop(ctx, centerX - 55, centerY + 38, colors);
  }

  if (frame.accessories.sweatDrop) {
    drawSweatDrop(ctx, centerX + 105, centerY - 45, colors);
  }

  if (frame.accessories.questionMark) {
    drawIndicator(ctx, '?', centerX + 115, centerY - 35, colors);
  } else if (frame.accessories.exclamationMark) {
    drawIndicator(ctx, '!', centerX + 115, centerY - 35, colors);
  }
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  eye: EyeParams,
  x: number,
  y: number,
  colors: { primary: string; secondary: string; glow: string }
) {
  ctx.save();
  ctx.translate(x, y);

  if (eye.shape === 'heart') {
    drawHeartEye(ctx, eye, colors);
    ctx.restore();
    return;
  }

  if (eye.shape === 'spiral') {
    drawSpiralEye(ctx, eye, colors);
    ctx.restore();
    return;
  }

  // Normal rounded rectangle / capsule eye with clipping for eyelids
  ctx.save();
  ctx.beginPath();
  const radius = eye.width / 2;
  ctx.roundRect(-eye.width / 2, -eye.height / 2, eye.width, eye.height, [radius]);
  ctx.clip();

  // Eye Sclera / Base Fill
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 15;
  ctx.fillStyle = colors.primary;
  ctx.fill();

  // Inner Pupil
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(eye.pupilX - 6, eye.pupilY - 10, eye.pupilSize * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Dark core pupil
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.arc(eye.pupilX + 3, eye.pupilY + 3, eye.pupilSize * 0.7, 0, Math.PI * 2);
  ctx.fill();

  // Top Eyelid (Closes down)
  if (eye.eyelidTop > 0) {
    ctx.save();
    ctx.rotate((eye.eyelidAngle * Math.PI) / 180);
    ctx.fillStyle = '#05070d';
    const topHeight = eye.height * eye.eyelidTop;
    ctx.fillRect(-eye.width, -eye.height / 2 - 5, eye.width * 2, topHeight);
    // Eyelid crease line
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-eye.width / 2, -eye.height / 2 + topHeight);
    ctx.lineTo(eye.width / 2, -eye.height / 2 + topHeight);
    ctx.stroke();
    ctx.restore();
  }

  // Bottom Eyelid (Squints up)
  if (eye.eyelidBottom > 0) {
    ctx.fillStyle = '#05070d';
    const bottomHeight = eye.height * eye.eyelidBottom;
    ctx.fillRect(-eye.width / 2 - 5, eye.height / 2 - bottomHeight, eye.width + 10, bottomHeight + 10);
    // Crease
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-eye.width / 2, eye.height / 2 - bottomHeight);
    ctx.lineTo(eye.width / 2, eye.height / 2 - bottomHeight);
    ctx.stroke();
  }

  ctx.restore(); // restore clip
  ctx.restore(); // restore translate
}

function drawHeartEye(
  ctx: CanvasRenderingContext2D,
  eye: EyeParams,
  colors: { primary: string; glow: string }
) {
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  const d = eye.width * 0.45;
  ctx.moveTo(0, d * 0.8);
  ctx.bezierCurveTo(-d * 1.5, -d * 0.4, -d * 0.8, -d * 1.6, 0, -d * 0.8);
  ctx.bezierCurveTo(d * 0.8, -d * 1.6, d * 1.5, -d * 0.4, 0, d * 0.8);
  ctx.fill();

  // Highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-d * 0.4, -d * 0.5, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpiralEye(
  ctx: CanvasRenderingContext2D,
  eye: EyeParams,
  colors: { primary: string; glow: string }
) {
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 6; a += 0.1) {
    const r = (a / (Math.PI * 6)) * (eye.width * 0.45);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  mouth: MouthParams,
  x: number,
  y: number,
  colors: { primary: string; glow: string }
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 10;

  if (mouth.type === 'smile') {
    ctx.beginPath();
    ctx.arc(0, -mouth.height * 0.4, mouth.width / 2, 0.2 * Math.PI, 0.8 * Math.PI, false);
    ctx.stroke();
  } else if (mouth.type === 'open_smile') {
    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.arc(0, -mouth.height * 0.2, mouth.width / 2, 0.15 * Math.PI, 0.85 * Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouth.type === 'frown') {
    ctx.beginPath();
    ctx.arc(0, mouth.height * 0.8, mouth.width / 2, 1.2 * Math.PI, 1.8 * Math.PI, false);
    ctx.stroke();
  } else if (mouth.type === 'o_mouth') {
    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.ellipse(0, 0, mouth.width * 0.3, mouth.height * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mouth.type === 'cat_3') {
    ctx.beginPath();
    ctx.arc(-mouth.width * 0.22, 0, mouth.width * 0.22, 0.1 * Math.PI, 0.9 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mouth.width * 0.22, 0, mouth.width * 0.22, 0.1 * Math.PI, 0.9 * Math.PI, false);
    ctx.stroke();
  } else if (mouth.type === 'zigzag') {
    ctx.beginPath();
    ctx.moveTo(-mouth.width / 2, 0);
    ctx.lineTo(-mouth.width * 0.2, -6);
    ctx.lineTo(0, 6);
    ctx.lineTo(mouth.width * 0.2, -6);
    ctx.lineTo(mouth.width / 2, 0);
    ctx.stroke();
  } else {
    // Line
    ctx.beginPath();
    ctx.moveTo(-mouth.width / 2, 0);
    ctx.lineTo(mouth.width / 2, 0);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBlush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number,
  colors: { primary: string; secondary: string }
) {
  ctx.save();
  ctx.fillStyle = `rgba(255, 60, 140, ${intensity * 0.5})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTearDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  colors: { primary: string }
) {
  ctx.save();
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSweatDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  colors: { primary: string }
) {
  ctx.save();
  ctx.fillStyle = '#00f0ff';
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIndicator(
  ctx: CanvasRenderingContext2D,
  char: string,
  x: number,
  y: number,
  colors: { primary: string }
) {
  ctx.save();
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillStyle = colors.primary;
  ctx.shadowColor = colors.primary;
  ctx.shadowBlur = 10;
  ctx.fillText(char, x, y);
  ctx.restore();
}
