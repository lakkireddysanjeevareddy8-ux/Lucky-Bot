import { 
  FacialFrame, 
  EyeParams, 
  MouthParams, 
  AccessoryParams, 
  EyebrowParams,
  ObjectKeyframe,
  VfxKeyframe,
  VisualStyleType 
} from '../../types';

export function getStyleColor(style: VisualStyleType): { primary: string; secondary: string; glow: string; background: string; isCartoon: boolean; isMinimalSignature: boolean } {
  switch (style) {
    case 'lucky_signature':
      // The authentic Lucky Bot signature aesthetic: Pure OLED black background with solid cyan-blue eyes
      return { primary: '#26C9F4', secondary: '#1AA8D4', glow: 'rgba(38, 201, 244, 0.0)', background: '#000000', isCartoon: false, isMinimalSignature: true };
    case 'cyberpunk_cyan':
      return { primary: '#00f0ff', secondary: '#7000ff', glow: 'rgba(0, 240, 255, 0.6)', background: '#05070d', isCartoon: false, isMinimalSignature: false };
    case 'retro_amber':
      return { primary: '#ffaa00', secondary: '#ff5500', glow: 'rgba(255, 170, 0, 0.6)', background: '#0f0a02', isCartoon: false, isMinimalSignature: false };
    case 'kawaii_pastel':
      return { primary: '#ff77aa', secondary: '#77e8ff', glow: 'rgba(255, 119, 170, 0.6)', background: '#0d0612', isCartoon: false, isMinimalSignature: false };
    case 'monochrome_matrix':
      return { primary: '#00ff66', secondary: '#008833', glow: 'rgba(0, 255, 102, 0.6)', background: '#020f05', isCartoon: false, isMinimalSignature: false };
    case 'emerald_synth':
      return { primary: '#00f2fe', secondary: '#4facfe', glow: 'rgba(0, 242, 254, 0.6)', background: '#040b14', isCartoon: false, isMinimalSignature: false };
    case 'cartoon_vibrant':
      return { primary: '#ffffff', secondary: '#38bdf8', glow: 'rgba(56, 189, 248, 0.4)', background: '#090e1a', isCartoon: true, isMinimalSignature: false };
    case 'minimal_oled':
      return { primary: '#f8fafc', secondary: '#94a3b8', glow: 'rgba(248, 250, 252, 0.2)', background: '#000000', isCartoon: false, isMinimalSignature: false };
    default:
      return { primary: '#26C9F4', secondary: '#1AA8D4', glow: 'rgba(38, 201, 244, 0.0)', background: '#000000', isCartoon: false, isMinimalSignature: true };
  }
}

