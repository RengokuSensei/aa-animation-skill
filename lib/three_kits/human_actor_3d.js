/**
 * Articulated Procedural 3D Human Actor Rig for Three.js (`aa-animation-skill` v5.8)
 * Synthesizes:
 *   - `ai-3d-animator-skill/examples/human-character/threejs-human.js` (anatomical pivot hierarchy)
 *   - `lib/motion_engine/openik_3d.js` (OpenIK Soft Two-Bone IK with pole targets for hands!)
 *   - `threeJS.mp4` PBR materiality standard (tailored wool sheen, brass buttons, glass spectacles)
 *
 * Pure function of `t` (deterministic for window.seek(t)). Zero external model assets needed!
 */
import * as THREE from 'three';

function mkCap(r, len, mat, yOffset = null) {
  const geo = new THREE.CapsuleGeometry(r, len, 8, 20);
  const shift = yOffset !== null ? yOffset : -(len * 0.5 + r * 0.25);
  geo.translate(0, shift, 0);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/**
 * Create a tailored 19th/20th-century scientist or documentary character in Three.js.
 * Height ≈ 1.72 m (Y=0 at shoe soles, facing +Z).
 */
export function buildHumanActor3D(opts = {}) {
  const {
    skin = 0xE6B996,
    hair = 0x3D2618,
    coat = 0x1D283A,
    vest = 0x2B384E,
    shirt = 0xEFEAE0,
    cravat = 0x991B1B,
    pants = 0x141923,
    shoes = 0x1C1410,
    glasses = true,
    beard = false,
  } = opts;

  const M = {
    skin: new THREE.MeshStandardMaterial({ color: skin, roughness: 0.62, metalness: 0.0 }),
    hair: new THREE.MeshStandardMaterial({ color: hair, roughness: 0.78, metalness: 0.0 }),
    coat: new THREE.MeshPhysicalMaterial({ color: coat, roughness: 0.88, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x8CA2C0) }),
    vest: new THREE.MeshStandardMaterial({ color: vest, roughness: 0.82 }),
    shirt: new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.75 }),
    cravat: new THREE.MeshPhysicalMaterial({ color: cravat, roughness: 0.45, sheen: 0.6 }),
    pants: new THREE.MeshStandardMaterial({ color: pants, roughness: 0.86 }),
    shoe: new THREE.MeshStandardMaterial({ color: shoes, roughness: 0.42, metalness: 0.08 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xD4A349, roughness: 0.28, metalness: 0.88 }),
    eyeW: new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.18 }),
    iris: new THREE.MeshStandardMaterial({ color: 0x26323F, roughness: 0.2 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.1 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x8F493F, roughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xE0F2FE, roughness: 0.06, metalness: 0.12, transparent: true, opacity: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 }),
  };

  const root = new THREE.Group();
  const rig = { group: root, blink: [], eyeL: null, eyeR: null, mouthMesh: null, coatTailL: null, coatTailR: null };

  // Hips / Pelvis (y=0.86)
  const hips = joint(root, 0, 0.86, 0);
  rig.hips = hips;
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.16, 20), M.pants);
  pelvis.castShadow = true; pelvis.receiveShadow = true;
  hips.add(pelvis);

  // Legs (hip -> thigh 0.41 -> knee -> shin 0.39 -> ankle -> shoe)
  const makeLeg = (s) => {
    const thighJ = joint(hips, 0.095 * s, -0.02, 0);
    thighJ.add(mkCap(0.072, 0.30, M.pants));
    const kneeJ = joint(thighJ, 0, -0.40, 0);
    kneeJ.add(mkCap(0.058, 0.29, M.pants));
    const ankleJ = joint(kneeJ, 0, -0.38, 0);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.13, 6, 16), M.shoe);
    foot.rotation.x = Math.PI * 0.5;
    foot.scale.set(1.0, 1.0, 0.68);
    foot.position.set(0, -0.022, 0.055);
    foot.castShadow = true; foot.receiveShadow = true;
    ankleJ.add(foot);
    return { thighJ, kneeJ, ankleJ };
  };
  rig.legL = makeLeg(-1);
  rig.legR = makeLeg(1);

  // Spine / Tailored Frock Coat Torso
  const torso = joint(hips, 0, 0.06, 0);
  rig.torso = torso;
  const upperTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.48, 24), M.coat);
  upperTorso.scale.set(1.12, 1.0, 0.72);
  upperTorso.position.y = 0.25;
  upperTorso.castShadow = true; upperTorso.receiveShadow = true;
  torso.add(upperTorso);

  // Open waistcoat front + shirt triangle + silk cravat
  const vestPanel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.38, 16, 1, false, -0.7, 1.4), M.vest);
  vestPanel.position.set(0, 0.24, 0.05);
  vestPanel.scale.set(1.0, 1.0, 0.9);
  torso.add(vestPanel);
  const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 12), M.shirt);
  shirtV.rotation.x = Math.PI;
  shirtV.position.set(0, 0.41, 0.125);
  torso.add(shirtV);
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.09, 0.025), M.cravat);
  knot.position.set(0, 0.425, 0.148);
  torso.add(knot);
  // Sculpted coat lapels
  for (const s of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.028), M.coat);
    lapel.position.set(0.072 * s, 0.38, 0.128);
    lapel.rotation.set(-0.08, 0.22 * s, 0.28 * s);
    torso.add(lapel);
  }
  // Brass coat buttons
  for (let i = 0; i < 4; i++) {
    for (const s of [-1, 1]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), M.brass);
      btn.position.set(0.055 * s, 0.10 + i * 0.068, 0.132);
      torso.add(btn);
    }
  }
  // Coattail panels (secondary motion sway!)
  for (const s of [-1, 1]) {
    const pivot = joint(torso, 0.075 * s, 0.04, -0.05);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.04), M.coat);
    flap.position.set(0, -0.18, -0.04);
    flap.rotation.x = 0.08;
    flap.castShadow = true;
    pivot.add(flap);
    if (s < 0) rig.coatTailL = pivot; else rig.coatTailR = pivot;
  }

  // Stand-up collar + Neck + Sculpted Head
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.084, 0.055, 20), M.shirt);
  collar.position.set(0, 0.505, 0);
  torso.add(collar);
  const neck = joint(torso, 0, 0.51, 0);
  neck.add(mkCap(0.052, 0.06, M.skin, 0.03));

  const head = joint(neck, 0, 0.145, 0.01);
  rig.head = head;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.128, 32, 24), M.skin);
  skull.scale.set(0.92, 1.09, 0.98);
  skull.position.y = 0.02;
  skull.castShadow = true; skull.receiveShadow = true;
  head.add(skull);

  // Subtle jaw / cheekbones silhouette softening (avoids pure sphere look)
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 16), M.skin);
  jaw.scale.set(0.92, 0.98, 0.88);
  jaw.position.set(0, -0.045, 0.032);
  jaw.castShadow = true; jaw.receiveShadow = true;
  head.add(jaw);

  // Subtle nose bridge + ears
  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.028, 6, 12), M.skin);
  nose.position.set(0, 0.01, 0.122);
  nose.rotation.x = -0.22;
  head.add(nose);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), M.skin);
    ear.scale.set(0.45, 1.0, 0.72);
    ear.position.set(0.118 * s, 0.02, -0.005);
    head.add(ear);
  }

  // Full sculpted hair cap + sideburns
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.136, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.54), M.hair);
  hairCap.scale.set(0.95, 1.08, 1.03);
  hairCap.position.set(0, 0.042, -0.018);
  hairCap.castShadow = true;
  head.add(hairCap);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.055), M.hair);
    side.position.set(0.105 * s, 0.02, 0.022);
    head.add(side);
  }
  if (beard) {
    const bMesh = new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), M.hair);
    bMesh.scale.set(0.9, 0.85, 0.88);
    bMesh.position.set(0, -0.015, 0.02);
    head.add(bMesh);
  }

  // Expressive eyes + brows + brass spectacles
  rig.brows = [];
  for (const s of [-1, 1]) {
    const eyeGrp = joint(head, 0.044 * s, 0.04, 0.105);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), M.eyeW);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 12, 10), M.iris);
    iris.position.set(0, 0, 0.016);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), M.pupil);
    pup.position.set(0, 0, 0.022);
    const catchLight = new THREE.Mesh(new THREE.SphereGeometry(0.003, 6, 6), M.eyeW);
    catchLight.position.set(0.004, 0.004, 0.026);
    white.add(iris, pup, catchLight);
    eyeGrp.add(white);
    rig.blink.push(white);
    if (s < 0) rig.eyeL = eyeGrp; else rig.eyeR = eyeGrp;

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.012), M.hair);
    brow.position.set(0.046 * s, 0.072, 0.108);
    brow.rotation.z = -0.08 * s;
    head.add(brow);
    rig.brows.push(brow);

    if (glasses) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.0032, 8, 24), M.brass);
      rim.position.set(0.044 * s, 0.040, 0.130);
      head.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), M.glass);
      lens.position.set(0.044 * s, 0.040, 0.130);
      head.add(lens);
      const armT = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.135), M.brass);
      armT.position.set(0.074 * s, 0.042, 0.065);
      head.add(armT);
    }
  }
  if (glasses) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.004, 0.004), M.brass);
    bridge.position.set(0, 0.042, 0.131);
    head.add(bridge);
  }
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.032, 6, 12), M.mouth);
  mouth.rotation.z = Math.PI * 0.5;
  mouth.position.set(0, -0.045, 0.108);
  head.add(mouth);
  rig.mouthMesh = mouth;

  // Arms (shoulder -> upper 0.29 -> elbow -> forearm 0.27 -> cuff + sculpted hand + thumb!)
  rig.UPPER_LEN = 0.29;
  rig.LOWER_LEN = 0.27;
  const makeArm = (s) => {
    const shoulderJ = joint(torso, 0.215 * s, 0.44, 0);
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 14), M.coat);
    deltoid.castShadow = true;
    shoulderJ.add(deltoid);
    // Sleeve points along +Y in rest-local IK orientation helper, drawn downward (-Y)
    const upperMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.21, 8, 18), M.coat);
    upperMesh.position.y = -0.145;
    upperMesh.castShadow = true;
    shoulderJ.add(upperMesh);

    const elbowJ = joint(shoulderJ, 0, -0.29, 0);
    const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.039, 0.18, 8, 16), M.coat);
    lowerMesh.position.y = -0.125;
    lowerMesh.castShadow = true;
    elbowJ.add(lowerMesh);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.035, 16), M.shirt);
    cuff.position.y = -0.23;
    elbowJ.add(cuff);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), M.skin);
    palm.scale.set(0.75, 1.15, 0.58);
    palm.position.set(0, -0.275, 0.008);
    palm.castShadow = true;
    elbowJ.add(palm);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.025, 4, 8), M.skin);
    thumb.position.set(-0.026 * s, -0.265, 0.025);
    thumb.rotation.z = 0.55 * s;
    elbowJ.add(thumb);
    return { shoulderJ, elbowJ, side: s };
  };
  rig.armL = makeArm(-1);
  rig.armR = makeArm(1);

  return rig;
}

