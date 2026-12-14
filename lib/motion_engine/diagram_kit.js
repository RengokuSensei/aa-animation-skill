/**
 * AA Animation Skill — Isometric Apparatus & Editorial Diagram Kit (1920x1080 Canvas)
 * Synthesized from anatomy (4-tone isometric precision, painter's depth sort),
 * SeeCode (focal signal paths, budget caps), and tinycharts (sheet/statechart framing).
 *
 * Designed for physical analogies, exploded cutaways, solar/reactor cross-sections,
 * circuit/physics instruments, and statechart explainers rendered deterministically at `seek(t)`.
 */
(function (global) {
  'use strict';

  const SC = global.StageCore;

  // Orthographic / isometric camera projection (azim deg in floor XY, elev deg pitch up)
  function createIsoCamera(cx = 960, cy = 540, scale = 1.0, azimDeg = 45, elevDeg = 30) {
    const az = (azimDeg * Math.PI) / 180;
    const el = (elevDeg * Math.PI) / 180;
    const ca = Math.cos(az), sa = Math.sin(az);
    const ce = Math.cos(el), se = Math.sin(el);
    return {
      cx, cy, scale,
      project(x, y, z) {
        const rx = x * ca - y * sa;
        const ry = x * sa + y * ca;
        const sx = cx + rx * scale;
        const sy = cy - (z * ce - ry * se) * scale;
        return [sx, sy];
      },
      depthOf(x, y, z) {
        const ry = x * sa + y * ca;
        return ry * ce + z * se; // back-to-front: smaller = farther away
      },
    };
  }

  // Calibrated 4-tone instrument palettes (one lit accent per apparatus, zero rainbow clutter)
  const TONES = {
    paper: {
      top: '#ebe6dc', left: '#d4cec2', right: '#bfb7a9', rim: '#f8f5ee',
      ink: '#2a241d', accent: '#c94c2c', accentGlow: 'rgba(201, 76, 44, 0.28)', halo: 'rgba(42,36,29,0.10)',
    },
    blueprint: {
      top: '#1a3f7a', left: '#13315f', right: '#0d2244', rim: '#7ab2ff',
      ink: '#eaf2ff', accent: '#f6ce2e', accentGlow: 'rgba(246, 206, 46, 0.30)', halo: 'rgba(4,10,24,0.35)',
    },
    obsidian: {
      top: '#242b38', left: '#1a202b', right: '#12161e', rim: '#5f6c82',
      ink: '#eef2f6', accent: '#f4a246', accentGlow: 'rgba(244, 162, 70, 0.32)', halo: 'rgba(0,0,0,0.45)',
    },
  };

  function _poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  // Isometric extruded box (slab) with top, left, right faces + optional accent glow
  function drawIsoBox(ctx, cam, box, palette = TONES.obsidian, opts = {}) {
    const { x, y, z, w, d, h } = box;
    const { lit = false, stroke = 1.2 } = opts;
    const p = (dx, dy, dz) => cam.project(x + dx, y + dy, z + dz);

    const t0 = p(0, 0, h), t1 = p(w, 0, h), t2 = p(w, d, h), t3 = p(0, d, h);
    const b1 = p(w, 0, 0), b2 = p(w, d, 0), b3 = p(0, d, 0);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = stroke;
    ctx.strokeStyle = palette.rim;

    // Left visible face (x=0..w? Actually facing front-left/front-right depending on sign)
    // Standard 45-deg iso: face (+Y) front-left & (+X) front-right
    _poly(ctx, [t3, t2, b2, b3]);
    ctx.fillStyle = lit ? palette.accent : palette.left;
    ctx.fill();
    ctx.stroke();

    _poly(ctx, [t1, t2, b2, b1]);
    ctx.fillStyle = lit ? palette.accent : palette.right;
    ctx.fill();
    ctx.stroke();

    _poly(ctx, [t0, t1, t2, t3]);
    ctx.fillStyle = lit ? palette.accent : palette.top;
    ctx.fill();
    ctx.stroke();

    if (lit && palette.accentGlow) {
      ctx.shadowColor = palette.accentGlow;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = palette.accent;
      _poly(ctx, [t0, t1, t2, t3]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Isometric cylinder (dial gauge, foot, rotor, drum) sorted along Z
  function drawIsoCylinder(ctx, cam, cx, cy, z0, h, r, palette = TONES.obsidian, opts = {}) {
    const { steps = 28, lit = false } = opts;
    const topPts = [];
    const botPts = [];
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      topPts.push(cam.project(px, py, z0 + h));
      botPts.push(cam.project(px, py, z0));
    }

    ctx.save();
    ctx.lineJoin = 'round';
    // Side walls (front-facing quads where depth > center depth)
    const cDepth = cam.depthOf(cx, cy, z0);
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      const aMid = ((i + 0.5) / steps) * Math.PI * 2;
      const mDepth = cam.depthOf(cx + Math.cos(aMid) * r, cy + Math.sin(aMid) * r, z0);
      if (mDepth >= cDepth - 1e-3) {
        _poly(ctx, [topPts[i], topPts[j], botPts[j], botPts[i]]);
        ctx.fillStyle = lit ? palette.accent : (Math.cos(aMid) > 0 ? palette.right : palette.left);
        ctx.fill();
      }
    }
    _poly(ctx, topPts);
    ctx.fillStyle = lit ? palette.accent : palette.top;
    ctx.fill();
    ctx.strokeStyle = palette.rim;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  // Animated signal trace along orthogonal/curved route between two 2D points
  function drawSignalEdge(ctx, pts, progress, pulsePhase, opts = {}) {
    const { color = '#f4a246', baseAlpha = 0.28, width = 3, pulses = 2 } = opts;
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    SC.drawPolylineProgress(ctx, pts, progress, { color, width });

    // Glowing packet moving cleanly along drawn path
    if (progress > 0.05 && pulses > 0) {
      let total = 0;
      const segs = [];
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        segs.push(d);
        total += d;
      }
      ctx.globalAlpha = 1.0;
      for (let p = 0; p < pulses; p++) {
        const u = ((pulsePhase + p / pulses) % 1) * progress;
        const target = u * total;
        let acc = 0;
        for (let i = 1; i < pts.length; i++) {
          const d = segs[i - 1];
          if (acc + d >= target) {
            const k = (target - acc) / Math.max(1e-6, d);
            const px = SC.lerp(pts[i - 1][0], pts[i][0], k);
            const py = SC.lerp(pts[i - 1][1], pts[i][1], k);
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(px, py, width * 2.0, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          acc += d;
        }
      }
    }
    ctx.restore();
  }

  // Crisp Editorial Card Frame (Fig label, short title, live numeric readout in tabular-nums)
  function drawFramedPlate(ctx, box, meta = {}, palette = TONES.obsidian) {
    const { fig = 'FIG. 01', title = '', readout = '', radius = 16 } = meta;
    const { x, y, w, h } = box;
    ctx.save();
    ctx.strokeStyle = palette.rim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = '700 26px "Noto Sans", system-ui, sans-serif';
    if (fig) {
      ctx.globalAlpha = 0.72;
      ctx.fillText(fig, x + 28, y + 44);
    }
    if (title) {
      ctx.globalAlpha = 0.96;
      ctx.textAlign = 'right';
      ctx.fillText(title, x + w - 28, y + 44);
    }
    if (readout) {
      ctx.fillStyle = palette.accent;
      ctx.font = '700 32px monospace';
      ctx.fillText(readout, x + w - 28, y + h - 26);
    }
    ctx.restore();
  }

  global.DiagramKit = {
    TONES,
    createIsoCamera,
    drawIsoBox,
    drawIsoCylinder,
    drawSignalEdge,
    drawFramedPlate,
  };
})(window);
