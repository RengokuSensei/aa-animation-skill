/**
 * Composable procedural pose & motion clips (IK world-space hand/foot targets!).
 * Coordinates are relative to hip center (0, 0), ground at y = +84.
 */
(function (global) {
  'use strict';

  function getMotion(name, t, opts = {}) {
    const mood = opts.mood;
    const sp = opts.speaking ?? false;
    const base = {
      torsoTilt: 0, headTilt: 0, bob: Math.sin(t * 2.4) * 2.0,
      lFoot: [-14, 82], rFoot: [16, 82],
      lHand: [-34, -4], rHand: [42, -16],
      lProp: null, rProp: opts.prop || null,
      mood: mood || 'neutral', speaking: sp, walkAmp: 0,
      lookX: 0.2, lookY: 0,
    };

    if (name === 'walk') {
      const cy = t * (opts.freq || 5.4);
      const sw = 28;
      return {
        ...base,
        torsoTilt: 5,
        bob: -Math.abs(Math.sin(cy)) * 6.0,
        lFoot: [Math.sin(cy) * sw, 82 - Math.max(0, Math.cos(cy)) * 16],
        rFoot: [Math.sin(cy + Math.PI) * sw, 82 - Math.max(0, Math.cos(cy + Math.PI)) * 16],
        lHand: [Math.sin(cy + Math.PI) * 24 - 4, -8],
        rHand: [Math.sin(cy) * 24 + 12, -12],
        walkAmp: 1.0,
      };
    }

    if (name === 'inspect_prism') {
      return {
        ...base, torsoTilt: 10, headTilt: 12 + Math.sin(t * 1.4) * 3,
        lHand: [26, -34 + Math.sin(t * 1.8) * 3],
        rHand: [56, -42 + Math.sin(t * 1.8) * 4],
        rProp: opts.prop ?? 'prism',
        mood: mood || 'focused', lookX: 0.6, lookY: 0.35,
      };
    }

    if (name === 'burn_flame') {
      return {
        ...base, torsoTilt: 4, headTilt: 2 + Math.sin(t * 1.6) * 2,
        lHand: [-22, -26],
        rHand: [56, -54 + Math.sin(t * 2.2) * 3],
        rProp: opts.prop ?? 'flame',
        mood: mood || 'eureka', lookX: 0.7, lookY: -0.2,
      };
    }

    if (name === 'hold_plate') {
      return {
        ...base, torsoTilt: 2, headTilt: -2 + Math.sin(t * 1.2) * 2.5,
        lHand: [18, -32],
        rHand: [54, -52 + Math.sin(t * 1.5) * 3],
        rProp: opts.prop ?? 'glassPlate',
        mood: mood || 'awe', lookX: 0.55, lookY: -0.2,
      };
    }

    if (name === 'peer_scope') {
      return {
        ...base, torsoTilt: 14, headTilt: -10,
        lHand: [36, -52],
        rHand: [56, -68 + Math.sin(t * 1.3) * 2],
        rProp: opts.prop ?? 'telescope',
        mood: mood || 'focused', lookX: 0.85, lookY: -0.45,
      };
    }

    if (name === 'point_sky') {
      return {
        ...base, torsoTilt: -6, headTilt: -18 + Math.sin(t * 1.1) * 3,
        lHand: [-28, -10],
        rHand: [52, -112 + Math.sin(t * 2.0) * 4],
        rProp: opts.prop ?? 'pointer',
        mood: mood || 'awe', lookX: 0.65, lookY: -0.85,
      };
    }

    if (name === 'write_board') {
      return {
        ...base, torsoTilt: 6, headTilt: -4,
        lHand: [-18, -22], lProp: 'notebook',
        rHand: [58 + Math.sin(t * 5.2) * 14, -68 + Math.cos(t * 7.8) * 12],
        rProp: opts.prop ?? 'chalk',
        mood: mood || 'focused', lookX: 0.7, lookY: -0.3,
      };
    }

    if (name === 'eureka') {
      return {
        ...base, torsoTilt: -4, bob: -Math.abs(Math.sin(t * 4.2)) * 8,
        lHand: [-46, -104 + Math.sin(t * 5.2) * 8],
        rHand: [52, -108 + Math.cos(t * 5.2) * 8],
        mood: 'eureka', speaking: true, lookX: 0.4, lookY: -0.3,
      };
    }

    if (name === 'debate') {
      return {
        ...base, torsoTilt: Math.sin(t * 2.6) * 4, headTilt: Math.sin(t * 3.1) * 4,
        lHand: [-28 + Math.sin(t * 3.6) * 12, -32],
        rHand: [48 + Math.cos(t * 4.2) * 16, -48 + Math.sin(t * 3.4) * 14],
        mood: mood || 'skeptical', speaking: true,
      };
    }

    return base;
  }

  global.CharMotions = { getMotion };
})(typeof window !== 'undefined' ? window : globalThis);