const _vTmp = new THREE.Vector3();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _qParent = new THREE.Quaternion();
const _qW = new THREE.Quaternion();
const _qRel = new THREE.Quaternion();
const _down = new THREE.Vector3(0, -1, 0);

/**
 * Aim a 2-bone arm (`rig.armL` / `rig.armR`) at a WORLD-SPACE target using OpenIK3D!
 */
export function solveArmWorldIK(arm, worldTarget, worldPole, rig, OpenIK3D) {
  if (!OpenIK3D) return;
  rig.group.updateMatrixWorld(true);
  arm.shoulderJ.getWorldPosition(_vTmp);
  const rootW = [_vTmp.x, _vTmp.y, _vTmp.z];
  const tgtW = Array.isArray(worldTarget) ? worldTarget : [worldTarget.x, worldTarget.y, worldTarget.z];
  const poleW = Array.isArray(worldPole) ? worldPole : [worldPole.x, worldPole.y, worldPole.z];

  const sol = OpenIK3D.solveTwoBoneIK3D({
    root: rootW, target: tgtW,
    upperLen: rig.UPPER_LEN, lowerLen: rig.LOWER_LEN,
    pole: poleW, softness: 0.08,
  });

  // Orient shoulder so local -Y points from root -> mid
  _vA.set(sol.mid[0] - sol.root[0], sol.mid[1] - sol.root[1], sol.mid[2] - sol.root[2]).normalize();
  arm.shoulderJ.parent.getWorldQuaternion(_qParent);
  _qW.setFromUnitVectors(_down, _vA);
  _qRel.copy(_qParent).invert().multiply(_qW);
  arm.shoulderJ.quaternion.copy(_qRel);

  // Orient elbow so local -Y points from mid -> end (using newly solved shoulder world quaternion _qW!)
  _vB.set(sol.end[0] - sol.mid[0], sol.end[1] - sol.mid[1], sol.end[2] - sol.mid[2]).normalize();
  _qParent.copy(_qW);
  _qW.setFromUnitVectors(_down, _vB);
  _qRel.copy(_qParent).invert().multiply(_qW);
  arm.elbowJ.quaternion.copy(_qRel);
  arm.shoulderJ.updateMatrixWorld(true);
}