// 320x240 Complete Canvas 2D Character & Screen Renderer
export function renderLuckyFace(
  ctx: CanvasRenderingContext2D,
  frame: FacialFrame,
  width: number = 320,
  height: number = 240,
  visualStyle: VisualStyleType = 'lucky_signature'
) {
  const colors = getStyleColor(visualStyle);
  const centerX = width / 2;
  const centerY = height / 2 - 8;

  ctx.save();

  // Screen shake effect if active
  if (frame.accessories.screenShake && frame.accessories.screenShake > 0) {
    const shakeMag = frame.accessories.screenShake * 6;
    const sx = (Math.random() - 0.5) * shakeMag;
    const sy = (Math.random() - 0.5) * shakeMag;
    ctx.translate(sx, sy);
  }

  // Clear display background: Pure black #000000 for Lucky Signature
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);

  // Digital scanlines only for non-minimal styles
  if (!colors.isMinimalSignature) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    for (let y = 0; y < height; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  // 1. Render Background Particles / Dream Clouds
  if (frame.vfx) {
    frame.vfx.forEach(vfx => {
      if (vfx.type === 'dream_cloud' || vfx.type === 'sleep_bubbles') {
        drawVfx(ctx, vfx, colors);
      }
    });
  }

  // 2. Render Left & Right Eyebrows (Only if explicitly visible and not suppressed by minimal mode unless angry/sad)
  if (frame.leftEye.eyebrow && frame.leftEye.eyebrow.visible) {
    drawEyebrow(ctx, frame.leftEye.eyebrow, centerX + frame.leftEye.x, centerY + frame.leftEye.y + frame.leftEye.eyebrow.y, colors);
  }
  if (frame.rightEye.eyebrow && frame.rightEye.eyebrow.visible) {
    drawEyebrow(ctx, frame.rightEye.eyebrow, centerX + frame.rightEye.x, centerY + frame.rightEye.y + frame.rightEye.eyebrow.y, colors);
  }

  // 3. Render Eyes with Squash & Stretch, Eye Rotation & 30+ Shapes
  drawEye(ctx, frame.leftEye, centerX + frame.leftEye.x, centerY + frame.leftEye.y, colors, false);
  drawEye(ctx, frame.rightEye, centerX + frame.rightEye.x, centerY + frame.rightEye.y, colors, true);

  // 4. Render Mouth (Only if temporary action requires it like eating, drinking, yawning, gasping)
  const isTemporaryMouth = frame.mouth.type === 'eat_chew' || 
                           frame.mouth.type === 'drink_gulp' || 
                           frame.mouth.type === 'yawn' || 
                           frame.mouth.type === 'gasp' ||
                           frame.mouth.type === 'laugh' ||
                           frame.mouth.type === 'cry';

  if (!colors.isMinimalSignature || isTemporaryMouth) {
    drawMouth(ctx, frame.mouth, centerX, centerY + frame.mouth.y, colors);
  }

  // 5. Render Cheeks & Blush (Subtle pink accent if emotional)
  if (frame.accessories.blush) {
    drawBlush(ctx, centerX - 95, centerY + 32, frame.accessories.blushIntensity, colors);
    drawBlush(ctx, centerX + 95, centerY + 32, frame.accessories.blushIntensity, colors);
  }

  // 6. Render Animated Interactive Objects (Strawberry, Mosquito, Water glass, etc.)
  if (frame.objects && frame.objects.length > 0) {
    frame.objects.forEach(obj => {
      drawObject(ctx, obj, colors);
    });
  }

  // 7. Render Foreground VFX & Particle Overlays
  if (frame.accessories.tearsStream || frame.accessories.tearDrop) {
    drawTearStream(ctx, centerX - 65, centerY + 28, colors);
    drawTearStream(ctx, centerX + 65, centerY + 28, colors);
  }

  if (frame.accessories.sweatDrop) {
    drawSweatDrop(ctx, centerX + 110, centerY - 45, colors);
  }

  if (frame.accessories.fireEyes) {
    drawFireFX(ctx, centerX - 65, centerY, colors);
    drawFireFX(ctx, centerX + 65, centerY, colors);
  }

  if (frame.accessories.questionMark) {
    drawIndicator(ctx, '?', centerX + 115, centerY - 35, colors);
  } else if (frame.accessories.exclamationMark) {
    drawIndicator(ctx, '!', centerX + 115, centerY - 35, colors);
  }

  if (frame.vfx) {
    frame.vfx.forEach(vfx => {
      if (vfx.type !== 'dream_cloud' && vfx.type !== 'sleep_bubbles') {
        drawVfx(ctx, vfx, colors);
      }
    });
  }

  ctx.restore();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  eye: EyeParams,
  x: number,
  y: number,
  colors: { primary: string; secondary: string; glow: string; isCartoon: boolean; isMinimalSignature: boolean },
  isRight: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  // Apply eye rotation if specified
  if (eye.rotationDeg) {
    ctx.rotate((eye.rotationDeg * Math.PI) / 180);
  }

  // Squash & Stretch scaling
  const sx = eye.squashX || 1.0;
  const sy = eye.squashY || 1.0;
  ctx.scale(sx, sy);

  // Dedicated Renderers for 30+ Expressive Vector Shapes
  switch (eye.shape) {
    case 'happy_crescent':
    case 'crescent':
      drawHappyCrescentEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'sad_droop':
      drawSadDroopEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'angry_slant':
      drawAngrySlantEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'excited_arch':
      drawExcitedArchEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'sleepy_slit':
      drawSleepySlitEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'surprised_oval':
    case 'wide':
      drawSurprisedOvalEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'curious_cocked':
      drawCuriousCockedEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'confused_asym':
      drawConfusedAsymEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'scared_dot':
      drawScaredDotEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'annoyed_flat':
    case 'line':
      drawAnnoyedFlatEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'disappointed_melt':
      drawDisappointedMeltEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'embarrassed_shy':
      drawEmbarrassedShyEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'laughing_closed':
      drawLaughingClosedEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'crying_tear':
    case 'teardrop':
      drawCryingTearEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'winking':
      if (isRight) {
        drawHappyCrescentEye(ctx, eye, colors, isRight);
      } else {
        drawNormalPillEye(ctx, eye, colors, isRight);
      }
      ctx.restore();
      return;
    case 'suspicious_side':
      drawSuspiciousSideEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'bored_lidded':
    case 'squint':
      drawBoredLiddedEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'thinking_drift':
      drawThinkingDriftEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'listening_pulse':
      drawListeningPulseEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'speaking_pulse':
      drawSpeakingPulseEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'loving_heart':
    case 'heart':
      drawLovingHeartEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'sassy_smirk':
      drawSassySmirkEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'dizzy_spiral':
    case 'spiral':
      drawDizzySpiralEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'pout_lower':
      drawPoutLowerEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'gasp_stretch':
      drawGaspStretchEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'pleased_arc':
      drawPleasedArcEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'focused_angled':
      drawFocusedAngledEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'proud_high':
      drawProudHighEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'mischievous_cat':
      drawMischievousCatEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'celebrating_sparkle':
    case 'star':
      drawCelebratingSparkleEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'eating_chew':
      drawEatingChewEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'sneezing_scrunch':
    case 'cross':
      drawSneezingScrunchEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
    case 'normal':
    default:
      drawNormalPillEye(ctx, eye, colors, isRight);
      ctx.restore();
      return;
  }
}

