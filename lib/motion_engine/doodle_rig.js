/**
 * AA Animation Skill — Hand-Drawn Ink, Hatching & Calligraphic Stroke Engine
 * Adapted cleanly from alexgreensh/anidoodle (Apache-2.0) drawingMarks geometry.
 *
 * Every stroke and hatch set is generated ONCE deterministically from (pts, seed) so lines
 * draw on progressively without frame-to-frame boiling, keeping tapered pen profiles intact.
 */
(function (global) {
  'use strict';

  const SC = global.StageCore;

  function distPts(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }

  function polyLength(pts) {
    let s = 0;
    for (let i = 1; i < pts.length; i++) s += distPts(pts[i - 1], pts[i]);
    return s;
  }

  function densify(pts, step = 4) {
    if (pts.length < 2) return pts.slice();
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const n = Math.max(1, Math.ceil(distPts(a, b) / step));
      for (let k = 1; k <= n; k++) {
        const u = k / n;
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
      }
    }
    return out;
  }

  // Tapered pressure profile: quick initial land, steady mid hold, natural tip lift
  function pressureProfile(t, taper = 1.0) {
    const enter = Math.pow(SC.clamp(t / 0.14, 0, 1), 0.6);
    const exit = Math.pow(SC.clamp((1 - t) / 0.36, 0, 1), 0.72);
    return (1 - taper) + taper * Math.max(0.22, enter * exit);
  }

  function extrudeOutline(centerline, width, taper) {
    const n = centerline.length;
    const left = [], right = [];
    for (let i = 0; i < n; i++) {
      const p = centerline[i];
      const prev = centerline[Math.max(0, i - 1)];
      const next = centerline[Math.min(n - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const hw = (width * pressureProfile(n > 1 ? i / (n - 1) : 0.5, taper)) * 0.5;
      left.push([p[0] - (dy / len) * hw, p[1] + (dx / len) * hw]);
      right.push([p[0] + (dy / len) * hw, p[1] - (dx / len) * hw]);
    }
    return left.concat(right.reverse());
  }

  function clipCenterline(centerline, p) {
    if (p >= 1) return centerline;
    const idxFloat = (centerline.length - 1) * SC.clamp(p, 0, 1);
    const i = Math.floor(idxFloat);
    const f = idxFloat - i;
    const head = centerline.slice(0, i + 1);
    if (f > 1e-6 && i + 1 < centerline.length) {
      const a = centerline[i], b = centerline[i + 1];
      head.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    return head.length > 1 ? head : centerline.slice(0, 2);
  }

  /** Build a frozen, seek-safe calligraphic stroke with variable pressure ends. */
  function buildInkStroke(pts, opts = {}) {
    const { width = 5, color = '#f3ead7', alpha = 0.95, taper = 0.85, step = 5 } = opts;
    const cl = densify(pts, step);
    const len = polyLength(cl);
    const fullPoly = extrudeOutline(cl, width, taper);
    return {
      cost: Math.max(12, len),
      draw(ctx, p = 1.0) {
        if (p <= 0.005 || cl.length < 2) return;
        const poly = p >= 0.999 ? fullPoly : extrudeOutline(clipCenterline(cl, p), width, taper);
        if (poly.length < 3) return;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(poly[0][0], poly[0][1]);
        for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      },
    };
  }

  /** Point-in-polygon helper for deterministic clipped woodcut/pen hatching. */
  function inPolygon(poly, x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  /** Generate frozen, deterministic hatching strokes clipped inside an arbitrary polygon. */
  function buildPolyHatch(polyPts, opts = {}) {
    const { ang = -0.62, gap = 11, width = 2.4, color = '#f3ead7', alpha = 0.42, seed = 101 } = opts;
    const rng = SC.mulberry32(seed);
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    polyPts.forEach(([x, y]) => {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    });
    const cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5;
    const radius = Math.hypot(maxX - minX, maxY - minY) * 0.5 + gap;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const toWorld = (u, v) => [cx + u * cs - v * sn, cy + u * sn + v * cs];

    const strokes = [];
    for (let v = -radius; v <= radius; v += gap * (0.85 + rng() * 0.35)) {
      let runStart = NaN;
      for (let u = -radius; u <= radius + 3; u += 3) {
        const [wx, wy] = toWorld(u, v);
        const inside = u <= radius && inPolygon(polyPts, wx, wy);
        if (inside && Number.isNaN(runStart)) runStart = u;
        if (!inside && !Number.isNaN(runStart)) {
          const u0 = runStart, u1 = u - 3;
          runStart = NaN;
          if (u1 - u0 > 8) {
            const p0 = toWorld(u0, v + (rng() - 0.5) * 2.2);
            const pm = toWorld((u0 + u1) * 0.5, v + (rng() - 0.5) * 3.0);
            const p1 = toWorld(u1, v + (rng() - 0.5) * 2.2);
            const st = buildInkStroke([p0, pm, p1], { width: width * (0.8 + rng() * 0.4), color, alpha, taper: 0.9 });
            st.cost *= 0.45;
            strokes.push(st);
          }
        }
      }
    }
    return strokes;
  }

  /** Draw a list of ink strokes sequentially proportional to stroke cost at overall progress u in [0,1]. */
  function drawInkSequence(ctx, strokes, progress) {
    if (!strokes.length || progress <= 0) return;
    let total = 0;
    for (const s of strokes) total += s.cost;
    const target = SC.clamp(progress, 0, 1) * total;
    let acc = 0;
    for (const s of strokes) {
      if (acc >= target) break;
      const local = SC.clamp((target - acc) / Math.max(1e-6, s.cost), 0, 1);
      s.draw(ctx, local);
      acc += s.cost;
    }
  }

  global.DoodleRig = {
    buildInkStroke,
    buildPolyHatch,
    drawInkSequence,
    pressureProfile,
  };
})(window);
