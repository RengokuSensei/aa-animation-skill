/* Standalone p5.brush v3.3.2 deterministic bridge for seek(t) animation scenes.
 * Uses lib/vendor/brush.js (UMD/global) or ESM standalone mode with ZERO p5.js dependency.
 * Follows p5.brush standalone lifecycle: brush.load(canvas) -> brush.clear(bg)
 * -> brush.push() -> brush.translate(-w/2, -h/2) -> draw -> brush.pop() -> brush.render().
 */
(function (global) {
  'use strict';

  const BrushBridge = {};

  function getEngine() {
    return global.brush || (typeof brush !== 'undefined' ? brush : null);
  }

  /** Create a dedicated WebGL2 canvas target registered with p5.brush standalone mode. */
  BrushBridge.createSurface = function (opts = {}) {
    const b = getEngine();
    if (!b) throw new Error('p5.brush (lib/vendor/brush.js v3.3.2) is not loaded');
    const w = opts.width || 1920;
    const h = opts.height || 1080;
    const canvas = document.createElement('canvas');
    canvas.id = opts.id || 'p5brushStage';
    canvas.width = w;
    canvas.height = h;
    canvas.style.position = 'fixed';
    canvas.style.left = '-9999px';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    (opts.container || document.body).appendChild(canvas);

    b.load(canvas);
    if (b.DEGREES !== undefined) b.angleMode(b.DEGREES);
    b.scaleBrushes(opts.brushScale || 4.8);
    return { brush: b, canvas, width: w, height: h };
  };

  /** Clear surface, lock deterministic seeds, shift top-left coordinates, and optionally bind a flowfield. */
  BrushBridge.beginFrame = function (surface, bgHex = '#efe6d4', frameSeed = 42, fieldName = null) {
    const b = surface.brush;
    b.load(surface.canvas);
    b.seed(frameSeed);
    b.noiseSeed(frameSeed);
    b.clear(bgHex);
    b.push();
    b.translate(-surface.width * 0.5, -surface.height * 0.5);
    if (fieldName) b.field(fieldName);
    else b.noField();
  };

  /** Pop transform state, flush WebGL composition via brush.render(), and composite onto a 2D target context. */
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
      opacity = 135,
      bleed = 0.22,
      direction = 'out',
      texture = 0.55,
      border = 0.35,
      strokeBrush = 'charcoal',
      strokeWeight = 1.6,
      hatchAngle = 42,
      hatchDist = 0,
    } = opts;

    b.push();
    b.fill(fillHex, opacity);
    b.fillBleed(bleed, direction);
    b.fillTexture(texture, border);
    if (strokeHex) b.set(strokeBrush, strokeHex, strokeWeight);
    else b.noStroke();

    if (hatchDist > 0 && strokeHex) {
      b.hatch(hatchDist, hatchAngle, { rand: 0.14, continuous: false, gradient: 0.2 });
      b.hatchStyle(strokeBrush, strokeHex, 1.0);
    } else {
      b.noHatch();
    }
    b.rect(x, y, w, h, 'corner');
    b.pop();
  };

  /** Paint a deterministic tapered flow stroke along points [[x,y,pressure], ...]. */
  BrushBridge.paintSplineStroke = function (b, pts, colorHex, opts = {}) {
    if (!pts || pts.length < 2) return;
    const { brushName = 'marker', weight = 2.8, curve = 0.55 } = opts;
    b.push();
    b.noFill();
    b.noHatch();
    b.set(brushName, colorHex, weight);
    b.spline(pts, curve);
    b.pop();
  };

  global.BrushBridge = BrushBridge;
})(window);
