/**
 * Modular Articulated Character Rig (Entry Point) — aa-animation-skill v5.6
 * Usage:
 *   CharRig.draw(ctx, { who: 'fraunhofer', x: 420, y: 760, scale: 1.85,
 *                       facing: 1, action: 'inspect_prism', t, twos: true, speaking: true });
 *
 * Body parts are isolated into ik.js / parts.js / presets.js / motions.js so
 * changing a garment, prop, or limb motion never breaks the rest of the rig.
 */
(function (global) {
  'use strict';

  function draw(ctx, opts = {}) {
    const IK = global.CharIK;
    const Parts = global.CharParts;
    const Presets = global.CharPresets;
    const Motions = global.CharMotions;
    if (!IK || !Parts || !Presets || !Motions) {
      throw new Error('Load character/{ik,parts,presets,motions,index}.js in order.');
    }

    const {
      who = 'narrator',
      spec: customSpec = null,
      x = 960, y = 760, scale = 1.6, facing = 1,
      action = 'idle', t = 0, twos = true,
      mood = null, prop = undefined, speaking = false,
      monoAccent = null, // optional Gate-1 B&W chiaroscuro spot color!
    } = opts;

    const animT = twos ? IK.onTwos(t, 12) : t;
    const baseSpec = customSpec || Presets[who] || Presets.narrator;
    const spec = monoAccent ? { ...baseSpec, coat: '#EFEAE0', shirt: '#111214', tie: monoAccent, pants: '#0A0A0C', scarf: monoAccent, skin: '#E5DFD3', rim: 'rgba(255,255,255,0.22)' } : baseSpec;
    const pose = Motions.getMotion(action, animT, { mood, prop, speaking, freq: opts.freq });

    ctx.save();
    ctx.translate(x, y + (pose.bob || 0));
    ctx.scale(scale * facing, scale);

    // Grounded soft contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 86 - (pose.bob || 0) * 0.4, 42, 9, 0, 0, Math.PI * 2); ctx.fill();

    // Back leg -> Back arm -> Front leg -> Torso -> Head -> Front arm
    // (Legs tuck naturally under coat hem; knees bend forward with natural relaxed stance!)
    Parts.drawLeg(ctx, -10, 14, pose.lFoot[0], pose.lFoot[1], spec, { bend: -1, shade: true, l1: 38, l2: 38 });
    Parts.drawArm(ctx, -20, -64, pose.lHand[0], pose.lHand[1], spec, { bend: 1, prop: pose.lProp, t: animT });
    Parts.drawLeg(ctx, 10, 14, pose.rFoot[0], pose.rFoot[1], spec, { bend: -1, shade: false, l1: 38, l2: 38 });
    Parts.drawTorso(ctx, spec, pose, animT);
    Parts.drawHead(ctx, 0, -102, spec, pose, animT, who.length);
    Parts.drawArm(ctx, 20, -64, pose.rHand[0], pose.rHand[1], spec, { bend: 1, prop: pose.rProp, t: animT });

    ctx.restore();
  }

  global.CharRig = { draw };
})(typeof window !== 'undefined' ? window : globalThis);