// -------------------------------------------------------------
// 30+ High Precision Lucky Signature Vector Renderers (#26C9F4)
// -------------------------------------------------------------

// 1. Normal Smooth Pill Eye (Signature Capsule)
function drawNormalPillEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = Math.max(4, eye.height * (1.0 - eye.eyelidTop));
  const r = Math.min(w, h) / 2;

  ctx.fillStyle = colors.primary;
  if (!colors.isMinimalSignature) {
    ctx.shadowColor = colors.glow;
    ctx.shadowBlur = 12;
  }

  ctx.beginPath();
  ctx.roundRect(-w / 2 + (eye.pupilX * 0.5), -h / 2 + (eye.pupilY * 0.5), w, h, [r]);
  ctx.fill();

  // Draw pupil ONLY if requested or non-minimal cartoon mode
  if (eye.showPupil || colors.isCartoon) {
    ctx.fillStyle = colors.isCartoon ? '#0284c7' : '#000000';
    ctx.beginPath();
    ctx.arc(eye.pupilX, eye.pupilY, eye.pupilSize * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 2. Happy Crescent (Upward joyful curve)
function drawHappyCrescentEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 12, w * 0.42, 1.18 * Math.PI, 1.82 * Math.PI, false);
  ctx.stroke();
}

// 3. Sad Droop (Downward drooping melon curve)
function drawSadDroopEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -6, w * 0.42, 0.18 * Math.PI, 0.82 * Math.PI, false);
  ctx.stroke();
}

// 4. Angry Slant (Sharp diagonal inward furrow)
function drawAngrySlantEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = eye.height || 68;
  const tilt = isRight ? -0.32 : 0.32;
  ctx.rotate(tilt);
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h * 0.75, [14, 14, 28, 28]);
  ctx.fill();
}

