/**
 * Modular body-part drawing routines for articulated 2D characters.
 * Each body part is its own isolated function so clothing, proportions, props,
 * and motion rigs can be edited independently without touching any other part.
 */
(function (global) {
  'use strict';

  const IK = global.CharIK;

  function drawLineCapsule(ctx, x1, y1, x2, y2, r1, r2, fill, ink, lw = 3.2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    const ang = Math.atan2(dy, dx);
    ctx.arc(x2, y2, r2, ang + Math.PI / 2, ang - Math.PI / 2, true);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, ang - Math.PI / 2, ang + Math.PI / 2, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  function drawLeg(ctx, hx, hy, footX, footY, spec, opts = {}) {
    const { pants = '#252B3B', boot = '#2B1F1B', ink = '#141212', l1 = 44, l2 = 42, bend = -1, shade = false } = { ...spec, ...opts };
    const col = shade ? '#151924' : pants;
    const sol = IK.solve2BoneIK(hx, hy, footX, footY, l1, l2, bend);
    drawLineCapsule(ctx, hx, hy, sol.jointX, sol.jointY, 11, 9.5, col, ink, 3.0);
    drawLineCapsule(ctx, sol.jointX, sol.jointY, sol.endX, sol.endY, 9.0, 7.5, col, ink, 3.0);
    // Grounded boot pointing forward
    ctx.save();
    ctx.translate(sol.endX, sol.endY + 3);
    ctx.fillStyle = boot;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.ellipse(9, 2, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return sol;
  }

  function drawScarfOrTail(ctx, ax, ay, color, ink, t, speed = 0) {
    const sway1 = IK.followTrail(t, 2.8 + speed * 2.0, 8 + speed * 14, 0.4);
    const sway2 = IK.followTrail(t, 2.8 + speed * 2.0, 14 + speed * 20, 1.3);
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ax - 8, ay);
    ctx.quadraticCurveTo(ax - 22 - sway1 * 0.5, ay + 24, ax - 34 - sway2, ay + 50);
    ctx.lineTo(ax - 20 - sway2, ay + 54);
    ctx.quadraticCurveTo(ax - 8 - sway1 * 0.4, ay + 26, ax + 6, ay + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawTorso(ctx, spec, pose, t) {
    const {
      coat = '#E8E2D5', coatStyle = 'labcoat', shirt = '#365B7F', tie = '#D95B43',
      rim = 'rgba(255,232,185,0.28)', ink = '#141212', scarf = null,
    } = spec;
    const tilt = IK.deg2rad(pose.torsoTilt || 0);
    const breathe = Math.sin(t * 2.4) * 1.8;

    ctx.save();
    ctx.rotate(tilt);

    if (scarf) drawScarfOrTail(ctx, -18, -72, scarf, ink, t, pose.walkAmp || 0);

    // Coat silhouette by period/style
    ctx.fillStyle = coat;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    if (coatStyle === 'frock' || coatStyle === 'parka') {
      const flare = coatStyle === 'parka' ? 42 : 34;
      ctx.moveTo(-26, -74 + breathe);
      ctx.lineTo(26, -74 + breathe);
      ctx.quadraticCurveTo(38, -28, flare, 22);
      ctx.lineTo(-flare, 22);
      ctx.quadraticCurveTo(-38, -28, -26, -74 + breathe);
    } else if (coatStyle === 'kurta') {
      ctx.moveTo(-25, -74 + breathe);
      ctx.lineTo(25, -74 + breathe);
      ctx.quadraticCurveTo(32, -24, 30, 18);
      ctx.lineTo(-30, 18);
      ctx.quadraticCurveTo(-32, -24, -25, -74 + breathe);
    } else if (coatStyle === 'dress') {
      ctx.moveTo(-24, -72 + breathe);
      ctx.lineTo(24, -72 + breathe);
      ctx.quadraticCurveTo(22, -32, 40, 22);
      ctx.lineTo(-40, 22);
      ctx.quadraticCurveTo(-22, -32, -24, -72 + breathe);
    } else {
      ctx.moveTo(-28, -74 + breathe);
      ctx.lineTo(28, -74 + breathe);
      ctx.quadraticCurveTo(34, -26, 32, 16);
      ctx.lineTo(-32, 16);
      ctx.quadraticCurveTo(-34, -26, -28, -74 + breathe);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft subtle rim stroke inside right coat edge (zero boxy overflow!)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    // Shirt collar / V-neck / tie (except kurta)
    if (coatStyle !== 'parka' && coatStyle !== 'kurta') {
      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.moveTo(-12, -74 + breathe);
      ctx.lineTo(12, -74 + breathe);
      ctx.lineTo(0, -40 + breathe);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (tie) {
        ctx.fillStyle = tie;
        ctx.beginPath();
        ctx.moveTo(-3.5, -66 + breathe);
        ctx.lineTo(3.5, -66 + breathe);
        ctx.lineTo(5, -42 + breathe);
        ctx.lineTo(0, -34 + breathe);
        ctx.lineTo(-5, -42 + breathe);
        ctx.closePath();
        ctx.fill();
      }
      // Buttons
      ctx.fillStyle = ink;
      [-26, -12, 2].forEach((by) => {
        ctx.beginPath(); ctx.arc(4, by, 2.3, 0, Math.PI * 2); ctx.fill();
      });
    } else if (coatStyle === 'parka') {
      // Horizontal stitched baffle seams
      ctx.strokeStyle = 'rgba(20,18,18,0.28)';
      ctx.lineWidth = 2.0;
      [-52, -30, -8].forEach((sy) => { ctx.beginPath(); ctx.moveTo(-32, sy); ctx.lineTo(32, sy); ctx.stroke(); });
      ctx.strokeStyle = ink;
    }

    ctx.restore();
  }

  function drawProp(ctx, prop, t, ink) {
    if (!prop) return;
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    if (prop === 'prism') {
      // Glowing glass equilateral prism scattering a tiny rainbow!
      const g = ctx.createLinearGradient(0, -18, 18, 14);
      g.addColorStop(0, 'rgba(224,242,254,0.92)');
      g.addColorStop(1, 'rgba(125,211,252,0.72)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(22, 12); ctx.lineTo(-18, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Tiny animated dispersion fan
      ctx.globalAlpha = 0.55;
      ['#a855f7', '#38bdf8', '#22c55e', '#facc15', '#ef4444'].forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(54, -18 + i * 10 + Math.sin(t * 2 + i) * 1.5); ctx.stroke();
      });
    } else if (prop === 'flame') {
      // Bunsen / spirit burner emitting glowing sodium/helium test flame!
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(-6, -2, 12, 22); ctx.strokeRect(-6, -2, 12, 22);
      const flick = Math.sin(t * 19) * 3.5;
      const fg = ctx.createRadialGradient(0, -20, 2, 0, -20, 24);
      fg.addColorStop(0, '#FFFBEB'); fg.addColorStop(0.5, '#FACC15'); fg.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -20, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FDE047'; ctx.beginPath();
      ctx.moveTo(-7, -2); ctx.quadraticCurveTo(-8, -22, flick, -34); ctx.quadraticCurveTo(8, -22, 7, -2); ctx.closePath();
      ctx.fill();
    } else if (prop === 'glassPlate') {
      // Henry Draper's 1872 wet-collodion Vega spectrum glass plate!
      ctx.fillStyle = 'rgba(186,230,253,0.72)';
      ctx.fillRect(-10, -34, 40, 28); ctx.strokeRect(-10, -34, 40, 28);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-5, -24, 30, 8);
      ctx.fillStyle = '#f8fafc';
      [-2, 4, 12, 20].forEach((lx) => ctx.fillRect(lx, -24, 2, 8));
    } else if (prop === 'notebook') {
      ctx.fillStyle = '#efe5d0'; ctx.fillRect(-6, -22, 28, 34); ctx.strokeRect(-6, -22, 28, 34);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
      [-14, -7, 0, 7].forEach((ly) => { ctx.beginPath(); ctx.moveTo(-1, ly); ctx.lineTo(17, ly); ctx.stroke(); });
    } else if (prop === 'pointer' || prop === 'chalk') {
      ctx.strokeStyle = prop === 'chalk' ? '#f8fafc' : '#d9a441';
      ctx.lineWidth = prop === 'chalk' ? 4.5 : 4.0;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(prop === 'chalk' ? 18 : 68, prop === 'chalk' ? -6 : -36); ctx.stroke();
    } else if (prop === 'telescope') {
      ctx.fillStyle = '#d9a441';
      ctx.save(); ctx.rotate(-0.48);
      ctx.fillRect(-10, -7, 68, 14); ctx.strokeRect(-10, -7, 68, 14);
      ctx.restore();
    } else if (prop === 'foilCoil') {
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-8, -16, 28, 18); ctx.strokeRect(-8, -16, 28, 18);
      ctx.strokeStyle = '#c86d3b'; ctx.lineWidth = 3;
      [-2, 5, 12].forEach((cx) => { ctx.beginPath(); ctx.moveTo(cx, -18); ctx.lineTo(cx, 4); ctx.stroke(); });
    }
    ctx.restore();
  }

  function drawArm(ctx, sx, sy, handX, handY, spec, opts = {}) {
    const {
      coat = '#E8E2D5', skin = '#EBC29E', ink = '#141212',
      l1 = 36, l2 = 34, bend = 1, prop = null, t = 0,
    } = { ...spec, ...opts };
    const sol = IK.solve2BoneIK(sx, sy, handX, handY, l1, l2, bend);
    drawLineCapsule(ctx, sx, sy, sol.jointX, sol.jointY, 9.2, 8.0, coat, ink, 3.0);
    drawLineCapsule(ctx, sol.jointX, sol.jointY, sol.endX, sol.endY, 7.8, 6.5, coat, ink, 3.0);
    // Hand socket
    ctx.fillStyle = skin; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(sol.endX, sol.endY, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (prop) {
      ctx.save(); ctx.translate(sol.endX, sol.endY); drawProp(ctx, prop, t, ink); ctx.restore();
    }
    return sol;
  }

  function drawHead(ctx, hx, hy, spec, pose, t, seed = 0) {
    const {
      skin = '#EBC29E', hair = '#3A2820', hairStyle = 'wavy', hat = 'none',
      glasses = false, mustache = false, beard = false, ink = '#141212',
    } = spec;
    const tilt = IK.deg2rad(pose.headTilt || 0);
    const mood = pose.mood || 'neutral';
    const lookX = pose.lookX || 0, lookY = pose.lookY || 0;
    const blinkCycle = (t + seed * 1.13) % 3.2;
    const eyeOpen = blinkCycle > 3.06 ? 0.12 : 1.0;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(tilt);

    // Neck
    ctx.fillStyle = skin; ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.roundRect(-8, 18, 16, 20, 6); ctx.fill(); ctx.stroke();
    // Ear
    ctx.beginPath(); ctx.arc(-28, 2, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Parka back hood drawn BEHIND face oval so face is never covered!
    if (hat === 'parkaHood') {
      ctx.fillStyle = spec.coat || '#991b1b';
      ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.arc(-3, -2, 37, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#F1F5F9'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(-1, -2, 32, Math.PI * 0.55, Math.PI * 1.55); ctx.stroke();
    }
    // Head oval
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(0, 0, 29, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rosy cheek accent
    ctx.fillStyle = 'rgba(225, 110, 96, 0.24)';
    ctx.beginPath(); ctx.ellipse(15, 9, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();

    // Hair styles
    ctx.fillStyle = hair; ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
    if (hairStyle === 'bun') {
      ctx.beginPath(); ctx.arc(-24, -18, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -10, 29.5, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(8, -19, -29, -8); ctx.fill(); ctx.stroke();
    } else if (hairStyle === 'curly') {
      [[-20, -22, 12], [-6, -29, 13], [11, -27, 12], [24, -16, 10], [-28, -8, 9]].forEach(([a, b, r]) => {
        ctx.beginPath(); ctx.arc(a, b, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (hairStyle === 'baldSides') {
      ctx.beginPath(); ctx.arc(-26, -4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(26, -4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-29, -5);
      ctx.bezierCurveTo(-32, -39, 14, -44, 29, -12);
      ctx.quadraticCurveTo(18, -19, 3, -16);
      ctx.quadraticCurveTo(-14, -13, -29, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Optional Hat (parkaHood drawn earlier behind face!)
    if (hat === 'tophat') {
      ctx.fillStyle = '#18181f';
      ctx.beginPath(); ctx.roundRect(-34, -29, 68, 7, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-21, -68, 42, 40, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a441'; ctx.fillRect(-21, -37, 42, 6);
    }

    // Eyes (3/4 documentary facing right)
    [-5, 13].forEach((ex) => {
      ctx.save(); ctx.translate(ex, -2); ctx.scale(1, eyeOpen);
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 6.2, 7.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (eyeOpen > 0.3) {
        ctx.fillStyle = '#1A1816';
        ctx.beginPath(); ctx.arc(1.8 + lookX * 2.2, 0.4 + lookY * 2.2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(2.9 + lookX * 2.2, -1.2 + lookY * 2.2, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    // Brows
    const bRaise = mood === 'eureka' || mood === 'awe' ? -4.5 : (mood === 'skeptical' ? -2 : 0);
    const bTilt = mood === 'skeptical' ? 3.5 : (mood === 'focused' ? -2 : 0);
    ctx.strokeStyle = hair; ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-12, -13 + bRaise); ctx.quadraticCurveTo(-5, -16 + bRaise, 1, -13 + bRaise + bTilt);
    ctx.moveTo(6, -13 + bRaise - bTilt); ctx.quadraticCurveTo(13, -16 + bRaise, 20, -13 + bRaise);
    ctx.stroke();

    // Glasses
    if (glasses) {
      ctx.strokeStyle = '#2A231E'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-5, -2, 8.8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, -2, 8.8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(5, -2); ctx.moveTo(-14, -3); ctx.lineTo(-27, -4); ctx.stroke();
    }

    // Nose
    ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(5, 6, 3.6, -0.5, 1.9); ctx.stroke();

    // Beard / Mustache
    if (beard) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(4, 15, 22, 0.08 * Math.PI, 0.92 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (mustache) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.ellipse(0, 12.5, 7.5, 3.2, -0.15, 0, Math.PI * 2);
      ctx.ellipse(10, 12.5, 7.5, 3.2, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Mouth (viseme lip-sync!)
    const talk = pose.speaking ? Math.abs(Math.sin(t * 13.5)) : 0;
    ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
    if (mood === 'eureka' || mood === 'awe' || talk > 0.42) {
      ctx.fillStyle = '#7A2525';
      ctx.beginPath(); ctx.ellipse(5, 18, 6.2, 3.2 + talk * 3.8 + (mood === 'awe' ? 2.5 : 0), 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (mood === 'skeptical') {
      ctx.beginPath(); ctx.moveTo(-1, 18); ctx.quadraticCurveTo(5, 16, 12, 19); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(5, 15, 7.5, 0.2, Math.PI - 0.2); ctx.stroke();
    }

    // Eureka lightbulb pop!
    if (mood === 'eureka') {
      const pop = 0.88 + 0.12 * Math.sin(t * 9);
      ctx.save(); ctx.translate(34, -40); ctx.scale(pop, pop);
      ctx.fillStyle = '#FFE066'; ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#FFE066';
      for (let r = 0; r < 5; r++) {
        const a = -Math.PI * 0.9 + (r * Math.PI * 0.8) / 4;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  global.CharParts = { drawLeg, drawTorso, drawArm, drawHead, drawProp, drawScarfOrTail };
})(typeof window !== 'undefined' ? window : globalThis);