/** Deterministic living idle + gaze + blink + brow expression + optional OpenIK hand targets. */
export function animateHumanActor3D(rig, t, opts = {}) {
  const {
    lean = 0.08,
    torsoYaw = 0,
    lookYaw = 0,
    lookPitch = 0,
    speaking = false,
    awe = 0,
    rHandWorld = null,
    rPoleWorld = null,
    lHandWorld = null,
    lPoleWorld = null,
    OpenIK3D = (typeof window !== 'undefined' ? window.OpenIK3D : null),
  } = opts;

  const breath = Math.sin(t * 1.9);
  // Keep feet planted flat at Y=0; apply breathing bob to torso instead of hips
  rig.hips.position.y = 0.86;
  rig.torso.position.y = 0.06 + 0.006 * breath;
  rig.torso.rotation.set(lean + 0.015 * breath, torsoYaw + 0.025 * Math.sin(t * 0.7), 0.012 * Math.sin(t * 0.9));
  rig.head.rotation.set(lookPitch + 0.025 * Math.sin(t * 0.85), lookYaw + 0.03 * Math.sin(t * 0.6), 0.015 * Math.sin(t * 1.1));

  // Natural blinks (~every 3.4s)
  const cy = t % 3.4;
  const bl = cy > 3.16 && cy < 3.34 ? Math.sin(((cy - 3.16) / 0.18) * Math.PI) : 0;
  rig.blink.forEach((w) => { w.scale.y = 1 - 0.88 * bl; });

  // Subtle awe eyebrows + speaking mouth
  rig.brows.forEach((b, i) => {
    const s = i === 0 ? -1 : 1;
    b.position.y = 0.072 + 0.012 * awe;
    b.rotation.z = (-0.08 + 0.20 * awe) * s;
  });
  if (rig.mouthMesh) {
    const open = speaking ? (0.45 + 0.55 * Math.abs(Math.sin(t * 11.5))) : (0.1 + 0.7 * awe);
    rig.mouthMesh.scale.set(1.0 + 0.1 * awe, 0.8 + 0.9 * open, 1.0);
  }
  if (rig.coatTailL && rig.coatTailR) {
    rig.coatTailL.rotation.x = 0.06 + 0.035 * Math.sin(t * 1.3);
    rig.coatTailR.rotation.x = 0.06 + 0.035 * Math.sin(t * 1.3 + 0.5);
  }

  // Default relaxed arms (overridden cleanly by OpenIK3D when targets supplied!)
  rig.armL.shoulderJ.rotation.set(-0.12 + 0.03 * Math.sin(t * 1.4), 0, -0.14);
  rig.armL.elbowJ.rotation.set(-0.35, 0, 0);
  rig.armR.shoulderJ.rotation.set(-0.15 + 0.03 * Math.sin(t * 1.4 + 0.6), 0, 0.14);
  rig.armR.elbowJ.rotation.set(-0.38, 0, 0);

  if (rHandWorld && OpenIK3D) solveArmWorldIK(rig.armR, rHandWorld, rPoleWorld || [0.6, 1.1, -0.4], rig, OpenIK3D);
  if (lHandWorld && OpenIK3D) solveArmWorldIK(rig.armL, lHandWorld, lPoleWorld || [-0.6, 1.1, -0.4], rig, OpenIK3D);
}