// 5. Excited Arch (Big open arched eye)
function drawExcitedArchEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = (eye.width || 56) * 1.1;
  const h = (eye.height || 72) * 1.15;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

// 6. Sleepy Slit (Drowsy horizontal flat pill)
function drawSleepySlitEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -6, w, 12, [6]);
  ctx.fill();
}

// 7. Surprised Oval (Tall stretched vertical oval)
function drawSurprisedOvalEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = (eye.width || 56) * 0.85;
  const h = (eye.height || 72) * 1.25;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

// 8. Curious Cocked (Slightly tilted inquisitive eye)
function drawCuriousCockedEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const tilt = isRight ? 0.22 : -0.22;
  ctx.rotate(tilt);
  drawNormalPillEye(ctx, eye, colors, isRight);
}

// 9. Confused Asymmetric (One eye slightly squinted, one wide)
function drawConfusedAsymEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  if (isRight) {
    drawNormalPillEye(ctx, eye, colors, isRight);
  } else {
    const w = eye.width || 56;
    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -10, w, 20, [8]);
    ctx.fill();
  }
}

// 10. Scared Dot (Tiny contracted pupils/dots)
function drawScaredDotEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
}

// 11. Annoyed Flat (Half lidded flat top capsule)
function drawAnnoyedFlatEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.55;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w, h, [0, 0, 16, 16]);
  ctx.fill();
}

// 12. Disappointed Melt (Slight downward sagging curve)
function drawDisappointedMeltEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.65;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.ellipse(0, 8, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

// 13. Embarrassed Shy (Looking downwards with soft crescent)
function drawEmbarrassedShyEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 4, w * 0.38, 0.15 * Math.PI, 0.85 * Math.PI, false);
  ctx.stroke();
}

// 14. Laughing Closed (Tight joyful double arcs > <)
function drawLaughingClosedEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const dir = isRight ? 1 : -1;
  ctx.moveTo(-dir * (w * 0.35), -14);
  ctx.lineTo(dir * (w * 0.28), 0);
  ctx.lineTo(-dir * (w * 0.35), 14);
  ctx.stroke();
}

// 15. Crying Tear (Tears pooling eye)
function drawCryingTearEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.7;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.ellipse(0, 4, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pooling liquid bottom
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, h / 2 + 2, 10, 0, Math.PI);
  ctx.fill();
}

// 16. Suspicious Side (Shifted to the corner)
function drawSuspiciousSideEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = (eye.width || 56) * 0.85;
  const h = (eye.height || 72) * 0.5;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + (isRight ? 12 : -12), -h / 2, w, h, [12]);
  ctx.fill();
}

// 17. Bored Lidded (Upper eyelid cutting half the eye)
function drawBoredLiddedEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.45;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w, h, [0, 0, 16, 16]);
  ctx.fill();
}

// 18. Thinking Drift (Looking upward softly)
function drawThinkingDriftEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.8;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 - 14, w, h, [w / 2]);
  ctx.fill();
}

// 19. Listening Pulse (Concentric auditory pulse shapes)
function drawListeningPulseEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  drawNormalPillEye(ctx, eye, colors, isRight);
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const offset = isRight ? 24 : -24;
  ctx.arc(offset, 0, 16, -Math.PI * 0.35, Math.PI * 0.35, !isRight);
  ctx.stroke();
}

// 20. Speaking Pulse (Rhythmic voice vibration)
function drawSpeakingPulseEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.9;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, [w / 2]);
  ctx.fill();
}

// 21. Loving Heart (Cute vector heart shape)
function drawLovingHeartEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  const d = (eye.width || 56) * 0.45;
  ctx.moveTo(0, d * 0.8);
  ctx.bezierCurveTo(-d * 1.5, -d * 0.4, -d * 0.8, -d * 1.6, 0, -d * 0.8);
  ctx.bezierCurveTo(d * 0.8, -d * 1.6, d * 1.5, -d * 0.4, 0, d * 0.8);
  ctx.fill();
}

