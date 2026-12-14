/* Standalone p5.brush v3.3.2 determinstic bridge for seek(t) animation scenes.
 * Works with zero p5.js dependency using lib/vendor/brush.js (or brush.esm.js).
 * Guarantees reproducible watercolor washes, hatching, charcoal strokes, and vector flowfields.
 */
(function (global) {
  'use strict';

  const BrushBridge = {};

  function getEngine() {
    return global.brush || (typeof brush !== 'undefined' ? brush : null);
  }

  /** Initialize an offscreen WebGL canvas compatible with p5.brush v3.3.2 standalone mode. */
  BrushBridge.createSurface = function (opts = {}) {
    const b = getEngine();
    if (!b) throw new Error('p5.brush (lib/vendor/brush.js v3.3.2) is not loaded');
    const w = opts.width || 1920;
    const h = opts.height || 1080;
    const container = opts.container || document.body;
    const canvas = b.createCanvas(w, h, { id: opts.id || 'p5brushStage', parent: container });
    if (opts.hidden !== false && canvas) {
      canvas.style.position = 'fixed';
      canvas.style.left = '-9999px';
      canvas.style.top = '0';
      canvas.style.pointerEvents = 'none';
    }
    b.scaleBrushes(opts.brushScale || 1.25);
    return { brush: b, canvas, width: w, height: h };
  };

  /** Begin a deterministic frame at frameSeed (prevents watercolor shimmer unless stepped on twos). */
  BrushBridge.beginFrame = function (surface, bgHex, frameSeed = 42, fieldName = null) {
    const b = surface.brush;
    b.seed(frameSeed);
    b.noiseSeed(frameSeed);
    b.clear();
    if (bgHex) b.background(bgHex);
    b.push();
    if (fieldName) b.field(fieldName);
    else b.noField();
  };

  /** Finalize frame and blit WebGL paint surface cleanly onto a 2D main compositor canvas. */
  BrushBridge.endFrameAndComposite = function (surface, targetCtx, dx = 0, dy = 0, alpha = 1.0) {
    const b = surface.brush;
    b.pop();
    b.render();
    if (targetCtx && surface.canvas) {
      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.drawImage(surface.canvas, dx, dy);
      targetCtx.restore();
    }
  };

  /** Paint an organic editorial watercolor card/patch matching StageCore palette colors. */
  BrushBridge.paintEditorialPatch = function (b, x, y, w, h, fillHex, strokeHex = null, opts = {}) {
    const {
      opacity = 115,
      bleed = 0.22,
      direction = 'out',
      texture = 0.55,
      border = 0.35,
      strokeBrush = 'charcoal',
      strokeWeight = 1.8,
      hatchAngle = 42,
      hatchDist = 0,
    } = opts;

    b.push();
    b.fill(fillHex, opacity);
    b.fillBleed(bleed, direction);
    b.fillTexture(texture, border);
    if (strokeHex) {
      b.set(strokeBrush, strokeHex, strokeWeight);
    } else {
      b.noStroke();
    }
    if (hatchDist > 0 && strokeHex) {
      b.hatch(hatchDist, hatchAngle, { rand: 0.14, continuous: false, gradient: 0.2 });
      b.setHatch(strokeBrush, strokeHex, 1.1);
    } else {
      b.noHatch();
    }
    b.rect(x, y, w, h, 'corner');
    b.pop();
  };

  /** Paint a deterministic tapered flow stroke along points [[x,y,pressure], ...]. */
  BrushBridge.paintSplineStroke = function (b, pts, colorHex, opts = {}) {
    if (!pts || pts.length < 2) return;
    const { brushName = 'marker', weight = 3.2, curve = 0.55 } = opts;
    b.push();
    b.noFill();
    b.noHatch();
    b.set(brushName, colorHex, weight);
    b.spline(pts, curve);
    b.pop();
  };

  global.BrushBridge = BrushBridge;
})(window);
