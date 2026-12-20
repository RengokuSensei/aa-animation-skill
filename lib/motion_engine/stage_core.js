/**
 * UPSC Documentary Studio — Deterministic Stage Core (1920x1080)
 * Synthesized from:
 *  - iart-ai/motion-skills (deterministic seek, PRNG, claim/placeFree, ink/paper)
 *  - heygen-com/hyperframes (Vector Law, cut-the-curve, zoom-through, nudge curve)
 *  - syklayou-glitch/video-shotcraft (R1-R4, Q1-Q11 pixel legibility & safe bands)
 *  - ClaudeAnimationBase (springs, kf(), camera projection)
 */
(function (global) {
  'use strict';

  const W = 1920;
  const H = 1080;

  // Safe typography & subtitle bands at 1080p (video-shotcraft Q11 + anything2explainer)
  const SAFE = {
    W, H,
    MARGIN_X: 110,
    MARGIN_TOP: 80,
    SUBTITLE_TOP: 930,   // Keep moving elements clear of y=930..1040 subtitle/progress band
    SUBTITLE_BOTTOM: 1045,
    MIN_TITLE_PX: 60,    // Narrative titles >= 56px (60px recommended)
    MIN_LABEL_PX: 32,    // Supporting labels/dates/captions >= 32px
  };

  // ---------- Deterministic Math & Seeded PRNG (never Math.random!) ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-9, b - a));

  function mulberry32(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash2(a, b) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(
      lerp(hash2(xi, yi), hash2(xi + 1, yi), u),
      lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u),
      v
    );
  }

  // ---------- Easing & Physics Curves ----------
  const easeInOutCubic = (x) => {
    x = clamp(x);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const easeInPower3 = (x) => Math.pow(clamp(x), 3);
  const easeInPower4 = (x) => Math.pow(clamp(x), 4);
  const easeOutPower4 = (x) => 1 - Math.pow(1 - clamp(x), 4);
  const easeOutExpo = (x) => { x = clamp(x); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };
  const backOut = (x, s = 1.45) => {
    x = clamp(x);
    return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  };

  // Damped spring impulse starting at t0 (0 before t0)
  const springImpulse = (t, t0, k = 6.5, w = 18) =>
    t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));

  // HyperFrames §7 Nudge Curve: 10% distance / 20% time ramp-in -> 65% dist / 18% time linear burst -> 25% dist / 62% time power4.out settle
  function nudgeCurve(u) {
    u = clamp(u);
    if (u < 0.20) {
      const k = u / 0.20;
      return 0.10 * (k * k * k);
    }
    if (u < 0.38) {
      const k = (u - 0.20) / 0.18;
      return 0.10 + 0.65 * k;
    }
    const k = (u - 0.38) / 0.62;
    return 0.75 + 0.25 * (1 - Math.pow(1 - k, 4));
  }

  // Keyframe interpolator: kf(t, [[t0, v0], [t1, v1], ...], easeFn)
  function kf(t, keys, easeFn = easeInOutCubic) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) {
        const [t0, v0] = keys[i - 1];
        const [t1, v1] = keys[i];
        const k = easeFn(seg(t, t0, t1));
        return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], k)) : lerp(v0, v1, k);
      }
    }
    return keys[keys.length - 1][1];
  }

  // ---------- HyperFrames Vector Law Seam Transitions ----------
  // Exit & Entry match axis, signed direction, and velocity at the cut!
  // Default travel = ~12% of 1920px = 230px (never full off-screen slides).
  function cutTheCurveExit(u, travel = 230, dir = -1) {
    u = clamp(u);
    const offset = dir * travel * easeInPower4(u);
    // Exit opacity completes by ~30% of travel / ~75% of window so no ghosting smear
    const opacity = 1 - clamp(u / 0.78);
    const blur = 8 * Math.pow(u, 2);
    return { offset, opacity, blur };
  }

  function cutTheCurveEntry(u, travel = 230, dir = -1) {
    u = clamp(u);
    // Continues in SAME direction `dir` (so if dir=-1 leftward, enters from +travel -> 0)
    const offset = -dir * travel * (1 - easeOutPower4(u));
    // Ignites mid-path at 0.35 opacity (never 0->1 pop!)
    const opacity = lerp(0.35, 1.0, easeOutCubic(clamp(u / 0.65)));
    const blur = 8 * Math.pow(1 - u, 2);
    return { offset, opacity, blur };
  }

  // Z-axis seams (Z sign MUST match: push grows on both sides; pull shrinks on both sides)
  function zoomThroughExit(u, maxBlur = 14) {
    u = clamp(u);
    return { scale: lerp(1.0, 1.22, easeInPower3(u)), opacity: 1 - u * 0.85, blur: maxBlur * u };
  }
  function zoomThroughEntry(u, maxBlur = 14) {
    u = clamp(u);
    return { scale: lerp(0.76, 1.0, easeOutExpo(u)), opacity: lerp(0.15, 1.0, easeOutExpo(u)), blur: maxBlur * (1 - u) };
  }
  function inverseZoomExit(u, maxBlur = 14) {
    u = clamp(u);
    return { scale: lerp(1.0, 0.80, easeInPower3(u)), opacity: 1 - u * 0.85, blur: maxBlur * u };
  }
  function inverseZoomEntry(u, maxBlur = 14) {
    u = clamp(u);
    return { scale: lerp(1.24, 1.0, easeOutExpo(u)), opacity: lerp(0.15, 1.0, easeOutExpo(u)), blur: maxBlur * (1 - u) };
  }

  // ---------- Layout & Collision Guard ----------
  let _LAYOUT = [];
  function resetLayout() {
    _LAYOUT = [];
    global.LAYOUT = _LAYOUT;
  }
  function claimBox(ctx, id, kind, x, y, w, h, meta = null) {
    const m = ctx.getTransform();
    const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [
      m.a * px + m.c * py + m.e,
      m.b * px + m.d * py + m.f,
    ]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const entry = {
      id, kind,
      x: Math.min(...xs), y: Math.min(...ys),
      w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
    };
    if (meta && typeof meta === 'object') Object.assign(entry, meta);
    _LAYOUT.push(entry);
  }
  // Register readable text block so render_seek.py verifies collisions AND reading-time duration (readcheck).
  function claimText(ctx, id, text, x, y, w, h, opts = {}) {
    claimBox(ctx, id, 'text', x, y, w, h, { text: String(text || ''), pass: Boolean(opts.pass) });
  }
  function placeFree(w, h, candidates) {
    const free = ([x, y]) =>
      _LAYOUT.every((o) => x + w <= o.x || o.x + o.w <= x || y + h <= o.y || o.y + o.h <= y);
    return candidates.find(free) || candidates[0];
  }

  // ---------- Tactile Documentary Visual Helpers ----------
  function createPaperCanvas(bgHex = '#101218', dotHex = 'rgba(255,255,255,0.035)', seed = 42, vignetteAmt = 0.35) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const p = c.getContext('2d');
    const r = mulberry32(seed);
    p.fillStyle = bgHex;
    p.fillRect(0, 0, W, H);
    // Subtle grain
    p.fillStyle = dotHex;
    for (let i = 0; i < 45000; i++) {
      p.fillRect(r() * W, r() * H, 1.3, 1.3);
    }
    if (vignetteAmt > 0) {
      const g = p.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${vignetteAmt})`);
      p.fillStyle = g;
      p.fillRect(0, 0, W, H);
    }
    return c;
  }

  function drawKenBurnsPhoto(ctx, img, box, progress, o = {}) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const {
      zoomStart = 1.0, zoomEnd = 1.07,
      panX = 0, panY = 0,
      radius = 14, borderCol = 'rgba(255,245,220,0.22)', borderW = 2,
      shadow = true, focusY = 0.35, alpha = 1, sepia = 0, contrast = 1.06,
    } = o;
    const { x, y, w, h } = box;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 16;
    }
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = '#0c0e14';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip();

    const z = lerp(zoomStart, zoomEnd, clamp(progress));
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const coverScale = Math.max(w / iw, h / ih) * z;
    const dw = iw * coverScale, dh = ih * coverScale;
    const dx = x + (w - dw) * 0.5 + panX * progress;
    const dy = y + (h - dh) * focusY + panY * progress;

    if (sepia > 0 || contrast !== 1) {
      ctx.filter = `sepia(${sepia}) contrast(${contrast})`;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = 'none';

    // Subtle film edge darkening inside card
    const inner = ctx.createLinearGradient(x, y, x, y + h);
    inner.addColorStop(0, 'rgba(0,0,0,0.12)');
    inner.addColorStop(0.7, 'rgba(0,0,0,0)');
    inner.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = inner;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    if (borderW > 0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = borderW;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPolylineProgress(ctx, pts, progress, style = {}) {
    const p = clamp(progress);
    if (p <= 0 || pts.length < 2) return;
    const { color = '#f4c56a', width = 4, glow = 0, dash = null } = style;
    // Compute total length
    let total = 0;
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d);
      total += d;
    }
    const target = total * p;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    if (glow > 0) {
      ctx.shadowColor = color;
      ctx.shadowBlur = glow;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = segs[i - 1];
      if (acc + d <= target) {
        ctx.lineTo(pts[i][0], pts[i][1]);
        acc += d;
      } else {
        const k = (target - acc) / Math.max(1e-9, d);
        ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k));
        break;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // Circular radial-gradient canvas sprite so Three.js PointsMaterial stars never render as squares
  function createStarSpriteCanvas(size = 64) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    const r = size * 0.5;
    const g = gctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255,255,255,1.0)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.65, 'rgba(255,255,255,0.20)');
    g.addColorStop(1, 'rgba(255,255,255,0.0)');
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  // ---------- AA Animation v5.1 Monochrome Ink + 1 Accent Color Scripts (html-anime closed hex rule) ----------
  const LOOKS = {
    wall: { bg: '#0c0907', surface: '#1b1410', ink: '#f6f3ec', accent: '#c95c38', muted: '#9f9486', vignette: 0.72 },
    slate: { bg: '#080a0c', surface: '#12171d', ink: '#eff2f5', accent: '#70b2b6', muted: '#8a95a3', vignette: 0.68 },
    charcoal: { bg: '#090909', surface: '#161618', ink: '#f6f3ec', accent: '#f6ce2e', muted: '#9c9890', vignette: 0.72 },
    paper: { bg: '#dcd8d0', surface: '#efe6d4', ink: '#281e16', accent: '#a81c18', muted: '#6a5d50', vignette: 0.40 },
    studio: { bg: '#d6d4d0', surface: '#f6f3ec', ink: '#18181b', accent: '#ba5634', muted: '#605c58', vignette: 0.28 },
    blueprint: { bg: '#0c1e3c', surface: '#112a54', ink: '#f2f6ff', accent: '#f6ce2e', muted: '#8eaad4', vignette: 0.56 },
    night: { bg: '#07090f', surface: '#0e1320', ink: '#f6f3ec', accent: '#deb034', muted: '#94a0b8', vignette: 0.76 },
    mono_crimson: { bg: '#070708', surface: '#141313', ink: '#f0ebe1', accent: '#e02a1e', muted: '#9c9790', vignette: 0.62, maxAccentPct: 5.5 },
    mono_amber: { bg: '#070708', surface: '#141312', ink: '#f0ebe1', accent: '#f5931e', muted: '#9e978e', vignette: 0.62, maxAccentPct: 5.5 },
    mono_cyan: { bg: '#060709', surface: '#111417', ink: '#eef1f4', accent: '#38bdf8', muted: '#9098a3', vignette: 0.62, maxAccentPct: 5.5 },
  };

  // Interpolate camera zoom in log space so zoom speed feels constant across scales
  function logZoom(z0, z1, u) {
    const t = clamp(u);
    return Math.exp(lerp(Math.log(Math.max(1e-4, z0)), Math.log(Math.max(1e-4, z1)), t));
  }

  // BPM clock & bar/beat helpers + subtle decaying beat camera punch (motion-design / shot-director)
  function beatGrid(bpm, t, beatsPerBar = 4) {
    const beatLen = 60.0 / Math.max(1e-3, bpm);
    const totalBeats = t / beatLen;
    const beatIndex = Math.floor(totalBeats);
    const barIndex = Math.floor(beatIndex / beatsPerBar);
    return {
      beatLen,
      barLen: beatLen * beatsPerBar,
      beatIndex,
      barIndex,
      beatFrac: totalBeats - beatIndex,
      barFrac: (totalBeats % beatsPerBar) / beatsPerBar,
    };
  }

  function beatPunch(bpm, t, dropTime = 0, amp = 0.014, decay = 8.0) {
    if (t < dropTime) return 0;
    const g = beatGrid(bpm, t - dropTime);
    const localT = g.beatFrac * g.beatLen;
    return amp * Math.exp(-decay * localT);
  }

  // Fit terminal/code line monospace font size cleanly to 80% of container width, capped <= 72px
  function fitMonospacePx(frameWidth, longestLineChars, maxPx = 72) {
    const px = (0.8 * frameWidth) / Math.max(1, 0.6 * longestLineChars);
    return Math.min(maxPx, Math.max(18, Math.round(px)));
  }

  // Tabular rounded counter formatting (zero width jitter across frames)
  function formatCounter(val, opts = {}) {
    const { locale = 'en-US', style = 'decimal', currency = 'USD', decimals = 0 } = opts;
    const factor = Math.pow(10, decimals);
    const rounded = decimals > 0 ? Math.round(val * factor) / factor : Math.round(val);
    const fmt = { style, minimumFractionDigits: decimals, maximumFractionDigits: decimals };
    if (style === 'currency') fmt.currency = currency;
    return new Intl.NumberFormat(locale, fmt).format(rounded);
  }

  // Project Three.js Vector3 world coordinate to 1920x1080 CSS pixel anchor
  function project3Dto2D(vec3, camera, width = W, height = H) {
    const p = vec3.clone().project(camera);
    return {
      x: (p.x * 0.5 + 0.5) * width,
      y: (-p.y * 0.5 + 0.5) * height,
      visible: p.z >= -1 && p.z <= 1,
    };
  }

  // Quantize character/ink cel time to twos (default 12 fps) while keeping camera motion smooth (30/60 fps)
  function animateOnTwos(t, celFps = 12) {
    return Math.floor(Math.max(0, t) * celFps) / celFps;
  }

  // Thin-lens split dolly + focal-length parallax & CoC bokeh radius (ported from video-system/toon/stage/lens.py)
  function thinLensParallax(z, zoom = 1.0, focusZ = 0.0, aperture = 1.2) {
    const CAM_DIST = 1000.0, DOLLY = 0.35, COC_K = 15.0, NEAR_CLIP = 0.06;
    const zSafe = Math.max(1e-4, zoom);
    const dZ = CAM_DIST / Math.pow(zSafe, DOLLY);
    const fZ = Math.pow(zSafe, 1.0 - DOLLY);
    const dist = dZ + z;
    const df = dZ + focusZ;
    if (dist < NEAR_CLIP * CAM_DIST || CAM_DIST + z <= 0) {
      return { visible: false, scale: 0, pan: 0, cocPx: 0 };
    }
    const scale = (fZ * (CAM_DIST + z)) / dist;
    const pan = (fZ * CAM_DIST) / dist;
    const cocPx = aperture > 0 && df > 1e-3
      ? Math.min(120.0, aperture * COC_K * fZ * CAM_DIST * Math.abs(1.0 / dist - 1.0 / df))
      : 0.0;
    return { visible: true, scale, pan, cocPx };
  }

  global.StageCore = {
    W, H, SAFE, LOOKS,
    clamp, lerp, seg, mulberry32, hash2, vnoise, animateOnTwos, thinLensParallax,
    easeInOutCubic, easeOutCubic, easeInPower3, easeInPower4, easeOutPower4, easeOutExpo, backOut,
    springImpulse, nudgeCurve, kf, logZoom, beatGrid, beatPunch,
    fitMonospacePx, formatCounter, project3Dto2D,
    cutTheCurveExit, cutTheCurveEntry, zoomThroughExit, zoomThroughEntry, inverseZoomExit, inverseZoomEntry,
    resetLayout, claimBox, claimText, placeFree,
    createPaperCanvas, createStarSpriteCanvas, drawKenBurnsPhoto, drawPolylineProgress,
  };
})(window);