// 22. Sassy Smirk (Asymmetric tilted playful arch)
function drawSassySmirkEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const tilt = isRight ? 0.35 : -0.1;
  ctx.rotate(tilt);
  drawNormalPillEye(ctx, eye, colors, isRight);
}

// 23. Dizzy Spiral (Stunned cartoon spiral)
function drawDizzySpiralEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 6; a += 0.12) {
    const r = (a / (Math.PI * 6)) * ((eye.width || 56) * 0.46);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

// 24. Pout Lower (Pouting bottom lip droop)
function drawPoutLowerEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.7;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 + 6, w, h, [12, 12, 20, 20]);
  ctx.fill();
}

// 25. Gasp Stretch (Vertically stretched in amazement)
function drawGaspStretchEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = (eye.width || 56) * 0.9;
  const h = (eye.height || 72) * 1.3;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

// 26. Pleased Arc (Content closed smile eyes)
function drawPleasedArcEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  drawHappyCrescentEye(ctx, eye, colors, isRight);
}

// 27. Focused Angled (Intensely concentrated narrow eyes)
function drawFocusedAngledEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.4;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, [8]);
  ctx.fill();
}

// 28. Proud High (Arched eyebrows feeling confident)
function drawProudHighEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.85;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 - 6, w, h, [w / 2]);
  ctx.fill();
}

// 29. Mischievous Cat (Playful feline slant)
function drawMischievousCatEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const tilt = isRight ? 0.28 : -0.28;
  ctx.rotate(tilt);
  const w = eye.width || 56;
  const h = (eye.height || 72) * 0.6;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, [18, 4, 18, 4]);
  ctx.fill();
}

// 30. Celebrating Sparkle (Star shine burst eye)
function drawCelebratingSparkleEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  const spikes = 4;
  const outerR = (eye.width || 56) * 0.52;
  const innerR = (eye.width || 56) * 0.18;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;

  ctx.moveTo(0, -outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(0, -outerR);
  ctx.closePath();
  ctx.fill();
}

// 31. Eating Chew (Blinking with delight while chewing)
function drawEatingChewEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  drawHappyCrescentEye(ctx, eye, colors, isRight);
}

// 32. Sneezing Scrunch (X-eyes tight scrunch)
function drawSneezingScrunchEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: any, isRight: boolean) {
  const s = 18;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s, -s);
  ctx.lineTo(s, s);
  ctx.moveTo(s, -s);
  ctx.lineTo(-s, s);
  ctx.stroke();
}

function drawEyebrow(
  ctx: CanvasRenderingContext2D,
  brow: EyebrowParams,
  x: number,
  y: number,
  colors: { primary: string; glow: string }
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((brow.angle * Math.PI) / 180);

  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = brow.thickness;
  ctx.lineCap = 'round';
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 8;

  ctx.beginPath();
  const half = brow.length / 2;
  ctx.moveTo(-half, brow.curve * 6);
  ctx.quadraticCurveTo(0, -brow.curve * 6, half, brow.curve * 6);
  ctx.stroke();

  ctx.restore();
}

function drawHeartEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: { primary: string; glow: string }) {
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  const d = eye.width * 0.45;
  ctx.moveTo(0, d * 0.8);
  ctx.bezierCurveTo(-d * 1.5, -d * 0.4, -d * 0.8, -d * 1.6, 0, -d * 0.8);
  ctx.bezierCurveTo(d * 0.8, -d * 1.6, d * 1.5, -d * 0.4, 0, d * 0.8);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-d * 0.4, -d * 0.5, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpiralEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: { primary: string; glow: string }) {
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

function drawCrescentEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: { primary: string; glow: string }) {
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 10, eye.width * 0.4, 1.2 * Math.PI, 1.8 * Math.PI, false);
  ctx.stroke();
}

