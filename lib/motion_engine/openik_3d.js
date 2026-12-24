/**
 * OpenIK3D — Deterministic 3D Inverse Kinematics for Three.js, Canvas 2.5D & Node.
 * Clean JS port of core algorithms from WouterApts/openik-unity (MIT License):
 *   - Soft IK exponential reach easing (TwoBoneIKSolver.cs)
 *   - Anti-flip rest-bend blending Two-Bone IK with pole target (TwoBoneIKSolver.cs)
 *   - Hinge & elliptical-cone Ball-and-Socket swing/twist limits (HingeIKJoint.cs, BallSocketIKJoint.cs)
 *   - Singularity-safe FABRIK with pole target & unreachable clamp (FABRIKSolver.cs)
 *   - Damped-step CCD with per-joint hinge/ball-socket constraints (CCDIKSolver.cs)
 *   - Branching Multi-FABRIK tree solver with pull/pin weights (MultiFABRIKSolver.cs)
 *
 * Zero external dependencies — works standalone in Node tests, Canvas rigs, or Three.js scenes.
 * Pure function of inputs (fully deterministic for window.seek(t)).
 */
(function (global) {
  'use strict';

  const EPS = 1e-8;
  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / Math.max(EPS, e1 - e0));
    return t * t * (3 - 2 * t);
  };

  // ── Minimal Vec3 & Quat helpers ([x,y,z] and [x,y,z,w]) ────────────────────
  const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vCross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const vLenSq = (a) => vDot(a, a);
  const vLen = (a) => Math.sqrt(vLenSq(a));
  const vNorm = (a, fallback = [0, 1, 0]) => {
    const l = vLen(a);
    return l > 1e-10 ? [a[0] / l, a[1] / l, a[2] / l] : fallback.slice();
  };
  const vLerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const vDist = (a, b) => vLen(vSub(a, b));
  const projectOnPlane = (v, nUnit) => vSub(v, vScale(nUnit, vDot(v, nUnit)));

  const qId = () => [0, 0, 0, 1];
  const qNorm = (q) => {
    const l = Math.hypot(q[0], q[1], q[2], q[3]);
    return l > 1e-10 ? [q[0] / l, q[1] / l, q[2] / l, q[3] / l] : [0, 0, 0, 1];
  };
  const qConj = (q) => [-q[0], -q[1], -q[2], q[3]];
  const qMul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const qRotateVec = (q, v) => {
    const u = [q[0], q[1], q[2]];
    const s = q[3];
    const uv = vCross(u, v);
    const uuv = vCross(u, uv);
    return vAdd(v, vScale(vAdd(vScale(uv, s), uuv), 2));
  };
  const qAxisAngle = (axis, rad) => {
    const a = vNorm(axis, [0, 0, 1]);
    const h = rad * 0.5;
    const s = Math.sin(h);
    return [a[0] * s, a[1] * s, a[2] * s, Math.cos(h)];
  };
  const qFromTo = (from, to) => {
    const f = vNorm(from, [0, 0, 1]);
    const t = vNorm(to, [0, 0, 1]);
    const d = vDot(f, t);
    if (d >= 1 - 1e-6) return qId();
    if (d <= -1 + 1e-6) {
      let ortho = vCross([1, 0, 0], f);
      if (vLenSq(ortho) < 1e-6) ortho = vCross([0, 1, 0], f);
      return qAxisAngle(ortho, Math.PI);
    }
    const c = vCross(f, t);
    return qNorm([c[0], c[1], c[2], 1 + d]);
  };
  const qSlerp = (a, b, t) => {
    let bx = b[0], by = b[1], bz = b[2], bw = b[3];
    let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
    if (dot < 0) { dot = -dot; bx = -bx; by = -by; bz = -bz; bw = -bw; }
    if (dot > 0.9995) {
      return qNorm([lerp(a[0], bx, t), lerp(a[1], by, t), lerp(a[2], bz, t), lerp(a[3], bw, t)]);
    }
    const theta0 = Math.acos(clamp(dot, -1, 1));
    const sin0 = Math.sin(theta0);
    const s0 = Math.sin((1 - t) * theta0) / sin0;
    const s1 = Math.sin(t * theta0) / sin0;
    return [a[0] * s0 + bx * s1, a[1] * s0 + by * s1, a[2] * s0 + bz * s1, a[3] * s0 + bw * s1];
  };

  // Convert any Three.js Vector3/Quaternion or array [x,y,z] to plain array
  const toVec = (p) => Array.isArray(p) ? [p[0], p[1], p[2]] : [p.x, p.y, p.z];
  const toQuat = (q) => Array.isArray(q) ? [q[0], q[1], q[2], q[3]] : [q.x, q.y, q.z, q.w];

  // ── 1. Soft IK (OpenIK TwoBoneIKSolver.SoftenReach) ─────────────────────────
  function softenReach(distance, maxReach, softness = 0) {
    if (softness <= 0 || maxReach <= 0) return distance;
    const s = clamp(softness, 0, 0.5);
    const softLen = s * maxReach;
    const hardReach = maxReach - softLen;
    if (distance <= hardReach) return distance;
    return hardReach + softLen * (1 - Math.exp(-(distance - hardReach) / softLen));
  }

  // ── 2. Joint Constraints (OpenIK Hinge & BallSocket swing-twist) ────────────
  function extractHingeAngle(deviation, localAxis) {
    const ax = vNorm(localAxis, [0, 0, 1]);
    const dot = deviation[0] * ax[0] + deviation[1] * ax[1] + deviation[2] * ax[2];
    let q = qNorm([ax[0] * dot, ax[1] * dot, ax[2] * dot, deviation[3]]);
    if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
    const sinHalf = Math.hypot(q[0], q[1], q[2]);
    const sign = (q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2]) >= 0 ? 1 : -1;
    return 2 * Math.atan2(sinHalf * sign, q[3]) * RAD2DEG;
  }

  function clampHinge(deviation, localAxis, minDeg = -90, maxDeg = 90) {
    const ax = vNorm(localAxis, [0, 0, 1]);
    const deg = clamp(extractHingeAngle(deviation, ax), minDeg, maxDeg);
    return qAxisAngle(ax, deg * DEG2RAD);
  }

  function closestPointOnEllipse(px, py, a, b) {
    let t = Math.atan2(a * py, b * px);
    const a2MinusB2 = a * a - b * b;
    for (let i = 0; i < 8; i++) {
      const s = Math.sin(t), c = Math.cos(t);
      const f = a2MinusB2 * s * c - px * a * s + py * b * c;
      const fp = a2MinusB2 * (c * c - s * s) - px * a * c - py * b * s;
      if (Math.abs(fp) < 1e-10) break;
      const dt = f / fp;
      t -= dt;
      if (Math.abs(dt) < 1e-6) break;
    }
    return [a * Math.cos(t), b * Math.sin(t)];
  }

  function extractSwingTwistZ(q) {
    const w = q[3], z = q[2];
    const s = Math.hypot(w, z);
    if (s < 1e-6) return { swing: q.slice(), twist: qId() };
    const invS = 1 / s;
    const swing = [(w * q[0] - q[1] * z) * invS, (w * q[1] + q[0] * z) * invS, 0, s];
    const twist = [0, 0, z * invS, w * invS];
    return { swing, twist };
  }

  function clampSwingEllipse(swing, pitchHalfDeg = 90, yawHalfDeg = 90) {
    // Right-handed Y-up convention: X-rotation = pitch (a), Y-rotation = yaw (b).
    const a = Math.sin(clamp(pitchHalfDeg, 0, 180) * DEG2RAD * 0.5);
    const b = Math.sin(clamp(yawHalfDeg, 0, 180) * DEG2RAD * 0.5);
    if (a < 1e-4 && b < 1e-4) return qId();
    if (a < 1e-4) {
      const cy = clamp(swing[1], -b, b);
      return [0, cy, 0, Math.sqrt(Math.max(0, 1 - cy * cy))];
    }
    if (b < 1e-4) {
      const cx = clamp(swing[0], -a, a);
      return [cx, 0, 0, Math.sqrt(Math.max(0, 1 - cx * cx))];
    }
    const ex = swing[0] / a, ey = swing[1] / b;
    if (ex * ex + ey * ey <= 1) return swing;
    const [cx, cy] = closestPointOnEllipse(swing[0], swing[1], a, b);
    return [cx, cy, 0, Math.sqrt(Math.max(0, 1 - cx * cx - cy * cy))];
  }

  function clampTwistZ(twist, twistHalfDeg = 180) {
    const rawDeg = 2 * Math.atan2(twist[2], twist[3]) * RAD2DEG;
    const wrapped = ((rawDeg + 180) % 360 + 360) % 360 - 180;
    const clamped = clamp(wrapped, -twistHalfDeg, twistHalfDeg);
    return qAxisAngle([0, 0, 1], clamped * DEG2RAD);
  }

  /**
   * Apply a joint constraint (`{ type: 'hinge', axis, minDeg, maxDeg }` or
   * `{ type: 'ball', axis, pitchDeg, yawDeg, twistDeg }`) to `desiredWorldQ`.
   */
  function clampJointRotation(parentWorldQ, restLocalQ, desiredWorldQ, constraint) {
    if (!constraint) return desiredWorldQ;
    const baseQ = qNorm(qMul(parentWorldQ, restLocalQ));
    const dev = qNorm(qMul(qConj(baseQ), desiredWorldQ));
    if (constraint.type === 'hinge') {
      const clampedDev = clampHinge(dev, constraint.axis || [1, 0, 0], constraint.minDeg ?? -135, constraint.maxDeg ?? 0);
      return qNorm(qMul(baseQ, clampedDev));
    }
    if (constraint.type === 'ball') {
      const frameRot = qFromTo([0, 0, 1], constraint.axis || [0, 0, 1]);
      const localDev = qNorm(qMul(qConj(frameRot), qMul(dev, frameRot)));
      const { swing, twist } = extractSwingTwistZ(localDev);
      const cs = clampSwingEllipse(swing, constraint.pitchDeg ?? 75, constraint.yawDeg ?? 60);
      const ct = clampTwistZ(twist, constraint.twistDeg ?? 45);
      const clampedLocal = qNorm(qMul(cs, ct));
      const clampedDev = qNorm(qMul(frameRot, qMul(clampedLocal, qConj(frameRot))));
      return qNorm(qMul(baseQ, clampedDev));
    }
    return desiredWorldQ;
  }

  // ── 3. Analytic 3D Two-Bone IK (OpenIK TwoBoneIKSolver) ─────────────────────
  function solveTwoBoneIK3D(opts) {
    const root = toVec(opts.root);
    const target = toVec(opts.target);
    const l1 = opts.upperLen;
    const l2 = opts.lowerLen;
    const pole = opts.pole ? toVec(opts.pole) : null;
    const restBend = opts.restBendDir ? vNorm(toVec(opts.restBendDir), [0, 0, 1]) : null;
    const softness = opts.softness ?? 0;
    const bendBlendRange = opts.bendBlendRange ?? 0.15;

    const toT = vSub(target, root);
    const dist = vLen(toT);
    const maxReach = l1 + l2;
    const minReach = Math.abs(l1 - l2) + 1e-4;
    if (dist < 1e-5 || l1 * l2 <= 0) {
      return { root, mid: vAdd(root, [0, -l1, 0]), end: vAdd(root, [0, -maxReach, 0]), reach: 0 };
    }
    const reachDir = vScale(toT, 1 / dist);
    const reach = clamp(softenReach(dist, maxReach, softness), minReach, maxReach);
    const cosA = clamp((l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    let bend = null;
    if (pole) {
      const pProj = projectOnPlane(vSub(pole, root), reachDir);
      if (vLenSq(pProj) > 1e-8) bend = vNorm(pProj);
    }
    if (!bend && opts.currentMid) {
      const curProj = projectOnPlane(vSub(toVec(opts.currentMid), root), reachDir);
      if (restBend) {
        const stored = projectOnPlane(restBend, reachDir);
        if (vLenSq(stored) > 1e-8) {
          const sn = vNorm(stored);
          const off = vDot(curProj, sn) / l1;
          const w = smoothstep(0, 1, off / bendBlendRange);
          bend = w > 0 && vLenSq(curProj) > 1e-8 ? vNorm(vLerp(sn, vNorm(curProj), w)) : sn;
        }
      }
      if (!bend && vLenSq(curProj) > 1e-8) bend = vNorm(curProj);
    }
    if (!bend) {
      const ref = Math.abs(reachDir[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
      bend = vNorm(vCross(vCross(reachDir, ref), reachDir));
    }

    const mid = vAdd(root, vScale(vAdd(vScale(reachDir, cosA), vScale(bend, sinA)), l1));
    const end = vAdd(root, vScale(reachDir, reach));
    const qUpper = qFromTo([0, 1, 0], vSub(mid, root));
    const qLower = qFromTo([0, 1, 0], vSub(end, mid));
    return { root, mid, end, reach, bendDir: bend, qUpper, qLower, err: vDist(end, target) };
  }

  // ── 4. Singularity-Safe FABRIK 3D (OpenIK FABRIKSolver) ─────────────────────
  function solveFABRIK3D(opts) {
    const pts = opts.positions.map(toVec);
    const n = pts.length;
    if (n < 2) return { positions: pts, iterations: 0, err: 0 };

    const lens = opts.lengths ? opts.lengths.slice() : [];
    if (lens.length !== n - 1) {
      for (let i = 0; i < n - 1; i++) lens.push(vDist(pts[i], pts[i + 1]));
    }
    const chainLen = lens.reduce((s, l) => s + l, 0);
    const rootPos = opts.rootPos ? toVec(opts.rootPos) : pts[0].slice();
    const realTarget = toVec(opts.target);
    const maxIter = opts.maxIter ?? 16;
    const tol = opts.tol ?? 1e-3;
    const softness = opts.softness ?? 0;

    // Clamp unreachable targets + soft reach
    const rootToT = vSub(realTarget, rootPos);
    const dRaw = vLen(rootToT);
    const dEff = softness > 0 ? Math.min(chainLen, softenReach(dRaw, chainLen, softness)) : Math.min(chainLen, dRaw);
    const target = dRaw > 1e-6 ? vAdd(rootPos, vScale(rootToT, dEff / dRaw)) : realTarget.slice();

    // Singularity offset for collinear nearly-extended chains (OpenIK GetSingularityOffset)
    let singOffset = [0, 0, 0];
    if (opts.singularityHandling !== false && dRaw > 1e-6) {
      const rootToEnd = vSub(pts[n - 1], rootPos);
      const r2e = vLen(rootToEnd);
      const lastLen = lens[n - 2];
      if (r2e >= chainLen - lastLen * 0.1 && dEff < r2e) {
        const dot = vDot(vScale(rootToEnd, 1 / r2e), vScale(rootToT, 1 / dRaw));
        if (dot > 0.999) {
          const ikDir = vScale(rootToT, 1 / dRaw);
          const sec = opts.pole ? vNorm(vSub(toVec(opts.pole), rootPos)) : [ikDir[1], ikDir[2], ikDir[0]];
          let perp = vCross(ikDir, sec);
          if (vLenSq(perp) < 1e-6) perp = vCross(ikDir, [0, 1, 0]);
          singOffset = vScale(vNorm(perp), lastLen * 0.45);
        }
      }
    }

    const pole = opts.pole ? toVec(opts.pole) : null;
    const constraints = opts.constraints || [];
    const restDir = opts.restDir ? toVec(opts.restDir) : [0, 1, 0];

    let iter = 0;
    let err = vDist(pts[n - 1], target);
    while (iter < maxIter && err > tol) {
      const iterTarget = (iter === 0 && vLenSq(singOffset) > 0) ? vAdd(target, singOffset) : target;

      // Forward pass: end -> root
      pts[n - 1] = iterTarget.slice();
      for (let i = n - 2; i >= 0; i--) {
        const dir = vNorm(vSub(pts[i], pts[i + 1]), [0, -1, 0]);
        pts[i] = vAdd(pts[i + 1], vScale(dir, lens[i]));
      }

      // Backward pass: root -> end
      pts[0] = rootPos.slice();
      let parentQ = opts.rootParentQuat ? toQuat(opts.rootParentQuat) : qId();
      for (let i = 0; i < n - 1; i++) {
        let dir = vNorm(vSub(pts[i + 1], pts[i]), restDir);
        if (constraints[i]) {
          const rawQ = qFromTo(restDir, dir);
          const clampedQ = clampJointRotation(parentQ, qId(), rawQ, constraints[i]);
          dir = vNorm(qRotateVec(clampedQ, restDir), dir);
          parentQ = clampedQ;
        } else {
          parentQ = qFromTo(restDir, dir);
        }
        pts[i + 1] = vAdd(pts[i], vScale(dir, lens[i]));
      }

      // Optional pole rotation around root->end line (preserves joint lengths & endpoints!)
      if (pole && n >= 3) {
        const axis = vNorm(vSub(pts[n - 1], pts[0]), [0, 1, 0]);
        const curMid = projectOnPlane(vSub(pts[1], pts[0]), axis);
        const polVec = projectOnPlane(vSub(pole, pts[0]), axis);
        if (vLenSq(curMid) > 1e-6 && vLenSq(polVec) > 1e-6) {
          const qRot = qFromTo(curMid, polVec);
          for (let i = 1; i < n - 1; i++) {
            pts[i] = vAdd(pts[0], qRotateVec(qRot, vSub(pts[i], pts[0])));
          }
        }
      }

      iter++;
      err = vDist(pts[n - 1], target);
    }

    const rotations = [];
    for (let i = 0; i < n - 1; i++) rotations.push(qFromTo(restDir, vSub(pts[i + 1], pts[i])));
    rotations.push(rotations[rotations.length - 1].slice());
    return { positions: pts, rotations, iterations: iter, err: vDist(pts[n - 1], realTarget) };
  }

  // ── 5. Damped-Step CCD 3D (OpenIK CCDIKSolver) ──────────────────────────────
  function solveCCD3D(opts) {
    const pts = opts.positions.map(toVec);
    const n = pts.length;
    if (n < 2) return { positions: pts, iterations: 0, err: 0 };

    const lens = opts.lengths ? opts.lengths.slice() : [];
    if (lens.length !== n - 1) {
      for (let i = 0; i < n - 1; i++) lens.push(vDist(pts[i], pts[i + 1]));
    }
    const target = toVec(opts.target);
    const step = clamp(opts.step ?? 0.65, 0.01, 1);
    const maxIter = opts.maxIter ?? 24;
    const tol = opts.tol ?? 1e-3;
    const restDir = opts.restDir ? toVec(opts.restDir) : [0, 1, 0];
    const constraints = opts.constraints || [];

    const quats = [];
    for (let i = 0; i < n - 1; i++) quats.push(qFromTo(restDir, vSub(pts[i + 1], pts[i])));
    quats.push(quats[quats.length - 1].slice());

    let iter = 0;
    let err = vDist(pts[n - 1], target);
    while (iter < maxIter && err > tol) {
      for (let j = n - 2; j >= 0; j--) {
        const jToE = vSub(pts[n - 1], pts[j]);
        const jToT = vSub(target, pts[j]);
        if (vLenSq(jToE) <= EPS || vLenSq(jToT) <= EPS) continue;
        const delta = qSlerp(qId(), qFromTo(jToE, jToT), step);
        const desiredQ = qNorm(qMul(delta, quats[j]));
        const parentQ = j === 0 ? (opts.rootParentQuat ? toQuat(opts.rootParentQuat) : qId()) : quats[j - 1];
        const clampedQ = constraints[j] ? clampJointRotation(parentQ, qId(), desiredQ, constraints[j]) : desiredQ;
        const applied = qNorm(qMul(clampedQ, qConj(quats[j])));
        quats[j] = clampedQ;
        for (let k = j + 1; k < n; k++) {
          pts[k] = vAdd(pts[j], qRotateVec(applied, vSub(pts[k], pts[j])));
          if (k < n - 1) quats[k] = qNorm(qMul(applied, quats[k]));
        }
      }
      iter++;
      err = vDist(pts[n - 1], target);
    }
    return { positions: pts, rotations: quats, iterations: iter, err };
  }

  // ── 6. Branching Multi-FABRIK 3D (OpenIK MultiFABRIKSolver concept) ─────────
  /**
   * Solve a hub-and-limb tree (e.g., pelvis -> torso/head + 2 arms + 2 legs, or spider).
   * @param {object} opts
   *   root: [x,y,z]
   *   rootPin: 0..1 (1 = fixed hub, 0 = pulled freely by weighted limbs)
   *   chains: [{ id, positions: [[x,y,z],...], target: [x,y,z], pull=1, pin=0, pole?, constraints? }]
   */
  function solveMultiFABRIK3D(opts) {
    const rootInit = toVec(opts.root);
    const rootPin = clamp(opts.rootPin ?? 0.85, 0, 1);
    const maxIter = opts.maxIter ?? 10;
    const tol = opts.tol ?? 1e-3;

    const chains = opts.chains.map((c) => {
      const pts = c.positions.map(toVec);
      const lens = [];
      for (let i = 0; i < pts.length - 1; i++) lens.push(vDist(pts[i], pts[i + 1]));
      return {
        id: c.id,
        pts,
        lens,
        target: toVec(c.target),
        pull: clamp(c.pull ?? 1, 0, 1),
        pole: c.pole ? toVec(c.pole) : null,
        constraints: c.constraints || [],
      };
    });

    let hub = rootInit.slice();
    let iter = 0;
    let maxErr = Infinity;
    while (iter < maxIter && maxErr > tol) {
      // Forward pull from every branch tip toward shared hub
      let sumW = rootPin;
      let acc = vScale(rootInit, rootPin);
      for (const c of chains) {
        const tmp = c.pts.map((p) => p.slice());
        tmp[tmp.length - 1] = c.target.slice();
        for (let i = tmp.length - 2; i >= 0; i--) {
          const dir = vNorm(vSub(tmp[i], tmp[i + 1]), [0, -1, 0]);
          tmp[i] = vAdd(tmp[i + 1], vScale(dir, c.lens[i]));
        }
        acc = vAdd(acc, vScale(tmp[0], c.pull));
        sumW += c.pull;
      }
      hub = sumW > EPS ? vScale(acc, 1 / sumW) : rootInit.slice();

      // Backward solve each branch anchored at the consensus hub
      maxErr = 0;
      for (const c of chains) {
        const res = solveFABRIK3D({
          positions: c.pts,
          lengths: c.lens,
          rootPos: hub,
          target: c.target,
          pole: c.pole,
          constraints: c.constraints,
          maxIter: 4,
          tol,
        });
        c.pts = res.positions;
        c.rotations = res.rotations;
        maxErr = Math.max(maxErr, res.err);
      }
      iter++;
    }

    const out = {};
    for (const c of chains) out[c.id] = { positions: c.pts, rotations: c.rotations, err: vDist(c.pts[c.pts.length - 1], c.target) };
    return { root: hub, chains: out, iterations: iter, maxErr };
  }

  /** Helper: push solved world positions/quats onto an array of Three.js Object3D / Bone nodes. */
  function applyToThreeObjects(nodes, solvedPositions, solvedQuats = null) {
    for (let i = 0; i < Math.min(nodes.length, solvedPositions.length); i++) {
      const p = solvedPositions[i];
      nodes[i].position.set(p[0], p[1], p[2]);
      if (solvedQuats && solvedQuats[i] && nodes[i].quaternion) {
        const q = solvedQuats[i];
        nodes[i].quaternion.set(q[0], q[1], q[2], q[3]);
      }
    }
  }

  const OpenIK3D = {
    v3, vAdd, vSub, vScale, vDot, vCross, vLen, vNorm, vDist,
    qId, qNorm, qMul, qConj, qAxisAngle, qFromTo, qSlerp, qRotateVec,
    softenReach,
    extractHingeAngle, clampHinge,
    extractSwingTwistZ, clampSwingEllipse, clampTwistZ, clampJointRotation,
    solveTwoBoneIK3D,
    solveFABRIK3D,
    solveCCD3D,
    solveMultiFABRIK3D,
    applyToThreeObjects,
  };

  global.OpenIK3D = OpenIK3D;
  if (typeof module !== 'undefined') module.exports = OpenIK3D;
})(typeof window !== 'undefined' ? window : globalThis);
