/**
 * UPSC Documentary Studio — 2D Illustrated Cartoon & Storybook Engine (1920x1080)
 * Extends StageCore with articulated cel-shaded scientist characters, painterly
 * storybook cosmic backgrounds, comic callouts, and playful scientific props
 * (cosmic balloon, Bell Labs Holmdel Horn Antenna, cheeky pigeons, CRT TV).
 * Zero Blender load; runs cleanly at ~20+ fps via Playwright GPU/Canvas.
 */
(function (global) {
  'use strict';

  const SC = global.StageCore;

  // -------------------------------------------------------------------------
  // 1. PAINTERLY CARTOON & STORYBOOK BACKGROUNDS
  // -------------------------------------------------------------------------
  function drawStorybookCosmos(ctx, w, h, t, opts = {}) {
    const {
      topCol = '#0E0B26', midCol = '#1D1847', botCol = '#2E1E4A',
      starCount = 130, seed = 404, warmGlow = null, horizonY = null, groundCol = null,
    } = opts;

    const sky = ctx.createLinearGradient(0, 0, 0, horizonY || h);
    sky.addColorStop(0, topCol);
    sky.addColorStop(0.58, midCol);
    sky.addColorStop(1, botCol);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft painterly nebula clouds (warm purple / teal / amber blooms)
    ctx.save();
    const rng = SC.mulberry32(seed);
    for (let i = 0; i < 6; i++) {
      const cx = rng() * w + Math.sin(t * 0.12 + i) * 18;
      const cy = rng() * (horizonY || h) * 0.78 + Math.cos(t * 0.1 + i) * 12;
      const rx = 240 + rng() * 280;
      const ry = rx * (0.45 + rng() * 0.3);
      const col = i % 2 === 0 ? 'rgba(98, 128, 255, 0.10)' : 'rgba(243, 165, 92, 0.08)';
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (warmGlow) {
      const [gx, gy, gr, gcol] = warmGlow;
      const wg = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
      wg.addColorStop(0, gcol || 'rgba(255, 196, 98, 0.35)');
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }

    // Cartoon twinkling rounded stars & occasional 4-point sparkles
    for (let s = 0; s < starCount; s++) {
      const sx = rng() * w;
      const sy = rng() * (horizonY ? horizonY - 20 : h * 0.92);
      const r = 1.3 + rng() * 2.8;
      const tw = 0.45 + 0.55 * Math.sin(t * (1.2 + rng() * 2.2) + s * 1.7);
      ctx.globalAlpha = tw;
      ctx.fillStyle = s % 7 === 0 ? '#FFD78A' : s % 5 === 0 ? '#A5D8FF' : '#FFF7EA';
      if (s % 15 === 0 && r > 2.8) {
        drawSparkStar(ctx, sx, sy, r * 2.8, r * 0.75);
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    if (horizonY && groundCol) {
      drawHillsForeground(ctx, w, h, horizonY, groundCol, t);
    }
  }

  function drawSparkStar(ctx, x, y, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 4;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHillsForeground(ctx, w, h, hy, colors, t) {
    const [farCol, midCol, nearCol] = Array.isArray(colors)
      ? colors : ['#1D2E48', '#1A3A3A', '#13262A'];

    ctx.save();
    // Distant ridge
    ctx.fillStyle = farCol;
    ctx.beginPath();
    ctx.moveTo(0, hy + 40);
    ctx.quadraticCurveTo(w * 0.25, hy - 70, w * 0.55, hy + 10);
    ctx.quadraticCurveTo(w * 0.80, hy + 65, w, hy - 35);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Mid hill + crisp cartoon outline
    ctx.fillStyle = midCol;
    ctx.strokeStyle = '#0B131C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, hy + 55);
    ctx.quadraticCurveTo(w * 0.35, hy + 5, w * 0.65, hy + 65);
    ctx.quadraticCurveTo(w * 0.88, hy + 100, w, hy + 30);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft foreground meadow strip + swaying grass blades
    ctx.fillStyle = nearCol;
    ctx.beginPath();
    ctx.moveTo(0, hy + 115);
    ctx.quadraticCurveTo(w * 0.45, hy + 80, w, hy + 125);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#2B5B53';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let gx = 40; gx < w - 40; gx += 46) {
      const baseY = hy + 112 + Math.sin(gx * 0.01) * 14;
      const sway = Math.sin(t * 2.2 + gx * 0.05) * 6;
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.quadraticCurveTo(gx + sway * 0.5, baseY - 14, gx + sway, baseY - 24);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawChalkboard(ctx, x, y, w, h, drawInsideFn) {
    ctx.save();
    // Wooden frame
    ctx.fillStyle = '#6E4528';
    ctx.strokeStyle = '#1D120A';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Inner dark green chalkboard
    const pad = 18;
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, '#1D3A31');
    bg.addColorStop(1, '#142923');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#101F1A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, w - pad * 2, h - pad * 2, 6);
    ctx.fill();
    ctx.stroke();

    // Chalk ledge
    ctx.fillStyle = '#5B371E';
    ctx.beginPath();
    ctx.roundRect(x + 30, y + h - 10, w - 60, 16, 4);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + pad, y + pad, w - pad * 2, h - pad * 2, 6);
    ctx.clip();
    if (drawInsideFn) drawInsideFn(x + pad, y + pad, w - pad * 2, h - pad * 2);
    ctx.restore();
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 2. ARTICULATED 2D CARTOON CHARACTER ENGINE
  // -------------------------------------------------------------------------
  function drawCartoonScientist(ctx, x, y, scale = 1.0, spec = {}, pose = {}, t = 0) {
    // Guard against omitting `scale` (passing spec object as 4th arg)
    if (typeof scale === 'object' && scale !== null) {
      t = typeof pose === 'number' ? pose : 0;
      pose = spec || {};
      spec = scale;
      scale = 1.0;
    }
    if (typeof scale !== 'number' || !Number.isFinite(scale)) scale = 1.0;
    if (scale <= 0.001) return;

    const {
      skin = '#F3C7A3',
      hair = '#4B3224',
      hairStyle = 'wavy',     // 'wavy' | 'curly' | 'baldTop' | 'neat'
      coat = '#EAE6DC',
      shirt = '#3B668E',
      tie = '#D95B43',
      glasses = true,
      mustache = false,
      ink = '#181412',
    } = spec;

    const {
      facing = 1,             // 1 right, -1 left
      mood = 'curious',       // 'curious' | 'excited' | 'eureka' | 'skeptical' | 'sweeping'
      leftArmDeg = 20,
      rightArmDeg = -45,
      propRight = null,       // 'chalk' | 'pointer' | 'broom' | 'note' | null
      speaking = false,
      bounce = 1,
    } = pose;

    const breathe = Math.sin(t * 2.6 + x * 0.01) * 3 * bounce;
    const bob = Math.abs(Math.sin(t * 5.2)) * (mood === 'excited' || mood === 'eureka' ? 5 : 1.5) * bounce;

    // Deterministic natural blink (~every 3.1s for 0.14s)
    const blinkCycle = (t + (x % 7) * 0.37) % 3.1;
    const eyeOpen = blinkCycle > 2.94 ? 0.12 : 1.0;

    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(scale * facing, scale);
    ctx.strokeStyle = ink;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ground shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 152 + bob, 64, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Legs / Shoes
    ctx.lineWidth = 4;
    [-22, 22].forEach((lx) => {
      ctx.fillStyle = '#2B3142';
      ctx.beginPath();
      ctx.roundRect(lx - 13, 72, 26, 72, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#3B2820';
      ctx.beginPath();
      ctx.ellipse(lx + 6, 145, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Back Arm (Left arm in character space)
    drawArticulatedArm(ctx, -46, -24 + breathe, leftArmDeg, coat, skin, ink, null);

    // Torso (Lab Coat / Jacket + Shirt V + Tie)
    ctx.save();
    ctx.translate(0, breathe);
    ctx.fillStyle = coat;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-48, -36);
    ctx.lineTo(48, -36);
    ctx.quadraticCurveTo(60, 42, 56, 92);
    ctx.lineTo(-56, 92);
    ctx.quadraticCurveTo(-60, 42, -48, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shirt collar & Tie
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.lineTo(18, -36);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (tie) {
      ctx.fillStyle = tie;
      ctx.beginPath();
      ctx.moveTo(-5, -24);
      ctx.lineTo(5, -24);
      ctx.lineTo(8, 12);
      ctx.lineTo(0, 22);
      ctx.lineTo(-8, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Coat lapels & pocket pen
    ctx.beginPath();
    ctx.moveTo(-18, -36); ctx.lineTo(-28, 6); ctx.lineTo(-4, 24);
    ctx.moveTo(18, -36); ctx.lineTo(28, 6); ctx.lineTo(4, 24);
    ctx.stroke();
    ctx.fillStyle = '#D94B43';
    ctx.fillRect(20, 26, 5, 16);
    ctx.restore();

    // Head + Expressive Cartoon Face
    ctx.save();
    ctx.translate(0, -90 + breathe * 0.8);
    const headTilt = mood === 'curious' ? 0.06 : mood === 'skeptical' ? -0.05 : 0;
    ctx.rotate(headTilt);

    // Neck
    ctx.fillStyle = skin;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-14, 34, 28, 26, 8);
    ctx.fill();
    ctx.stroke();

    // Back hair / Ear
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-52, 6, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stylized rounded cartoon head
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm rosy cartoon cheeks
    ctx.fillStyle = 'rgba(235, 125, 110, 0.30)';
    ctx.beginPath();
    ctx.ellipse(-26, 18, 11, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(26, 18, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair style
    ctx.fillStyle = hair;
    ctx.lineWidth = 3.5;
    if (hairStyle === 'curly') {
      [[-36, -34, 22], [-12, -50, 24], [18, -48, 24], [42, -30, 18], [-48, -14, 15]].forEach(([hx, hy, hr]) => {
        ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (hairStyle === 'baldTop') {
      ctx.beginPath(); ctx.arc(-46, -12, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(46, -12, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (hairStyle === 'neat') {
      ctx.beginPath();
      ctx.arc(0, -14, 52, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(22, -26, -12, -24);
      ctx.quadraticCurveTo(-40, -22, -52, -14);
      ctx.fill();
      ctx.stroke();
    } else {
      // 'wavy' (Alan Guth / expressive scientist swoop)
      ctx.beginPath();
      ctx.moveTo(-50, -10);
      ctx.bezierCurveTo(-56, -68, 22, -78, 50, -22);
      ctx.quadraticCurveTo(32, -32, 8, -28);
      ctx.quadraticCurveTo(-24, -22, -50, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Expressive Cartoon Eyes (white sclera + tracking iris + sparkle catchlight)
    const eyeY = -4;
    [-16, 20].forEach((ex) => {
      ctx.save();
      ctx.translate(ex, eyeY);
      ctx.scale(1, eyeOpen);
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (eyeOpen > 0.3) {
        const px = mood === 'eureka' || mood === 'excited' ? 3.5 : 2;
        ctx.fillStyle = '#1E1A18';
        ctx.beginPath();
        ctx.arc(px, 1, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px + 2.2, -2, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // Brows
    ctx.strokeStyle = hair;
    ctx.lineWidth = 4.5;
    const browRaise = mood === 'eureka' || mood === 'excited' ? -7 : 0;
    const browSkew = mood === 'skeptical' ? 6 : 0;
    ctx.beginPath();
    ctx.moveTo(-28, -22 + browRaise);
    ctx.quadraticCurveTo(-16, -27 + browRaise, -5, -22 + browRaise + browSkew);
    ctx.moveTo(8, -22 + browRaise - browSkew);
    ctx.quadraticCurveTo(20, -27 + browRaise, 32, -22 + browRaise);
    ctx.stroke();

    // Glasses (round expressive frames!)
    if (glasses) {
      ctx.strokeStyle = '#2A231E';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-16, eyeY, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(20, eyeY, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, eyeY);
      ctx.lineTo(4, eyeY);
      ctx.moveTo(-32, eyeY - 2);
      ctx.lineTo(-50, eyeY - 4);
      ctx.stroke();
    }

    // Cartoon Nose
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(4, 9, 6, -0.5, 1.9);
    ctx.stroke();

    // Optional Mustache
    if (mustache) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.ellipse(-6, 22, 13, 6, -0.2, 0, Math.PI * 2);
      ctx.ellipse(12, 22, 13, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Expressive Mouth (animated talk or big grin / O!)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    const talkOpen = speaking ? (0.3 + 0.7 * Math.abs(Math.sin(t * 14))) : 0;
    if (mood === 'eureka' || talkOpen > 0.35) {
      ctx.fillStyle = '#7A2929';
      ctx.beginPath();
      ctx.ellipse(3, 30, 11, 5 + talkOpen * 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'skeptical') {
      ctx.beginPath();
      ctx.moveTo(-9, 31);
      ctx.quadraticCurveTo(3, 27, 15, 33);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(3, 25, 13, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Little comic lightbulb / exclamation when mood === 'eureka'
    if (mood === 'eureka') {
      const pop = 0.85 + 0.15 * Math.sin(t * 9);
      ctx.save();
      ctx.translate(45, -62);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#FFE066';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFE066';
      for (let r = 0; r < 5; r++) {
        const a = -Math.PI * 0.9 + (r * Math.PI * 0.8) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 21, Math.sin(a) * 21);
        ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 29);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();

    // Front Arm + Prop (Right arm in character space)
    drawArticulatedArm(ctx, 44, -22 + breathe, rightArmDeg, coat, skin, ink, propRight);

    ctx.restore();
  }

  function drawArticulatedArm(ctx, sx, sy, deg, coatCol, skinCol, ink, prop) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate((deg * Math.PI) / 180);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;

    // Sleeve
    ctx.fillStyle = coatCol;
    ctx.beginPath();
    ctx.roundRect(-10, -8, 56, 20, 10);
    ctx.fill();
    ctx.stroke();

    // Hand
    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.arc(52, 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Optional Cartoon Prop
    if (prop === 'pointer') {
      ctx.strokeStyle = '#E6C280';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(56, 2); ctx.lineTo(132, -8); ctx.stroke();
    } else if (prop === 'chalk') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.roundRect(54, -4, 22, 7, 3); ctx.fill(); ctx.stroke();
    } else if (prop === 'broom') {
      ctx.strokeStyle = '#B87B43';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(40, -52); ctx.lineTo(68, 92); ctx.stroke();
      ctx.fillStyle = '#E3B857';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(46, 92); ctx.lineTo(90, 92); ctx.lineTo(100, 128); ctx.lineTo(36, 128); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 3. PLAYFUL CARTOON SCIENTIFIC PROPS
  // -------------------------------------------------------------------------
  function drawCosmicBalloon(ctx, x, y, radius, stretchRatio, t, opts = {}) {
    const { showSpots = true, label = null, wobbles = 0.04 } = opts;
    ctx.save();
    ctx.translate(x, y);
    const sx = 1 + Math.sin(t * 4.5) * wobbles;
    const sy = 1 - Math.sin(t * 4.5) * wobbles * 0.8;
    ctx.scale(sx, sy);

    // Outer ambient cosmic halo
    const aura = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.45);
    aura.addColorStop(0, 'rgba(98, 210, 255, 0.35)');
    aura.addColorStop(0.6, 'rgba(243, 130, 195, 0.16)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Cartoon balloon cosmos body
    const bg = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.1, 0, 0, radius);
    bg.addColorStop(0, '#5AD2FF');
    bg.addColorStop(0.45, '#3E57D4');
    bg.addColorStop(1, '#1B1A4E');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#0D0E26';
    ctx.lineWidth = Math.max(3, Math.min(6, radius * 0.03));
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stippled/Wiggly Quantum Fluctuations that stretch as balloon expands!
    if (showSpots) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius - 3, 0, Math.PI * 2);
      ctx.clip();

      // Longitude / Latitude spacetime grid rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(0, i * radius * 0.34, radius * Math.cos(i * 0.32), radius * 0.12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const rng = SC.mulberry32(99);
      const waveAmp = SC.lerp(4, 16, stretchRatio);
      for (let i = 0; i < 18; i++) {
        const ang = rng() * Math.PI * 2;
        const dist = Math.sqrt(rng()) * 0.78;
        const px = Math.cos(ang) * dist * radius;
        const py = Math.sin(ang) * dist * radius;
        const sz = (3.5 + rng() * 6) * SC.lerp(0.65, 2.2, stretchRatio) * (0.85 + 0.15 * Math.sin(t * 5 + i));
        ctx.fillStyle = i % 3 === 0 ? '#FFE270' : i % 2 === 0 ? '#FF87AB' : '#7BF1FF';
        ctx.beginPath();
        ctx.arc(px + Math.sin(t * 3 + i) * waveAmp * 0.15, py, Math.max(2.5, sz), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Crisp cartoon cel highlight crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-radius * 0.38, -radius * 0.38, radius * 0.24, radius * 0.10, -0.75, 0, Math.PI * 2);
    ctx.fill();

    if (label) {
      ctx.fillStyle = '#FFF7EA';
      ctx.font = '700 28px "Noto Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, 0, radius + 16);
    }
    ctx.restore();
  }

  function drawHolmdelHorn(ctx, x, y, scale, t, opts = {}) {
    const { showWaves = true, hissLevel = 1 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#14161D';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';

    // Incoming cosmic microwave waves entering the giant horn mouth!
    if (showWaves) {
      for (let w = 0; w < 4; w++) {
        const u = (w * 0.25 + (1 - (t * 0.48) % 1)) % 1;
        const wx = 195 - u * 155;
        const wy = -235 + u * 140;
        ctx.save();
        ctx.globalAlpha = (0.35 + 0.65 * Math.sin(u * Math.PI)) * hissLevel;
        ctx.strokeStyle = w % 2 === 0 ? '#FFD166' : '#5AD2FF';
        ctx.shadowColor = '#FFD166';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(wx, wy, 36 + (1 - u) * 38, Math.PI * 0.62, Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Rolling carriage rail base + wheel bogies
    ctx.fillStyle = '#4B5568';
    ctx.beginPath(); ctx.roundRect(-210, 128, 410, 26, 8); ctx.fill(); ctx.stroke();
    [-160, 0, 150].forEach((wx) => {
      ctx.fillStyle = '#29303D';
      ctx.beginPath(); ctx.arc(wx, 162, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Bell Labs Cab / Observation Shed on the Left
    ctx.fillStyle = '#D9D4C7';
    ctx.beginPath(); ctx.roundRect(-195, -24, 155, 152, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5B8FB9';
    ctx.beginPath(); ctx.roundRect(-170, 0, 56, 48, 5); ctx.fill(); ctx.stroke();

    // Giant Aluminum / Steel Horn Funnel (sugar-scoop silhouette)
    const met = ctx.createLinearGradient(-50, -140, 120, 60);
    met.addColorStop(0, '#E8EEF5');
    met.addColorStop(0.5, '#B7C4D4');
    met.addColorStop(1, '#7D8B9D');
    ctx.fillStyle = met;
    ctx.beginPath();
    ctx.moveTo(-42, 42);
    ctx.lineTo(-42, -8);
    ctx.lineTo(135, -185);
    ctx.quadraticCurveTo(220, -110, 158, -10);
    ctx.lineTo(-42, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Open Horn Mouth Rim (dark interior)
    ctx.fillStyle = '#2B3544';
    ctx.beginPath();
    ctx.ellipse(148, -96, 36, 98, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Support Steel Truss Struts
    ctx.strokeStyle = '#8F9DAD';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(45, 22); ctx.lineTo(10, 128);
    ctx.moveTo(105, -24); ctx.lineTo(145, 128);
    ctx.moveTo(45, 22); ctx.lineTo(145, 128);
    ctx.stroke();

    ctx.restore();
  }

  function drawCartoonPigeon(ctx, x, y, scale, t, opts = {}) {
    const { flying = false, startled = false, facing = 1 } = opts;
    const flap = Math.sin(t * 20) * (flying ? 18 : 3);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 3.2;

    // Wing behind/top
    ctx.fillStyle = '#8F9BB0';
    ctx.beginPath();
    ctx.ellipse(-4, -8 + flap * 0.4, 22, 11, -0.35 - flap * 0.03, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Plump dove-grey pigeon body
    ctx.fillStyle = '#B8C2D4';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 17, -0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Iridescent teal neck sheen
    ctx.fillStyle = '#6DC4A7';
    ctx.beginPath();
    ctx.arc(16, -12, 13, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cheeky eye
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(21, -15, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(22, -15, 2.3, 0, Math.PI * 2); ctx.fill();

    // Beak
    ctx.fillStyle = '#F29F3D';
    ctx.beginPath();
    ctx.moveTo(28, -14); ctx.lineTo(39, -10); ctx.lineTo(28, -6); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Little red feet if perched
    if (!flying) {
      ctx.strokeStyle = '#D95B43';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 20); ctx.lineTo(-4, 30);
      ctx.moveTo(6, 20); ctx.lineTo(8, 30);
      ctx.stroke();
    }
    if (startled) {
      ctx.fillStyle = '#FFE066';
      ctx.font = '900 22px sans-serif';
      ctx.fillText('!?', 24, -34);
    }
    ctx.restore();
  }

  function drawVintageTV(ctx, x, y, w, h, t, opts = {}) {
    const { cmbRatio = 0.01, snowSeed = 101, dialSpin = 0 } = opts;
    ctx.save();
    ctx.translate(x, y);

    // Rabbit-ear V antennas on top
    ctx.strokeStyle = '#C8D0DC';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.44, 0); ctx.lineTo(w * 0.25, -95);
    ctx.moveTo(w * 0.56, 0); ctx.lineTo(w * 0.78, -95);
    ctx.stroke();
    ctx.fillStyle = '#E3A84B';
    ctx.beginPath(); ctx.arc(w * 0.25, -95, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.78, -95, 7, 0, Math.PI * 2); ctx.fill();

    // Walnut wood TV cabinet + comic ink outline
    const wood = ctx.createLinearGradient(0, 0, w, h);
    wood.addColorStop(0, '#8A5230');
    wood.addColorStop(1, '#543019');
    ctx.fillStyle = wood;
    ctx.strokeStyle = '#140C07';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 16;
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, 26); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Outer cream CRT bezel
    const sx = 28, sy = 26, sw = w * 0.73, sh = h - 52;
    ctx.fillStyle = '#D9D3C5';
    ctx.beginPath(); ctx.roundRect(sx - 8, sy - 8, sw + 16, sh + 16, 24); ctx.fill(); ctx.stroke();

    // CRT static screen
    ctx.save();
    ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 20); ctx.clip();
    ctx.fillStyle = '#15181E';
    ctx.fillRect(sx, sy, sw, sh);

    // Deterministic dancing snow particles (white/grey = 99% terrestrial RF noise; bright GOLD = 1% CMBR Big Bang echo!)
    const fTick = Math.floor(t * 24);
    const rng = SC.mulberry32(snowSeed + fTick * 1973);
    const cell = 11;
    const cols = Math.floor(sw / cell);
    const rows = Math.floor(sh / cell);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = rng();
        if (v < 0.008 + cmbRatio * 0.35) {
          // Glowing CMBR Big Bang Echo Speck!
          ctx.fillStyle = '#FFD166';
          ctx.fillRect(sx + c * cell, sy + r * cell, cell - 1, cell - 1);
        } else if (v < 0.55) {
          const lum = Math.floor(60 + rng() * 175);
          ctx.fillStyle = `rgb(${lum},${lum},${lum + 8})`;
          ctx.fillRect(sx + c * cell, sy + r * cell, cell - 2, cell - 3);
        }
      }
    }

    // Subtle CRT scanlines + glass glare highlight
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let ly = sy; ly < sy + sh; ly += 6) ctx.fillRect(sx, ly, sw, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.ellipse(sx + sw * 0.25, sy + sh * 0.18, sw * 0.22, sh * 0.07, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right Control Panel: 2 Rotary Dials + Speaker Louvers
    const cx = sx + sw + 28;
    const cw = w - cx - 22;
    ctx.fillStyle = '#2B221C';
    ctx.beginPath(); ctx.roundRect(cx, sy, cw, sh, 12); ctx.fill(); ctx.stroke();

    [sy + 54, sy + 144].forEach((dy, idx) => {
      const kcx = cx + cw / 2;
      ctx.fillStyle = '#C9BFA8';
      ctx.beginPath(); ctx.arc(kcx, dy, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const ang = dialSpin + idx * 1.1;
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(kcx - Math.cos(ang) * 16, dy - Math.sin(ang) * 16);
      ctx.lineTo(kcx + Math.cos(ang) * 18, dy + Math.sin(ang) * 18);
      ctx.stroke();
    });

    ctx.strokeStyle = '#140C07';
    ctx.lineWidth = 4;
    for (let g = 0; g < 6; g++) {
      const gy = sy + 215 + g * 20;
      if (gy > sy + sh - 18) break;
      ctx.beginPath(); ctx.moveTo(cx + 16, gy); ctx.lineTo(cx + cw - 16, gy); ctx.stroke();
    }
    ctx.restore();
  }

  function drawComicCallout(ctx, x, y, text, progress, opts = {}) {
    if (progress <= 0.02) return;
    const { fill = '#FFE066', ink = '#181412', fontSize = 36 } = opts;
    ctx.save();
    ctx.translate(x, y);
    const sc = SC.clamp(progress, 0, 1.25);
    ctx.scale(sc, sc);
    ctx.rotate(-0.04);
    ctx.font = `900 ${fontSize}px "Noto Sans", sans-serif`;
    const tw = ctx.measureText(text).width + 44;
    const th = fontSize * 1.65;
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.roundRect(-tw / 2, -th / 2, tw, th, 14); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  global.CartoonRig = {
    drawStorybookCosmos,
    drawSparkStar,
    drawHillsForeground,
    drawChalkboard,
    drawCartoonScientist,
    drawCosmicBalloon,
    drawHolmdelHorn,
    drawCartoonPigeon,
    drawVintageTV,
    drawComicCallout,
  };
})(window);