function drawStarEye(ctx: CanvasRenderingContext2D, eye: EyeParams, colors: { primary: string; glow: string }) {
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 16;
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  const spikes = 5;
  const outerR = eye.width * 0.45;
  const innerR = eye.width * 0.22;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;

  ctx.moveTo(0, -outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.lineTo(0, -outerR);
  ctx.closePath();
  ctx.fill();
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

  if (mouth.type === 'eat_chew') {
    // Chewing open/close oval with crumbs
    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.ellipse(0, 0, mouth.width * 0.35, mouth.height * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Crumb sparks
    ctx.fillStyle = '#fde047';
    ctx.fillRect(mouth.width * 0.4, 4, 3, 3);
    ctx.fillRect(-mouth.width * 0.45, 6, 2.5, 2.5);
  } else if (mouth.type === 'drink_gulp') {
    ctx.beginPath();
    ctx.ellipse(0, 0, mouth.width * 0.25, mouth.height * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mouth.type === 'laugh') {
    ctx.fillStyle = colors.primary;
    ctx.beginPath();
    ctx.arc(0, -mouth.height * 0.2, mouth.width / 2, 0.1 * Math.PI, 0.9 * Math.PI, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouth.type === 'cry') {
    ctx.beginPath();
    ctx.arc(0, mouth.height * 0.9, mouth.width / 2, 1.2 * Math.PI, 1.8 * Math.PI, false);
    ctx.stroke();
  } else if (mouth.type === 'cat_3') {
    ctx.beginPath();
    ctx.arc(-mouth.width * 0.22, 0, mouth.width * 0.22, 0.1 * Math.PI, 0.9 * Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mouth.width * 0.22, 0, mouth.width * 0.22, 0.1 * Math.PI, 0.9 * Math.PI, false);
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
  } else if (mouth.type === 'o_mouth' || mouth.type === 'gasp') {
    ctx.beginPath();
    ctx.ellipse(0, 0, mouth.width * 0.3, mouth.height * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mouth.type === 'zigzag') {
    ctx.beginPath();
    ctx.moveTo(-mouth.width / 2, 0);
    ctx.lineTo(-mouth.width * 0.25, -6);
    ctx.lineTo(0, 6);
    ctx.lineTo(mouth.width * 0.25, -6);
    ctx.lineTo(mouth.width / 2, 0);
    ctx.stroke();
  } else {
    // Normal smile
    ctx.beginPath();
    ctx.arc(0, -mouth.height * 0.4, mouth.width / 2, 0.2 * Math.PI, 0.8 * Math.PI, false);
    ctx.stroke();
  }

  ctx.restore();
}

function drawObject(ctx: CanvasRenderingContext2D, obj: ObjectKeyframe, colors: any) {
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.rotate((obj.rotation * Math.PI) / 180);
  ctx.scale(obj.scaleX, obj.scaleY);
  ctx.globalAlpha = obj.opacity;

  switch (obj.type) {
    case 'mosquito':
      drawMosquito(ctx);
      break;
    case 'strawberry':
      drawStrawberry(ctx);
      break;
    case 'apple':
      drawApple(ctx);
      break;
    case 'water_glass':
      drawWaterGlass(ctx);
      break;
    case 'butterfly':
      drawButterfly(ctx);
      break;
    case 'gift':
      drawGift(ctx);
      break;
    case 'star':
      drawFloatingStar(ctx);
      break;
    case 'ball':
      drawBall(ctx);
      break;
    default:
      // Generic circular interactive token
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
  }

  ctx.restore();
}

function drawMosquito(ctx: CanvasRenderingContext2D) {
  // Body
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head & Stinger
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -9, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(0, -16);
  ctx.stroke();

  // Buzzing Translucent Wings
  ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
  ctx.beginPath();
  ctx.ellipse(-7, -2, 7, 3, Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(7, -2, 7, 3, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawStrawberry(ctx: CanvasRenderingContext2D) {
  // Berry Body
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-12, 10, -12, -8, 0, -8);
  ctx.bezierCurveTo(12, -8, 12, 10, 0, 14);
  ctx.fill();

  // Green Leaves
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(0, -14);
  ctx.lineTo(6, -8);
  ctx.fill();

  // Seeds
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-3, 0, 1.5, 1.5);
  ctx.fillRect(3, 2, 1.5, 1.5);
  ctx.fillRect(0, 6, 1.5, 1.5);
}

function drawApple(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(-5, 0, 9, 0, Math.PI * 2);
  ctx.arc(5, 0, 9, 0, Math.PI * 2);
  ctx.fill();

  // Stem & leaf
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(2, -14);
  ctx.stroke();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(6, -12, 4, 2, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawWaterGlass(ctx: CanvasRenderingContext2D) {
  // Glass Outline
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-6, 14);
  ctx.lineTo(6, 14);
  ctx.lineTo(8, -14);
  ctx.stroke();

  // Water Blue Fill
  ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.lineTo(-5.5, 13);
  ctx.lineTo(5.5, 13);
  ctx.lineTo(7, -2);
  ctx.closePath();
  ctx.fill();
}

function drawButterfly(ctx: CanvasRenderingContext2D) {
  // Wings
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.ellipse(-8, -4, 9, 6, Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, -4, 9, 6, -Math.PI / 6, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = '#475569';
  ctx.fillRect(-1.5, -7, 3, 14);
}

function drawGift(ctx: CanvasRenderingContext2D) {
  // Box
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(-12, -8, 24, 20);

  // Ribbon
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-3, -8, 6, 20);
  ctx.fillRect(-12, 0, 24, 5);

  // Bow
  ctx.beginPath();
  ctx.arc(-4, -10, 4, 0, Math.PI * 2);
  ctx.arc(4, -10, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFloatingStar(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawBall(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-3, -3, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawVfx(ctx: CanvasRenderingContext2D, vfx: VfxKeyframe, colors: any) {
  ctx.save();
  ctx.translate(vfx.x, vfx.y);

  if (vfx.type === 'confetti_burst') {
    const cColors = ['#00f0ff', '#ff007f', '#facc15', '#22c55e', '#a855f7'];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const r = 20 + Math.sin(i * 4) * 15;
      ctx.fillStyle = cColors[i % cColors.length];
      ctx.fillRect(Math.cos(angle) * r, Math.sin(angle) * r, 4, 4);
    }
  } else if (vfx.type === 'cartoon_poof' || vfx.type === 'dust_cloud') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 1.3) * 14, Math.sin(i * 1.3) * 14, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vfx.type === 'sleep_bubbles') {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.arc(10, -26, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Z', 8, -22);
  } else if (vfx.type === 'floating_hearts') {
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-4, -6, 4, 0, Math.PI * 2);
    ctx.arc(4, -6, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawTearStream(ctx: CanvasRenderingContext2D, x: number, y: number, colors: any) {
  ctx.save();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 25);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(x, y + 27, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFireFX(ctx: CanvasRenderingContext2D, x: number, y: number, colors: any) {
  ctx.save();
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(x - 12, y - 18, 5, 0, Math.PI * 2);
  ctx.arc(x, y - 24, 7, 0, Math.PI * 2);
  ctx.arc(x + 12, y - 18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBlush(ctx: CanvasRenderingContext2D, x: number, y: number, intensity: number, colors: any) {
  ctx.save();
  ctx.fillStyle = `rgba(255, 60, 140, ${intensity * 0.5})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSweatDrop(ctx: CanvasRenderingContext2D, x: number, y: number, colors: any) {
  ctx.save();
  ctx.fillStyle = '#00f0ff';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIndicator(ctx: CanvasRenderingContext2D, char: string, x: number, y: number, colors: any) {
  ctx.save();
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = colors.primary;
  ctx.shadowColor = colors.primary;
  ctx.shadowBlur = 10;
  ctx.fillText(char, x, y);
  ctx.restore();
}
