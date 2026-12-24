/**
 * Analytic 2-bone Inverse Kinematics & timing utilities for modular 2D characters.
 * Zero external dependencies — deterministic for window.seek(t).
 */
(function (global) {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const deg2rad = (d) => (d * Math.PI) / 180;
  const rad2deg = (r) => (r * 180) / Math.PI;

  /** Snap time to 12 fps "on twos" for classic cel-animated character charm. */
  function onTwos(t, fps = 12) {
    return Math.floor(t * fps + 1e-6) / fps;
  }

  /** OpenIK-style Soft IK reach ease (prevents popping/snapping near full limb extension). */
  function softenReach(distance, maxReach, softness = 0.08) {
    if (softness <= 0 || maxReach <= 0) return distance;
    const s = clamp(softness, 0, 0.5);
    const softLen = s * maxReach;
    const hardReach = maxReach - softLen;
    if (distance <= hardReach) return distance;
    return hardReach + softLen * (1 - Math.exp(-(distance - hardReach) / softLen));
  }

  /**
   * Solve planar 2-bone IK from shoulder/hip (sx, sy) to target (tx, ty).
   * @param {number} bend      +1 or -1 (elbow/knee bend side)
   * @param {number} softness  0..0.5 OpenIK exponential reach ease (default 0.06)
   * @returns {{ jointX: number, jointY: number, endX: number, endY: number, a1: number, a2: number }}
   */
  function solve2BoneIK(sx, sy, tx, ty, l1, l2, bend = 1, softness = 0.06) {
    const dx = tx - sx;
    const dy = ty - sy;
    const rawD = Math.hypot(dx, dy) || 1e-5;
    const minD = Math.abs(l1 - l2) + 0.5;
    const maxD = l1 + l2 - 0.5;
    const d = clamp(softenReach(rawD, maxD, softness), minD, maxD);

    const baseAng = Math.atan2(dy, dx);
    const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const alpha = Math.acos(cosA) * (bend >= 0 ? 1 : -1);
    const a1 = baseAng + alpha;

    const jx = sx + Math.cos(a1) * l1;
    const jy = sy + Math.sin(a1) * l1;
    const ex = jx + ((sx + (dx / rawD) * d) - jx);
    const ey = jy + ((sy + (dy / rawD) * d) - jy);
    const a2 = Math.atan2(ey - jy, ex - jx);
    return { jointX: jx, jointY: jy, endX: ex, endY: ey, a1, a2 };
  }

  /** Blend two numeric pose dicts cleanly (scalars only). */
  function blendPose(a, b, u) {
    const out = Object.assign({}, a, b);
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    keys.forEach((k) => {
      if (typeof a[k] === 'number' && typeof b[k] === 'number') {
        out[k] = lerp(a[k], b[k], u);
      }
    });
    return out;
  }

  /**
   * 3-point damped spring wave for cloth/scarf/coat tails (seek-safe analytical).
   */
  function followTrail(t, freq = 3.2, amp = 8, phase = 0) {
    return Math.sin(t * freq + phase) * amp + Math.sin(t * freq * 1.9 + phase) * (amp * 0.35);
  }

  const CharIK = { clamp, lerp, deg2rad, rad2deg, onTwos, softenReach, solve2BoneIK, blendPose, followTrail };
  global.CharIK = CharIK;
  if (typeof module !== 'undefined') module.exports = CharIK;
})(typeof window !== 'undefined' ? window : globalThis);
