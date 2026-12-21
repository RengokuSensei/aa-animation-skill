/**
 * AA Animation Skill v5.3 — Reusable 3-Layer Cosmic Lifecycle Three.js Kit
 *
 * Uses the real installed stack:
 *   - lib/vendor/three.module.min.js
 *   - 3d/three_post.js (physical CoC bokeh DoF + dual-pass selective bloom + ACES filmic grade)
 *   - lib/motion_engine/stage_core.js (deterministic mulberry32, LOOKS, project3Dto2D, createStarSpriteCanvas)
 *
 * Implements all 12 consecutive astrophysical stages with CONSERVED particle/geometry flow:
 *   1. molecular_cloud   — lush stratified volumetric gas filaments & dark dust lanes
 *   2. fragmentation     — Jeans collapse into swirling dense glowing knots
 *   3. accretion_disk    — flattened Keplerian luminous gas disk + central hydrostatic core
 *   4. bipolar_jets      — collimated helical jets, soft shader shock collars & magnetic dipole arcs
 *   5. ttauri_clearing   — outward wind clearing natal cocoon, dark silhouetted dust revealed
 *   6. main_sequence     — boiling convective photosphere, coronal loops & solar wind haze
 *   7. red_supergiant    — envelope expands 2.1x, cool deep super-cells & mass-loss shells
 *   8. onion_shells      — camera-facing crisp 3D 7-layer wedge cutaway (H/He/C/Ne/O/Si/Fe-56)
 *   9. iron_collapse     — inner Fe core implodes while outer shells lag behind
 *  10. shock_rebound     — fiery asymmetric Rayleigh-Taylor shock breakout (NO flat torus, NO white wash)
 *  11. supernova_ejecta  — filamentary nebula cage + fine glowing molten 3D debris shards
 *  12. remnant_horizon   — Schwarzschild horizon + tilted Doppler Keplerian disk + soft lensed halo
 *
 * Zero solid torus shockwave rings. Zero hero-blocking foreground boulders. Pure deterministic seek(t).
 */
import * as THREE from '../vendor/three.module.min.js';
import { createPostPipeline } from '../../3d/three_post.js';

export const PROCESS_CHAIN = [
  { id: 'molecular_cloud',  index: 1,  t0: 0.0,  t1: 6.0,  title: 'Molecular Cloud',           sub: 'Cold H₂ filaments · T ≈ 10 K',              conservesFrom: null,                 conservesTo: 'fragmentation' },
  { id: 'fragmentation',    index: 2,  t0: 6.0,  t1: 12.0, title: 'Jeans Fragmentation',       sub: 'Gravity outruns pressure · ω ∝ r⁻²',        conservesFrom: 'molecular_cloud',    conservesTo: 'accretion_disk' },
  { id: 'accretion_disk',   index: 3,  t0: 12.0, t1: 18.0, title: 'Accretion Disk',            sub: 'Angular momentum flattens infall',          conservesFrom: 'fragmentation',      conservesTo: 'bipolar_jets' },
  { id: 'bipolar_jets',     index: 4,  t0: 18.0, t1: 24.0, title: 'Bipolar Protostellar Jets', sub: 'Magnetic collimation clears poles',         conservesFrom: 'accretion_disk',     conservesTo: 'ttauri_clearing' },
  { id: 'ttauri_clearing',  index: 5,  t0: 24.0, t1: 30.0, title: 'T-Tauri Clearing',          sub: 'Stellar wind sweeps the natal cocoon',      conservesFrom: 'bipolar_jets',       conservesTo: 'main_sequence' },
  { id: 'main_sequence',    index: 6,  t0: 30.0, t1: 36.0, title: 'Main Sequence Fusion',      sub: '4¹H → ⁴He · hydrostatic equilibrium',       conservesFrom: 'ttauri_clearing',    conservesTo: 'red_supergiant' },
  { id: 'red_supergiant',   index: 7,  t0: 36.0, t1: 42.0, title: 'Red Supergiant',            sub: 'Envelope swells · mass-loss shells',        conservesFrom: 'main_sequence',      conservesTo: 'onion_shells' },
  { id: 'onion_shells',     index: 8,  t0: 42.0, t1: 49.0, title: 'Concentric Shells',         sub: 'H → He → C → Ne → O → Si → ⁵⁶Fe',           conservesFrom: 'red_supergiant',     conservesTo: 'iron_collapse' },
  { id: 'iron_collapse',    index: 9,  t0: 49.0, t1: 54.0, title: 'Iron Core Collapse',        sub: 'Photodisintegration triggers infall lag',   conservesFrom: 'onion_shells',       conservesTo: 'shock_rebound' },
  { id: 'shock_rebound',    index: 10, t0: 54.0, t1: 59.0, title: 'Neutrino Shock Breakout',   sub: 'Asymmetric Rayleigh-Taylor rebound',        conservesFrom: 'iron_collapse',      conservesTo: 'supernova_ejecta' },
  { id: 'supernova_ejecta', index: 11, t0: 59.0, t1: 65.5, title: 'Supernova Ejecta',          sub: 'Heavy elements forged & dispersed',         conservesFrom: 'shock_rebound',      conservesTo: 'remnant_horizon' },
  { id: 'remnant_horizon',  index: 12, t0: 65.5, t1: 72.0, title: 'Event Horizon',             sub: 'Fallback collapse · b_crit ≈ 2.58 rₛ',      conservesFrom: 'supernova_ejecta',   conservesTo: null },
];

export const TOTAL_DURATION = 72.0;

export const ONION_LAYERS = [
  { id: 'H',  label: 'H',     name: 'Hydrogen',  r: 1.00, full: '#b5492c', mono: '#dcd7cc' },
  { id: 'He', label: 'He',    name: 'Helium',    r: 0.85, full: '#df8535', mono: '#b8b5ae' },
  { id: 'C',  label: 'C',     name: 'Carbon',    r: 0.70, full: '#ecc45e', mono: '#94938f' },
  { id: 'Ne', label: 'Ne',    name: 'Neon',      r: 0.57, full: '#59a4b8', mono: '#70706f' },
  { id: 'O',  label: 'O',     name: 'Oxygen',    r: 0.45, full: '#3d74b8', mono: '#505153' },
  { id: 'Si', label: 'Si',    name: 'Silicon',   r: 0.33, full: '#9ba8cc', mono: '#323336' },
  { id: 'Fe', label: 'Fe-56', name: 'Iron Core', r: 0.21, full: '#ff7033', mono: '__ACCENT__' },
];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-9, b - a));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeInCubic = (x) => Math.pow(clamp(x), 3);

function makeRng(seed) {
  if (typeof window !== 'undefined' && window.StageCore?.mulberry32) {
    return window.StageCore.mulberry32(seed);
  }
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function validateProcessChain(stages = PROCESS_CHAIN) {
  const issues = [];
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    if (s.t1 <= s.t0) issues.push(`stage ${s.id}: invalid duration`);
    if (i > 0) {
      const prev = stages[i - 1];
      if (Math.abs(s.t0 - prev.t1) > 1e-3) issues.push(`gap/overlap between ${prev.id} and ${s.id}`);
      if (s.conservesFrom !== prev.id) issues.push(`broken conservation link: ${s.id}.conservesFrom != ${prev.id}`);
    }
  }
  return { ok: issues.length === 0, count: stages.length, issues };
}

function buildPalette(colorMode = 'full') {
  if (colorMode === 'mono_amber' || colorMode === 'mono_crimson' || colorMode === 'mono_cyan') {
    const accents = { mono_amber: '#f5931e', mono_crimson: '#e02a1e', mono_cyan: '#38bdf8' };
    const accent = accents[colorMode];
    // Strictly matched to /mnt/adi/send.recive/ai img style/:
    // Pure ink-black + neutral charcoal/slate + stark bone parchment, ZERO sepia sky wash,
    // and ONLY 1-5% spot-accent pixels on the single focal energy peak!
    return {
      isMono: true,
      accentName: colorMode,
      accentHex: accent,
      bg: new THREE.Color('#040405'),
      fog: new THREE.Color('#050506'),
      ink: new THREE.Color('#f0ebe0'),
      muted: new THREE.Color('#7c7e82'),
      surface: new THREE.Color('#141517'),
      accent: new THREE.Color(accent),
      cloudCold: new THREE.Color('#47484b'),
      cloudWarm: new THREE.Color('#dfd9cc'),
      diskInner: new THREE.Color('#f2ede2'),
      diskOuter: new THREE.Color('#5c5d61'),
      jetCore: new THREE.Color(accent),
      jetAccent: new THREE.Color(accent),
      starCore: new THREE.Color('#f4efe5'),
      starHot: new THREE.Color('#c8c4bc'),
      starCool: new THREE.Color('#222326'),
      giantHot: new THREE.Color('#d2cdc4'),
      giantCool: new THREE.Color('#141517'),
      shockInner: new THREE.Color(accent),
      shockMid: new THREE.Color('#e6e1d6'),
      shockOuter: new THREE.Color('#48494d'),
      debrisLit: new THREE.Color('#2c2d30'),
      debrisRim: new THREE.Color('#d8d3c8'),
      bhDiskHot: new THREE.Color('#f3eee4'),
      bhDiskEdge: new THREE.Color('#4f5054'),
      rimLight: new THREE.Color('#e4e6ea'),
      nebulaA: new THREE.Color('#0e0f11'),
      nebulaB: new THREE.Color('#2b2c30'),
      bloomAmt: 0.16,
      bloomThreshold: 0.94,
      sat: 1.24,
      warm: 0.0,
    };
  }
  return {
    isMono: false,
    accentName: 'full',
    accentHex: '#ff9d42',
    bg: new THREE.Color('#020409'),
    fog: new THREE.Color('#050914'),
    ink: new THREE.Color('#f3f0e8'),
    muted: new THREE.Color('#8e9fb8'),
    surface: new THREE.Color('#0d1320'),
    accent: new THREE.Color('#ff9d42'),
    cloudCold: new THREE.Color('#2f64a8'),
    cloudWarm: new THREE.Color('#d47f4a'),
    diskInner: new THREE.Color('#ffdfa8'),
    diskOuter: new THREE.Color('#c9582a'),
    jetCore: new THREE.Color('#d4f2ff'),
    jetAccent: new THREE.Color('#3da4ff'),
    starCore: new THREE.Color('#fff5d6'),
    starHot: new THREE.Color('#ffaa3d'),
    starCool: new THREE.Color('#9e2b0e'),
    giantHot: new THREE.Color('#ff621f'),
    giantCool: new THREE.Color('#5a0d06'),
    shockInner: new THREE.Color('#ffdfa0'),
    shockMid: new THREE.Color('#ff642e'),
    shockOuter: new THREE.Color('#3a8dff'),
    debrisLit: new THREE.Color('#2d3544'),
    debrisRim: new THREE.Color('#ff8433'),
    bhDiskHot: new THREE.Color('#fff1d0'),
    bhDiskEdge: new THREE.Color('#db571c'),
    rimLight: new THREE.Color('#6ea4ff'),
    nebulaA: new THREE.Color('#0a1b36'),
    nebulaB: new THREE.Color('#2a121a'),
    bloomAmt: 0.34,
    bloomThreshold: 0.78,
    sat: 1.12,
    warm: 0.06,
  };
}

// ---------- Shared GLSL Noise ----------
const NOISE_GLSL = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float vnoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise3(p);
    p = p * 2.04 + vec3(11.3, 7.1, 13.7);
    a *= 0.5;
  }
  return v;
}
// Graphic-novel woodcut cross-hatching helper for mono chiaroscuro ink mode
float inkHatch(vec2 fc, float luma) {
  float d1 = smoothstep(-0.15, 0.25, sin((fc.x + fc.y) * 0.72));
  float d2 = smoothstep(-0.15, 0.25, sin((fc.x - fc.y) * 0.72));
  float mid = mix(0.60, 1.0, d1);
  float deep = mix(0.28, 1.0, d1 * d2);
  float h = mix(deep, mid, smoothstep(0.16, 0.34, luma));
  return mix(h, 1.0, smoothstep(0.46, 0.62, luma));
}
`;

const STAR_VS = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vObjPos;
varying vec3 vViewDir;
void main() {
  vObjPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

// Animated convective star photosphere
const STAR_FS = /* glsl */ `
${NOISE_GLSL}
varying vec3 vNormalW;
varying vec3 vObjPos;
varying vec3 vViewDir;
uniform float uTime;
uniform float uGiantMix;
uniform float uBrightness;
uniform vec3 uCoreCol;
uniform vec3 uHotCol;
uniform vec3 uCoolCol;
uniform vec3 uGiantHot;
uniform vec3 uGiantCool;
uniform vec3 uAccent;
uniform float uIsMono;

void main() {
  vec3 n = normalize(vObjPos);
  float freq = mix(5.2, 2.5, uGiantMix);
  float speed = mix(0.26, 0.12, uGiantMix);
  float gran = fbm3(n * freq + vec3(uTime * speed, -uTime * speed * 0.6, uTime * speed * 0.4));
  float fine = fbm3(n * (freq * 2.8) - vec3(0.0, uTime * speed * 1.4, uTime * speed * 0.7));
  float cell = clamp(gran * 0.68 + fine * 0.42, 0.0, 1.0);
  float ridge = smoothstep(0.38, 0.80, cell);
  float ndv = clamp(dot(normalize(vNormalW), normalize(vViewDir)), 0.0, 1.0);
  float limb = pow(ndv, mix(0.48, 0.82, uGiantMix));
  float rim = pow(1.0 - ndv, 2.8);

  if (uIsMono > 0.5) {
    // True stark B&W woodcut engraving + razor-sharp spot-accent solar limb flare!
    float inkVal = cell * (0.45 + 0.78 * limb);
    float stepped = mix(0.03, 0.38, smoothstep(0.26, 0.34, inkVal));
    stepped = mix(stepped, 0.94, smoothstep(0.56, 0.64, inkVal));
    float h = inkHatch(gl_FragCoord.xy, stepped);
    vec3 bw = vec3(stepped * h) * vec3(0.98, 0.96, 0.92);
    // Surgical spot accent ONLY along narrow coronal rim + hottest solar flares (~2-4% pixels!)
    float spot = smoothstep(0.60, 0.88, rim) + smoothstep(0.87, 0.96, cell) * 0.75 * smoothstep(0.25, 0.75, ndv);
    vec3 col = mix(bw, uAccent * 1.15, clamp(spot, 0.0, 0.95));
    gl_FragColor = vec4(col * clamp(uBrightness, 0.0, 1.25), 1.0);
    return;
  }

  vec3 msCol = mix(uCoolCol, uHotCol, smoothstep(0.18, 0.65, cell));
  msCol = mix(msCol, uCoreCol, smoothstep(0.65, 0.96, ridge));
  vec3 gCol = mix(uGiantCool, uGiantHot, smoothstep(0.22, 0.78, cell));
  gCol = mix(gCol, uCoreCol * 0.9, smoothstep(0.76, 0.98, fine) * 0.55);

  vec3 col = mix(msCol, gCol, uGiantMix);
  col *= (0.38 + 0.88 * limb);
  col += mix(uHotCol, uGiantHot, uGiantMix) * rim * 0.95;
  col *= mix(0.55, 1.32, smoothstep(0.18, 0.82, cell));
  gl_FragColor = vec4(col * uBrightness, 1.0);
}
`;

// Fresnel corona / Einstein photon ring
const CORONA_FS = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vViewDir;
uniform vec3 uColor;
uniform float uIntensity;
uniform float uPower;
void main() {
  float ndv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
  float fres = pow(clamp(1.0 - ndv, 0.0, 1.0), uPower);
  gl_FragColor = vec4(uColor * fres * uIntensity, fres * uIntensity);
}
`;

// Conserved 16,000-particle DUAL-POPULATION gas-puff + bright-spark GPU system!
// Gas puffs (aSeed.y < 0.78) are soft, lush volumetric clouds/disks/plumes;
// Sparks (aSeed.y >= 0.78) are crisp bright stars/knots/hot ejecta tracers.
const PARTICLE_VS = /* glsl */ `
attribute vec3 aCloud;
attribute vec3 aFrag;
attribute vec3 aDisk;
attribute vec3 aJet;
attribute vec3 aShock;
attribute vec3 aSeed; // x: phase, y: puff-vs-spark selector, z: temperature/accent

uniform float uTime;
uniform float uDpr;
uniform float uWCloud;
uniform float uWFrag;
uniform float uWDisk;
uniform float uWJet;
uniform float uWWind;
uniform float uWShell;
uniform float uWCollapse;
uniform float uWShock;
uniform float uWEjecta;
uniform float uWFallback;
uniform float uWBh;
uniform float uShockProgress;
uniform float uCollapseProgress;
uniform float uWindProgress;
uniform float uFallbackProgress;

varying float vTemp;
varying float vAlpha;
varying float vIsPuff;

vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

void main() {
  float ph = aSeed.x * 6.2831853;
  float isPuff = 1.0 - step(0.80, aSeed.y);

  // 1. Stratified filamentary molecular cloud
  vec3 pCloud = aCloud + vec3(
    sin(uTime * 0.22 + ph) * 0.16,
    cos(uTime * 0.18 + ph * 1.3) * 0.12,
    sin(uTime * 0.15 - ph * 0.8) * 0.16
  );

  // 2. Jeans fragmentation knots spinning inward
  float rFrag = max(0.32, length(aFrag));
  vec3 pFrag = rotY(aFrag, uTime * (0.28 + 1.25 / (rFrag + 0.55)));

  // 3. Flattened Keplerian accretion disk (wide sweeping spiral arms)
  float rDisk = max(0.45, length(aDisk.xz));
  float spiralAng = uTime * (1.8 / pow(rDisk, 0.82)) + 2.4 / (rDisk + 0.45);
  vec3 pDisk = rotY(aDisk, spiralAng);
  pDisk.y += sin(spiralAng * 2.0 + ph) * 0.04;

  // 4. Bipolar collimated jets for polar subset + swirling feed disk
  vec3 pJet = pDisk;
  if (aSeed.z > 0.74) {
    float stream = fract(aJet.y * 0.24 + uTime * 0.92 + aSeed.x);
    float sgn = aJet.z >= 0.0 ? 1.0 : -1.0;
    float h = stream * 5.6;
    float rad = 0.06 + stream * 0.48;
    float tw = stream * 12.0 + uTime * 4.2 + ph;
    pJet = vec3(cos(tw) * rad, sgn * (0.48 + h), sin(tw) * rad);
  }

  // 5. T-Tauri wind clearing cocoon
  float sweepR = 1.1 + uWindProgress * (2.6 + aSeed.y * 2.0);
  vec3 dirOut = normalize(pDisk + vec3(0.001));
  vec3 pWind = (aSeed.z > 0.30)
    ? mix(pDisk, dirOut * (length(pDisk) * 0.42 + sweepR), uWindProgress)
    : rotY(pDisk * vec3(0.55, 1.9, 0.55), uTime * 1.1);

  // 6-8. Subtle halo / coronal wind during main sequence, supergiant, cutaway
  float haloR = 1.55 + aSeed.y * 3.1;
  vec3 pShell = rotY(normalize(aCloud + vec3(0.001)) * haloR, uTime * 0.20);

  // 9. Iron core collapse (inner sucked aggressively, outer hangs)
  vec3 pCollapse = mix(pShell, pShell * mix(0.24, 0.92, aSeed.y), uCollapseProgress);

  // 10. Asymmetric Rayleigh-Taylor supernova shock plumes (lush billowing filaments!)
  float plume = 0.62 + 0.58 * abs(sin(aShock.x * 4.8 + ph * 0.6) * cos(aShock.z * 4.2 - aShock.y * 3.1));
  float rShock = 0.55 + pow(uShockProgress, 0.68) * (4.1 + aSeed.y * 2.4) * plume;
  vec3 pShock = rotY(normalize(aShock + vec3(0.001)) * rShock, uTime * 0.14);

  // 11. Supernova remnant filamentary shell (Cass A / Crab Nebula inspired!)
  float ejPlume = 0.68 + 0.52 * abs(sin(aShock.y * 5.2 + aShock.x * 3.8 + ph * 0.5));
  float rEj = (2.2 + uShockProgress * 2.5) * ejPlume + aSeed.y * 1.4;
  vec3 pEjecta = rotY(normalize(aShock + vec3(0.001)) * rEj, uTime * 0.09);

  // 12a. Fallback spiraling onto relativistic accretion disk
  float fbR = mix(length(pEjecta), 1.45 + aSeed.y * 3.85, clamp(uFallbackProgress, 0.0, 1.0));
  float fbAng = ph + uTime * (2.6 / pow(max(0.8, fbR), 1.1));
  vec3 fbDisk = vec3(cos(fbAng) * fbR, sin(fbAng * 3.0) * 0.08 * (1.0 - 0.65 * uFallbackProgress), sin(fbAng) * fbR);
  vec3 pFallback = mix(pEjecta, fbDisk, uFallbackProgress);

  // 12b. Steady black hole accretion stream (tilted inside particle group or matching disk plane)
  float bhR = 1.48 + pow(aSeed.x, 0.72) * 3.8;
  float bhAng = uTime * (2.8 / pow(max(0.85, bhR), 1.12)) + ph + 3.0 / (bhR + 0.4);
  vec3 pBh = (aSeed.z > 0.88)
    ? rotY(normalize(aCloud + vec3(0.001)) * (2.6 + aSeed.y * 3.1), uTime * 0.16)
    : vec3(cos(bhAng) * bhR, sin(bhAng * 2.0 + ph) * 0.07, sin(bhAng) * bhR);

  vec3 pos =
      pCloud * uWCloud +
      pFrag * uWFrag +
      pDisk * uWDisk +
      pJet * uWJet +
      pWind * uWWind +
      pShell * uWShell +
      pCollapse * uWCollapse +
      pShock * uWShock +
      pEjecta * uWEjecta +
      pFallback * uWFallback +
      pBh * uWBh;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float dist = max(1.2, -mv.z);
  // Volumetric puffs MUCH larger & softer than crisp sparks!
  float puffSize = mix(420.0, 980.0, aSeed.x) * (1.0 - 0.35 * uWDisk - 0.38 * uWBh);
  float sparkSize = mix(50.0, 125.0, aSeed.x);
  float rawSize = mix(sparkSize, puffSize, isPuff) * uDpr / dist;
  gl_PointSize = clamp(rawSize, 2.0, isPuff > 0.5 ? 115.0 : 18.0);

  vTemp = clamp(aSeed.z * 0.70 + (1.0 - clamp(length(pos) / 6.2, 0.0, 1.0)) * 0.46, 0.0, 1.0);
  vIsPuff = isPuff;
  float nearFade = smoothstep(1.2, 3.6, dist);
  float puffAlpha = mix(0.030, 0.068, aSeed.x) * (1.0 + 0.45 * uWShock + 0.25 * uWEjecta) * (1.0 - 0.65 * uWShell);
  float sparkAlpha = mix(0.32, 0.85, aSeed.x) * (1.0 - 0.35 * uWShell);
  vAlpha = nearFade * mix(sparkAlpha, puffAlpha, isPuff);
}
`;

const PARTICLE_FS = /* glsl */ `
uniform vec3 uColCold;
uniform vec3 uColWarm;
uniform vec3 uColAccent;
uniform float uAccentMix;
uniform float uAccentThresh;
uniform float uIntensity;
varying float vTemp;
varying float vAlpha;
varying float vIsPuff;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float falloff = mix(exp(-r2 * 26.0), exp(-r2 * 11.5) * smoothstep(0.25, 0.02, r2), vIsPuff);
  float core = mix(exp(-r2 * 64.0) * 0.55, 0.0, vIsPuff);
  vec3 c = mix(uColCold, uColWarm, smoothstep(0.18, 0.72, vTemp));
  c = mix(c, uColAccent, smoothstep(uAccentThresh, 0.99, vTemp) * uAccentMix);
  c += core * (1.0 - step(0.85, uAccentThresh) * 0.35);
  float a = falloff * vAlpha * uIntensity;
  gl_FragColor = vec4(c * a, a);
}
`;

// Soft helical bipolar jet cone + shock collar shader (replaces hard cyan torus!)
const JET_FS = /* glsl */ `
${NOISE_GLSL}
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vViewDir;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uCoreCol;
uniform vec3 uEdgeCol;
void main() {
  float flow = fbm3(vec3(vUv.x * 6.0, vUv.y * 5.0 - uTime * 3.8, uTime * 0.5));
  float spiral = 0.5 + 0.5 * sin(vUv.x * 18.8495 + vUv.y * 15.0 - uTime * 8.5);
  float axial = smoothstep(0.0, 0.10, vUv.y) * pow(1.0 - smoothstep(0.32, 1.0, vUv.y), 1.35);
  float edge = pow(clamp(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.0, 1.0), 1.55);
  float mask = axial * edge * (0.42 + 0.58 * flow) * (0.68 + 0.32 * spiral);
  vec3 col = mix(uEdgeCol, uCoreCol, smoothstep(0.32, 0.92, edge * flow));
  gl_FragColor = vec4(col * mask * 1.9 * uOpacity, mask * uOpacity);
}
`;

// Volumetric shock-plume filament shell (NO solid flat torus!)
const SHOCK_SHELL_VS = /* glsl */ `
${NOISE_GLSL}
varying vec3 vNormalW;
varying vec3 vObjPos;
varying vec3 vViewDir;
varying float vDisp;
uniform float uTime;
uniform float uTurbulence;
void main() {
  vec3 n = normalize(position);
  float d = fbm3(n * 3.4 + vec3(uTime * 0.25, -uTime * 0.18, uTime * 0.15)) - 0.5;
  float d2 = fbm3(n * 7.2 - vec3(uTime * 0.35, uTime * 0.2, 0.0)) - 0.5;
  vDisp = d * 0.72 + d2 * 0.36;
  vec3 displaced = position + n * (vDisp * uTurbulence);
  vObjPos = n;
  vec4 wp = modelMatrix * vec4(displaced, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * n);
  vViewDir = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SHOCK_SHELL_FS = /* glsl */ `
${NOISE_GLSL}
varying vec3 vNormalW;
varying vec3 vObjPos;
varying vec3 vViewDir;
varying float vDisp;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uInner;
uniform vec3 uMid;
uniform vec3 uOuter;
uniform float uIsMono;

void main() {
  vec3 n = normalize(vObjPos);
  float f1 = fbm3(n * 5.8 + vec3(uTime * 0.3, -uTime * 0.22, uTime * 0.18));
  float f2 = fbm3(n * 11.4 - vec3(uTime * 0.2, uTime * 0.34, -uTime * 0.1));
  float web = 1.0 - abs(f1 * 2.0 - 1.0);
  float filament = pow(clamp(web, 0.0, 1.0), 5.4);
  float fineWeb = pow(clamp(1.0 - abs(f2 * 2.0 - 1.0), 0.0, 1.0), 4.0) * 0.45;
  float knots = smoothstep(0.66, 0.94, f2) * 0.48;
  float ndv = abs(dot(normalize(vNormalW), normalize(vViewDir)));
  float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.3);

  float energy = (filament * 1.15 + fineWeb + knots) * (0.28 + 0.95 * rim) + rim * 0.14;
  if (uIsMono > 0.5) {
    float h = inkHatch(gl_FragCoord.xy, clamp(energy * 0.9, 0.0, 1.0));
    vec3 bw = mix(uOuter, uMid, smoothstep(0.18, 0.55, filament + rim * 0.4)) * h;
    // Surgical spot-color accent ONLY on the brightest shock cracks!
    vec3 col = mix(bw, uInner * 1.25, smoothstep(0.84, 0.99, energy));
    gl_FragColor = vec4(col * energy * uOpacity * 1.15, clamp(energy * uOpacity * 0.88, 0.0, 1.0));
    return;
  }
  vec3 col = mix(uOuter, uMid, smoothstep(0.18, 0.62, filament + vDisp * 0.45));
  col = mix(col, uInner, smoothstep(0.62, 0.98, energy));
  gl_FragColor = vec4(col * energy * uOpacity * 1.25, clamp(energy * uOpacity * 0.9, 0.0, 1.0));
}
`;

// Relativistic Keplerian accretion disk (tilted clearly with Doppler beaming!)
const BH_DISK_FS = /* glsl */ `
${NOISE_GLSL}
varying vec2 vUv;
varying vec3 vLocalPos;
uniform float uTime;
uniform float uOpacity;
uniform float uInnerR;
uniform float uOuterR;
uniform vec3 uHotCol;
uniform vec3 uEdgeCol;
uniform vec3 uAccent;
uniform float uIsMono;

void main() {
  vec2 p = vLocalPos.xz;
  float r = length(p);
  float rn = clamp((r - uInnerR) / max(1e-4, uOuterR - uInnerR), 0.0, 1.0);
  if (rn <= 0.001 || rn >= 0.999) discard;

  float theta = atan(p.y, p.x);
  float shear = theta + 10.5 / pow(max(0.75, r), 0.85) - uTime * (1.75 / pow(max(0.75, r), 0.55));
  float streaks = fbm3(vec3(cos(shear) * 2.6, rn * 9.5, sin(shear) * 2.6));
  float fine = fbm3(vec3(cos(shear * 2.0) * 4.0, rn * 18.0, sin(shear * 2.0) * 4.0));
  float bands = 0.58 + 0.42 * sin(rn * 42.0 + streaks * 5.0 - uTime * 2.2);
  float doppler = mix(0.45, 1.85, smoothstep(-0.95, 0.95, -p.x / max(0.5, r)));
  float env = smoothstep(0.0, 0.09, rn) * pow(1.0 - rn, 1.45);
  float heat = clamp((1.0 - rn * 0.78) * (0.42 + 0.65 * streaks + 0.25 * fine) * bands, 0.0, 1.0);

  if (uIsMono > 0.5) {
    // Engraved stark B&W swirling disk + surgical spot accent ONLY along tight inner ISCO lip!
    float h = inkHatch(gl_FragCoord.xy, heat);
    float stepped = mix(0.10, 0.92, smoothstep(0.32, 0.62, heat));
    vec3 bw = vec3(stepped * h) * vec3(0.97, 0.95, 0.90) * mix(0.55, 1.35, smoothstep(-0.95, 0.95, -p.x / max(0.5, r)));
    float innerLip = smoothstep(0.14, 0.015, rn) * smoothstep(0.0, 0.025, rn);
    vec3 col = mix(bw, uAccent * 1.4, innerLip * 0.92);
    gl_FragColor = vec4(col * env * uOpacity * 1.35, env * uOpacity);
    return;
  }

  vec3 col = mix(uEdgeCol, uHotCol, smoothstep(0.24, 0.85, heat));
  col *= doppler * mix(1.0, 2.2, pow(1.0 - rn, 1.4));
  gl_FragColor = vec4(col * env * uOpacity * 1.6, env * uOpacity);
}
`;

// Soft gravitationally lensed upper/lower plasma warp halo (replaces flat beige donut!)
const LENSED_HALO_FS = /* glsl */ `
${NOISE_GLSL}
varying vec2 vUv;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uHotCol;
uniform vec3 uEdgeCol;
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c);
  // Thin crescent ring hugging outside event horizon (r_shadow ~ 0.165 in quad space)
  float inner = 0.168;
  float outer = mix(0.29, 0.22, smoothstep(0.0, 1.0, abs(c.x) * 2.5));
  float ring = smoothstep(inner - 0.012, inner + 0.012, r) * (1.0 - smoothstep(inner + 0.015, outer, r));
  // Taper softly toward left/right equator where it merges into the main disk
  float polar = pow(clamp(abs(c.y) / max(0.001, r), 0.0, 1.0), 0.65);
  float doppler = mix(0.55, 1.65, smoothstep(0.32, -0.32, c.x));
  float ang = atan(c.y, c.x);
  float streaks = 0.58 + 0.42 * fbm3(vec3(ang * 5.0 + uTime * 0.9, r * 18.0, uTime * 0.2));
  float mask = ring * polar * streaks;
  vec3 col = mix(uEdgeCol, uHotCol, smoothstep(inner + 0.08, inner, r));
  gl_FragColor = vec4(col * mask * doppler * 1.65 * uOpacity, clamp(mask * uOpacity, 0.0, 1.0));
}
`;

// Background nebula sheet
const NEBULA_FS = /* glsl */ `
${NOISE_GLSL}
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uTint;
uniform float uStrength;
uniform float uIsMono;
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c * vec2(1.0, 1.25));
  float mask = smoothstep(0.68, 0.08, r);
  float n1 = fbm3(vec3(vUv * 3.4, uTime * 0.02));
  float n2 = fbm3(vec3(vUv * 6.8 + vec2(3.1, -1.7), -uTime * 0.015));
  float wisps = smoothstep(0.30, 0.86, n1 * 0.65 + n2 * 0.45);
  if (uIsMono > 0.5) {
    // Pure neutral engraved ink clouds — ZERO sepia/brown/accent wash in the background!
    float h = inkHatch(gl_FragCoord.xy, wisps * 0.5);
    vec3 col = mix(uColA, uColB, smoothstep(0.32, 0.72, wisps)) * h;
    gl_FragColor = vec4(col * wisps * mask * uStrength, wisps * mask * 0.75);
    return;
  }
  vec3 col = mix(uColA, uColB, n2) + uTint * wisps * 0.28;
  gl_FragColor = vec4(col * wisps * mask * uStrength, wisps * mask * 0.8);
}
`;

// ---------- Helpers ----------
function makeStarSpriteTex() {
  const c = (typeof window !== 'undefined' && window.StageCore?.createStarSpriteCanvas)
    ? window.StageCore.createStarSpriteCanvas(64)
    : (() => {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 64;
        const g = cv.getContext('2d');
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(255,255,255,1)');
        gr.addColorStop(0.25, 'rgba(255,255,255,0.85)');
        gr.addColorStop(0.6, 'rgba(255,255,255,0.18)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        return cv;
      })();
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

// Smooth-shaded dark angular shard/rock geometry (NOT bright faceted golf balls!)
function makeShardGeometry(rng, radius = 0.085) {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const s = [rng() * 10, rng() * 10, rng() * 10];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = 0.72 + 0.22 * Math.sin(v.x * 24.0 + s[0]) + 0.18 * Math.cos(v.y * 21.0 + s[1]) + 0.14 * Math.sin(v.z * 26.0 + s[2]);
    v.multiplyScalar(n);
    // Elongated shard silhouette
    v.x *= 1.35;
    v.y *= 0.42;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeRoughnessTex(seed = 77) {
  const rng = makeRng(seed);
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < 128 * 128; i++) {
    const val = Math.floor(140 + rng() * 105);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = val;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Crisp camera-facing 7-layer concentric onion-shell wedge cutaway!
// SphereGeometry phi=0 starts at +X sweeping toward -Z; keeping solid body across
// [0.55π .. 1.98π] leaves the OPEN cutaway wedge squarely facing front-right (+Z, +X)!
function buildOnionShellGroup(pal) {
  const group = new THREE.Group();
  const wedgeAngle = Math.PI * 0.57; // ~103° clean open front-right wedge (+X, +Z)
  // Three.js SphereGeometry: x = -r cos(phi) sin(th), z = +r sin(phi) sin(th)
  // phi=PI/2 -> +Z (front), phi=PI -> +X (right), phi=3PI/2 -> -Z (back), phi=2PI -> -X (left)
  // Sweeping solid shell [1.04*PI .. 2.47*PI] leaves [0.47*PI .. 1.04*PI] wide open facing (+X, +Z) camera!
  const phiStart = Math.PI * 1.04;
  const phiLength = Math.PI * 2 - wedgeAngle;
  const edgeA = phiStart;             // +X, +Z (right-side cutaway face closest to labels!)
  const edgeB = phiStart + phiLength; // +Z, slightly -X (left-side cutaway face)

  const layerMeshes = [];
  const capMeshes = [];
  const anchorLocals = [];

  for (let i = 0; i < ONION_LAYERS.length; i++) {
    const L = ONION_LAYERS[i];
    const colHex = pal.isMono ? (L.mono === '__ACCENT__' ? pal.accentHex : L.mono) : L.full;
    const isCore = i === ONION_LAYERS.length - 1;
    // Slight step-out per shell so inner layers feel physically proud & sculpted
    const r = L.r * 1.56;
    const geo = new THREE.SphereGeometry(r, 64, 40, phiStart, phiLength, 0, Math.PI);
    const mat = isCore
      ? new THREE.MeshBasicMaterial({ color: new THREE.Color(colHex), side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({
          color: new THREE.Color(colHex),
          emissive: new THREE.Color(colHex),
          emissiveIntensity: pal.isMono ? 0.14 : 0.20 + i * 0.08,
          roughness: 0.58,
          metalness: 0.10,
          side: THREE.DoubleSide,
        });
    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);
    layerMeshes.push({ mesh, mat, baseR: r, layer: L, isCore });

    // Cross-section cap planes along BOTH cutaway edges (XY semicircle rotated around Y!)
    // RingGeometry semicircle lies in XY with +X pointing out: rotation.y = -phi puts +X at (+cos phi, 0, -sin phi) == SphereGeometry!
    const innerR = isCore ? 0.001 : ONION_LAYERS[i + 1].r * 1.56 + 0.003;
    const capGeo = new THREE.RingGeometry(innerR, r, 64, 1, -Math.PI * 0.5, Math.PI);
    const capMat = isCore
      ? new THREE.MeshBasicMaterial({ color: new THREE.Color(colHex), side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({
          color: new THREE.Color(colHex).multiplyScalar(1.02),
          emissive: new THREE.Color(colHex),
          emissiveIntensity: pal.isMono ? 0.28 : 0.52 + i * 0.11,
          roughness: 0.48,
          metalness: 0.12,
          side: THREE.DoubleSide,
        });
    const capA = new THREE.Mesh(capGeo, capMat);
    capA.rotation.y = edgeA; // Wait: Three SphereGeometry uses x = -r*cos(phi)*sin(theta), z = r*sin(phi)*sin(theta) -> match exact sign!
    const capB = new THREE.Mesh(capGeo, capMat);
    capB.rotation.y = edgeB;
    group.add(capA, capB);
    capMeshes.push({ capA, capB, mat: capMat, layer: L, isCore });

    // Exact match to Three.js SphereGeometry formula for edge A (+X/+Z right-hand cutaway face closest to labels):
    // Arrange vertically monotonically from core (center) down/up symmetrically so leaders never cross!
    const midR = isCore ? 0.0 : (innerR + r) * 0.5;
    const elevAngle = isCore ? 0.0 : lerp(-0.56, 0.64, i / (ONION_LAYERS.length - 2));
    const localVec = new THREE.Vector3(
      -midR * Math.cos(edgeA) * Math.cos(elevAngle),
      midR * Math.sin(elevAngle),
      midR * Math.sin(edgeA) * Math.cos(elevAngle)
    );
    anchorLocals.push({ id: L.id, label: L.label, name: L.name, local: localVec, color: colHex });
  }

  // Exact Three.js SphereGeometry meridian seam fix: RingGeometry (+X,Y,0) needs rotation.y = PI + phi to align with (-cos phi, Y, sin phi)!
  for (const cm of capMeshes) {
    cm.capA.rotation.y = Math.PI + edgeA;
    cm.capB.rotation.y = Math.PI + edgeB;
  }

  // Crisp glowing rim outline around both cutaway meridians
  const ringPts = new THREE.EllipseCurve(0, 0, 1.565, 1.565, -Math.PI * 0.5, Math.PI * 0.5, false, 0)
    .getPoints(64).map((p) => new THREE.Vector3(p.x, p.y, 0));
  const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ringPts), 64, 0.011, 8, false);
  const rimMat = new THREE.MeshBasicMaterial({ color: pal.ink });
  const rimA = new THREE.Mesh(rimGeo, rimMat);
  rimA.rotation.y = Math.PI + edgeA;
  const rimB = new THREE.Mesh(rimGeo, rimMat);
  rimB.rotation.y = Math.PI + edgeB;
  group.add(rimA, rimB);

  return { group, layerMeshes, capMeshes, anchorLocals, rimMat };
}

// ---------- Main Factory ----------
export function createCosmicLifecycle(canvasOrOpts, maybeOpts = {}) {
  const isCanvas = canvasOrOpts && typeof canvasOrOpts.getContext === 'function';
  const opts = isCanvas ? maybeOpts : (canvasOrOpts || {});
  const canvas = isCanvas ? canvasOrOpts : opts.canvas;
  const width = opts.width || 1920;
  const height = opts.height || 1080;
  const dpr = Math.min(opts.dpr || 1, 2);
  let colorMode = opts.colorMode || 'full';
  let pal = buildPalette(colorMode);
  const particleCount = opts.particleCount || 15000;
  const debrisCount = opts.debrisCount || 360;
  const fgCount = opts.fgCount || 90;
  const stages = opts.stages || PROCESS_CHAIN;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
    alpha: false,
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(pal.bg, 1.0);

  const scene = new THREE.Scene();
  scene.background = pal.bg.clone();
  scene.fog = new THREE.FogExp2(pal.fog.getHex(), 0.020);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.15, 160);
  camera.position.set(0, 2.2, 11.5);
  camera.lookAt(0, 0, 0);

  const post = createPostPipeline(renderer, scene, camera, width, height, {
    samples: opts.samples ?? 0,
    ssaa: opts.ssaa ?? 1,
    focusDist: 10.5,
    aperture: 5.5,
    maxCoc: 14.0,
    bloomAmt: pal.bloomAmt,
    bloomThreshold: pal.bloomThreshold,
    vignette: 0.36,
    contrast: 0.16,
    sat: pal.sat,
    warm: pal.warm,
    fade: 1.0,
  });

  // ---------- Motivated 3-Point Lighting ----------
  const heroLight = new THREE.PointLight(pal.starHot, 18, 42, 1.6);
  heroLight.position.set(0.4, 0.3, 0.4);
  scene.add(heroLight);
  const rimDir = new THREE.DirectionalLight(pal.rimLight, 2.2);
  rimDir.position.set(-10, 7, -8);
  scene.add(rimDir);
  const keyFill = new THREE.DirectionalLight(pal.ink, 0.85);
  keyFill.position.set(8, 5, 9);
  scene.add(keyFill);
  const hemi = new THREE.HemisphereLight(pal.muted, pal.surface, 0.42);
  scene.add(hemi);

  const rng = makeRng(opts.seed || 20261221);
  const starTex = makeStarSpriteTex();
  const roughTex = makeRoughnessTex(109);

  // ---------- LAYER 3: Deep Starfield + Volumetric Nebula Strata ----------
  const bgGroup = new THREE.Group();
  scene.add(bgGroup);
  function buildStarField(count, minR, maxR, size, opacity) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const th = rng() * Math.PI * 2;
      const cz = rng() * 2 - 1;
      const sr = Math.sqrt(1 - cz * cz);
      const r = lerp(minR, maxR, Math.pow(rng(), 0.72));
      pos[i * 3] = r * sr * Math.cos(th);
      pos[i * 3 + 1] = r * cz;
      pos[i * 3 + 2] = r * sr * Math.sin(th);
      if (pal.isMono) {
        const lum = lerp(0.42, 0.98, rng());
        tmp.setRGB(lum, lum * 0.99, lum * 0.96);
      } else {
        const t = rng();
        if (t < 0.25) tmp.setHex(0x9bc4ff);
        else if (t < 0.78) tmp.setHex(0xf3f5fa);
        else tmp.setHex(0xffd2a1);
      }
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size, map: starTex, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    return new THREE.Points(geo, mat);
  }
  bgGroup.add(buildStarField(2800, 34, 80, 0.36, 0.85), buildStarField(420, 20, 44, 0.72, 0.90));

  const nebulaMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: NEBULA_FS,
    uniforms: {
      uTime: { value: 0 },
      uColA: { value: pal.nebulaA.clone() },
      uColB: { value: pal.nebulaB.clone() },
      uTint: { value: pal.accent.clone() },
      uStrength: { value: 0.72 },
      uIsMono: { value: pal.isMono ? 1.0 : 0.0 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const neb1 = new THREE.Mesh(new THREE.PlaneGeometry(54, 30), nebulaMat);
  neb1.position.set(-4, 2, -28); neb1.rotation.z = 0.22;
  const neb2 = new THREE.Mesh(new THREE.PlaneGeometry(48, 26), nebulaMat);
  neb2.position.set(7, -3, -34); neb2.rotation.z = -0.35;
  bgGroup.add(neb1, neb2);

  // ---------- LAYER 2A: Conserved 15,000-Particle Gas-Puff & Spark Flow ----------
  const pCloud = new Float32Array(particleCount * 3);
  const pFrag = new Float32Array(particleCount * 3);
  const pDisk = new Float32Array(particleCount * 3);
  const pJet = new Float32Array(particleCount * 3);
  const pShock = new Float32Array(particleCount * 3);
  const pSeed = new Float32Array(particleCount * 3);
  const knots = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(2.3, 0.55, -0.9),
    new THREE.Vector3(-2.1, -0.45, 1.05),
  ];

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const u = rng(), v = rng(), w = rng();
    const fil = i % 5;
    const fAng = fil * 1.256 + (u - 0.5) * 0.95;
    const fRad = 0.7 + Math.pow(v, 0.75) * 5.2;
    pCloud[i3] = Math.cos(fAng) * fRad + (rng() - 0.5) * 1.5;
    pCloud[i3 + 1] = Math.sin(fAng * 2.0) * 1.6 + (w - 0.5) * 2.5;
    pCloud[i3 + 2] = Math.sin(fAng) * fRad + (rng() - 0.5) * 1.5;

    const kIdx = i < particleCount * 0.62 ? 0 : (i % 2 === 0 ? 1 : 2);
    const kc = knots[kIdx];
    const kr = (kIdx === 0 ? 0.5 : 0.3) + Math.pow(rng(), 1.4) * (kIdx === 0 ? 2.6 : 1.3);
    const kth = rng() * Math.PI * 2;
    const kcz = rng() * 2 - 1;
    const ksr = Math.sqrt(1 - kcz * kcz);
    pFrag[i3] = kc.x + kr * ksr * Math.cos(kth);
    pFrag[i3 + 1] = kc.y + kr * kcz * 0.62;
    pFrag[i3 + 2] = kc.z + kr * ksr * Math.sin(kth);

    const dr = 0.62 + Math.pow(rng(), 0.72) * 4.45;
    const da = rng() * Math.PI * 2;
    const thick = lerp(0.06, 0.38, (dr - 0.62) / 4.45);
    pDisk[i3] = Math.cos(da) * dr;
    pDisk[i3 + 1] = (rng() - 0.5) * 2.0 * thick;
    pDisk[i3 + 2] = Math.sin(da) * dr;

    pJet[i3] = rng();
    pJet[i3 + 1] = rng() * 4.5;
    pJet[i3 + 2] = i % 2 === 0 ? 1.0 : -1.0;

    const st = Math.acos(1 - 2 * rng());
    const sp = rng() * Math.PI * 2;
    pShock[i3] = Math.sin(st) * Math.cos(sp);
    pShock[i3 + 1] = Math.cos(st);
    pShock[i3 + 2] = Math.sin(st) * Math.sin(sp);

    pSeed[i3] = rng();
    pSeed[i3 + 1] = rng();
    pSeed[i3 + 2] = rng();
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pCloud, 3));
  particleGeo.setAttribute('aCloud', new THREE.BufferAttribute(pCloud, 3));
  particleGeo.setAttribute('aFrag', new THREE.BufferAttribute(pFrag, 3));
  particleGeo.setAttribute('aDisk', new THREE.BufferAttribute(pDisk, 3));
  particleGeo.setAttribute('aJet', new THREE.BufferAttribute(pJet, 3));
  particleGeo.setAttribute('aShock', new THREE.BufferAttribute(pShock, 3));
  particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 3));

  const particleMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_VS,
    fragmentShader: PARTICLE_FS,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: dpr },
      uWCloud: { value: 1 }, uWFrag: { value: 0 }, uWDisk: { value: 0 }, uWJet: { value: 0 },
      uWWind: { value: 0 }, uWShell: { value: 0 }, uWCollapse: { value: 0 },
      uWShock: { value: 0 }, uWEjecta: { value: 0 }, uWFallback: { value: 0 }, uWBh: { value: 0 },
      uShockProgress: { value: 0 }, uCollapseProgress: { value: 0 }, uWindProgress: { value: 0 }, uFallbackProgress: { value: 0 },
      uColCold: { value: pal.cloudCold.clone() },
      uColWarm: { value: pal.cloudWarm.clone() },
      uColAccent: { value: pal.accent.clone() },
      uAccentMix: { value: pal.isMono ? 0.92 : 0.72 },
      uAccentThresh: { value: pal.isMono ? 0.88 : 0.62 },
      uIntensity: { value: 1.0 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const particleSys = new THREE.Points(particleGeo, particleMat);
  particleSys.frustumCulled = false;
  scene.add(particleSys);

  // ---------- LAYER 2B: Hero Star Photosphere + Corona + Magnetic Loops ----------
  const starGroup = new THREE.Group();
  scene.add(starGroup);
  const starMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VS, fragmentShader: STAR_FS,
    uniforms: {
      uTime: { value: 0 }, uGiantMix: { value: 0 }, uBrightness: { value: 1.0 },
      uCoreCol: { value: pal.starCore.clone() }, uHotCol: { value: pal.starHot.clone() },
      uCoolCol: { value: pal.starCool.clone() }, uGiantHot: { value: pal.giantHot.clone() },
      uGiantCool: { value: pal.giantCool.clone() }, uAccent: { value: pal.accent.clone() }, uIsMono: { value: pal.isMono ? 1.0 : 0.0 },
    },
  });
  starGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 48), starMat));

  const coronaMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VS, fragmentShader: CORONA_FS,
    uniforms: { uColor: { value: pal.starHot.clone() }, uIntensity: { value: 1.0 }, uPower: { value: 3.1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
  });
  starGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.28, 48, 32), coronaMat));

  const fieldGroup = new THREE.Group();
  const fieldMat = new THREE.MeshBasicMaterial({
    color: pal.isMono ? pal.accent : pal.jetAccent,
    transparent: true, opacity: pal.isMono ? 0.55 : 0.36, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 10; i++) {
    const phi = (i / 10) * Math.PI * 2;
    const pts = [];
    const maxR = i % 2 === 0 ? 2.65 : 2.05;
    for (let s = 0; s <= 24; s++) {
      const th = lerp(0.18, Math.PI - 0.18, s / 24);
      const r = Math.max(0.88, maxR * Math.sin(th) * Math.sin(th));
      pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)));
    }
    fieldGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.011, 6, false), fieldMat));
  }
  starGroup.add(fieldGroup);

  // ---------- LAYER 2C: Bipolar Protostellar Jets (Soft Shader Collars, NO hard rings!) ----------
  const jetGroup = new THREE.Group();
  const jetMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VS.replace('varying vec3 vObjPos;', 'varying vec2 vUv; varying vec3 vObjPos;').replace('vObjPos = position;', 'vUv = uv; vObjPos = position;'),
    fragmentShader: JET_FS,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uCoreCol: { value: pal.jetCore.clone() }, uEdgeCol: { value: pal.jetAccent.clone() } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const jetTopGeo = new THREE.CylinderGeometry(0.62, 0.05, 6.0, 32, 16, true);
  jetTopGeo.translate(0, 3.1, 0);
  const jetTop = new THREE.Mesh(jetTopGeo, jetMat);
  const jetBot = new THREE.Mesh(jetTopGeo, jetMat);
  jetBot.rotation.z = Math.PI;
  // Soft inner core beam
  const coreBeamGeo = new THREE.CylinderGeometry(0.18, 0.03, 5.8, 16, 8, true);
  coreBeamGeo.translate(0, 3.0, 0);
  const coreBeamTop = new THREE.Mesh(coreBeamGeo, jetMat);
  const coreBeamBot = new THREE.Mesh(coreBeamGeo, jetMat);
  coreBeamBot.rotation.z = Math.PI;
  jetGroup.add(jetTop, jetBot, coreBeamTop, coreBeamBot);
  jetGroup.visible = false;
  scene.add(jetGroup);

  // ---------- LAYER 2D: Crisp 3D Onion-Shell Wedge Cutaway (OPEN Wedge Faces Camera!) ----------
  const onion = buildOnionShellGroup(pal);
  onion.group.visible = false;
  onion.group.rotation.x = 0.22;
  scene.add(onion.group);

  // ---------- LAYER 2E: Filamentary Supernova Shock Breakout (NO flat blue torus!) ----------
  const shockGroup = new THREE.Group();
  const shockMat = new THREE.ShaderMaterial({
    vertexShader: SHOCK_SHELL_VS,
    fragmentShader: SHOCK_SHELL_FS,
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: 0 }, uTurbulence: { value: 0.42 },
      uInner: { value: pal.shockInner.clone() },
      uMid: { value: pal.shockMid.clone() },
      uOuter: { value: pal.shockOuter.clone() },
      uIsMono: { value: pal.isMono ? 1.0 : 0.0 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const shockOuterShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 5), shockMat);
  const shockInnerShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 4), shockMat);
  shockInnerShell.rotation.set(1.1, 0.7, 0.4);
  shockGroup.add(shockOuterShell, shockInnerShell);

  // Soft radial-glow proto-remnant core fading smoothly outward (never a flat pale sticker disc!)
  const reboundCoreMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VS,
    fragmentShader: /* glsl */ `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float ndv = clamp(abs(dot(normalize(vNormalW), normalize(vViewDir))), 0.0, 1.0);
        float glow = pow(ndv, 3.6);
        gl_FragColor = vec4(uColor * glow * 2.2 * uOpacity, glow * uOpacity);
      }
    `,
    uniforms: { uColor: { value: pal.shockInner.clone() }, uOpacity: { value: 0.0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const reboundCore = new THREE.Mesh(new THREE.SphereGeometry(0.68, 32, 24), reboundCoreMat);
  shockGroup.add(reboundCore);
  shockGroup.visible = false;
  scene.add(shockGroup);

  // ---------- LAYER 2F: Relativistic Black Hole + Tilted Doppler Disk + Soft Lensed Halo ----------
  const bhGroup = new THREE.Group();
  bhGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 64, 48), new THREE.MeshBasicMaterial({ color: 0x000000 })));

  // Razor-thin blazing Einstein photon ring hugging the event horizon shadow (SPOT ACCENT in mono!)
  const photonRingMat = new THREE.ShaderMaterial({
    vertexShader: STAR_VS, fragmentShader: CORONA_FS,
    uniforms: { uColor: { value: (pal.isMono ? pal.accent : pal.bhDiskHot).clone() }, uIntensity: { value: 2.3 }, uPower: { value: 14.0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
  });
  bhGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 48), photonRingMat));

  const bhDiskMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: BH_DISK_FS,
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: 0 }, uInnerR: { value: 1.24 }, uOuterR: { value: 4.85 },
      uHotCol: { value: pal.bhDiskHot.clone() }, uEdgeCol: { value: pal.bhDiskEdge.clone() }, uAccent: { value: pal.accent.clone() }, uIsMono: { value: pal.isMono ? 1.0 : 0.0 },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const bhDiskGeo = new THREE.RingGeometry(1.24, 4.85, 128, 16);
  bhDiskGeo.rotateX(-Math.PI * 0.5);
  bhGroup.add(new THREE.Mesh(bhDiskGeo, bhDiskMat));

  // Camera-aligned billboard shader for soft gravitationally lensed upper/lower warp halo (zero plastic torus!)
  const lensedHaloMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: LENSED_HALO_FS,
    uniforms: {
      uTime: { value: 0 }, uOpacity: { value: 0 },
      uHotCol: { value: pal.bhDiskHot.clone() }, uEdgeCol: { value: pal.bhDiskEdge.clone() },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const lensedHaloMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 6.0), lensedHaloMat);
  lensedHaloMesh.renderOrder = 3;
  // Slightly tilted disk so spiral vortex & Doppler beaming read immediately!
  bhGroup.rotation.x = 0.24;
  bhGroup.rotation.z = -0.10;
  bhGroup.visible = false;
  scene.add(bhGroup);
  scene.add(lensedHaloMesh);
  lensedHaloMesh.visible = false;

  // ---------- LAYER 2G: Fine Dark-Lit 3D Shards (Accent Ejecta, NEVER Pink Golf Balls!) ----------
  const shardGeo = makeShardGeometry(rng, 0.075);
  const shardMat = new THREE.MeshStandardMaterial({
    color: pal.debrisLit.clone(),
    emissive: pal.debrisRim.clone(),
    emissiveIntensity: 0.08,
    roughness: 0.62,
    roughnessMap: roughTex,
    metalness: 0.55,
  });
  const debrisMesh = new THREE.InstancedMesh(shardGeo, shardMat, debrisCount);
  const debrisData = [];
  for (let i = 0; i < debrisCount; i++) {
    const th = rng() * Math.PI * 2;
    const cz = rng() * 2 - 1;
    const sr = Math.sqrt(1 - cz * cz);
    const dir = new THREE.Vector3(sr * Math.cos(th), cz, sr * Math.sin(th)).normalize();
    debrisData.push({
      dir,
      baseAngle: rng() * Math.PI * 2,
      orbitR: lerp(2.1, 6.0, Math.pow(rng(), 0.72)),
      speed: lerp(0.14, 0.65, rng()),
      yOff: (rng() - 0.5) * 0.45,
      scale: lerp(0.28, 1.35, Math.pow(rng(), 1.85)),
      spin: new THREE.Vector3((rng() - 0.5) * 2.5, (rng() - 0.5) * 2.5, (rng() - 0.5) * 2.5),
      ejSpeed: lerp(2.6, 8.2, Math.pow(rng(), 0.85)),
      isHot: rng() > 0.65,
    });
  }
  scene.add(debrisMesh);

  // ---------- LAYER 1: Subtle Peripheral Foreground Dust/Silhouettes (Hero Sightline Clear!) ----------
  const fgGeo = makeShardGeometry(rng, 0.11);
  const fgMat = new THREE.MeshStandardMaterial({
    color: pal.isMono ? new THREE.Color('#282725') : new THREE.Color('#1f2633'),
    roughness: 0.88,
    roughnessMap: roughTex,
    metalness: 0.25,
  });
  const fgMesh = new THREE.InstancedMesh(fgGeo, fgMat, fgCount);
  const fgData = [];
  for (let i = 0; i < fgCount; i++) {
    // Place on wide equatorial & lower outer ring so ZERO rocks block hero center or top-left title!
    const yBand = rng() > 0.5 ? lerp(-4.2, -1.75, rng()) : lerp(1.9, 4.4, rng());
    fgData.push({
      angle: rng() * Math.PI * 2,
      dist: lerp(7.2, 11.4, rng()),
      height: yBand,
      speed: lerp(0.04, 0.12, rng()) * (rng() > 0.5 ? 1 : -1),
      scale: lerp(0.32, 1.15, Math.pow(rng(), 1.7)),
      spin: new THREE.Vector3(rng() * 0.6, rng() * 0.6, rng() * 0.6),
    });
  }
  scene.add(fgMesh);

  const _dummy = new THREE.Object3D();
  const _tmpV = new THREE.Vector3();
  const _camTarget = new THREE.Vector3(0, 0, 0);
  const _camForward = new THREE.Vector3();
  let _lastAnchors = [];
  let _debugCam = null;

  function getStageAt(t) {
    const tt = clamp(t, 0, TOTAL_DURATION);
    for (let i = 0; i < stages.length; i++) {
      if (tt < stages[i].t1 || i === stages.length - 1) return stages[i];
    }
    return stages[0];
  }

  function applyPalette(mode) {
    colorMode = mode;
    pal = buildPalette(mode);
    renderer.setClearColor(pal.bg, 1.0);
    scene.background.copy(pal.bg);
    scene.fog.color.copy(pal.fog);
    heroLight.color.copy(pal.isMono ? pal.ink : pal.starHot);
    rimDir.color.copy(pal.rimLight);
    keyFill.color.copy(pal.ink);
    hemi.color.copy(pal.muted);
    hemi.groundColor.copy(pal.surface);
    nebulaMat.uniforms.uColA.value.copy(pal.nebulaA);
    nebulaMat.uniforms.uColB.value.copy(pal.nebulaB);
    nebulaMat.uniforms.uTint.value.copy(pal.accent);
    nebulaMat.uniforms.uIsMono.value = pal.isMono ? 1.0 : 0.0;
    particleMat.uniforms.uColCold.value.copy(pal.cloudCold);
    particleMat.uniforms.uColWarm.value.copy(pal.cloudWarm);
    particleMat.uniforms.uColAccent.value.copy(pal.accent);
    particleMat.uniforms.uAccentMix.value = pal.isMono ? 0.92 : 0.72;
    particleMat.uniforms.uAccentThresh.value = pal.isMono ? 0.88 : 0.62;
    starMat.uniforms.uCoreCol.value.copy(pal.starCore);
    starMat.uniforms.uHotCol.value.copy(pal.starHot);
    starMat.uniforms.uCoolCol.value.copy(pal.starCool);
    starMat.uniforms.uGiantHot.value.copy(pal.giantHot);
    starMat.uniforms.uGiantCool.value.copy(pal.giantCool);
    starMat.uniforms.uAccent.value.copy(pal.accent);
    starMat.uniforms.uIsMono.value = pal.isMono ? 1.0 : 0.0;
    coronaMat.uniforms.uColor.value.copy(pal.isMono ? pal.accent : pal.starHot);
    jetMat.uniforms.uCoreCol.value.copy(pal.jetCore);
    jetMat.uniforms.uEdgeCol.value.copy(pal.jetAccent);
    fieldMat.color.copy(pal.isMono ? pal.accent : pal.jetAccent);
    shockMat.uniforms.uInner.value.copy(pal.shockInner);
    shockMat.uniforms.uMid.value.copy(pal.shockMid);
    shockMat.uniforms.uOuter.value.copy(pal.shockOuter);
    shockMat.uniforms.uIsMono.value = pal.isMono ? 1.0 : 0.0;
    reboundCoreMat.uniforms.uColor.value.copy(pal.shockInner);
    photonRingMat.uniforms.uColor.value.copy(pal.isMono ? pal.accent : pal.bhDiskHot);
    bhDiskMat.uniforms.uHotCol.value.copy(pal.bhDiskHot);
    bhDiskMat.uniforms.uEdgeCol.value.copy(pal.bhDiskEdge);
    bhDiskMat.uniforms.uAccent.value.copy(pal.accent);
    bhDiskMat.uniforms.uIsMono.value = pal.isMono ? 1.0 : 0.0;
    lensedHaloMat.uniforms.uHotCol.value.copy(pal.bhDiskHot);
    lensedHaloMat.uniforms.uEdgeCol.value.copy(pal.bhDiskEdge);
    shardMat.color.copy(pal.debrisLit);
    shardMat.emissive.copy(pal.debrisRim);
    onion.rimMat.color.copy(pal.ink);
    onion.layerMeshes.forEach(({ mat, layer, isCore }) => {
      const hex = pal.isMono ? (layer.mono === '__ACCENT__' ? pal.accentHex : layer.mono) : layer.full;
      mat.color.set(hex); if (!isCore) { mat.emissive.set(hex); mat.emissiveIntensity = pal.isMono ? 0.14 : 0.20; }
    });
    onion.capMeshes.forEach(({ mat, layer, isCore }) => {
      const hex = pal.isMono ? (layer.mono === '__ACCENT__' ? pal.accentHex : layer.mono) : layer.full;
      mat.color.set(hex); if (!isCore) { mat.emissive.set(hex); mat.emissiveIntensity = pal.isMono ? 0.28 : 0.54; }
    });
    post.setGrade({ bloomAmt: pal.bloomAmt, bloomThreshold: pal.bloomThreshold, sat: pal.sat, warm: pal.warm });
  }

  function stageWeights(t) {
    const bw = 1.65;
    const centers = [
      { k: 'cloud',    a: 0,    b: 6.0  },
      { k: 'frag',     a: 6.0,  b: 12.0 },
      { k: 'disk',     a: 12.0, b: 18.0 },
      { k: 'jet',      a: 18.0, b: 24.0 },
      { k: 'wind',     a: 24.0, b: 30.0 },
      { k: 'shell',    a: 30.0, b: 49.0 },
      { k: 'collapse', a: 49.0, b: 54.0 },
      { k: 'shock',    a: 54.0, b: 59.0 },
      { k: 'ejecta',   a: 59.0, b: 65.5 },
      { k: 'fallback', a: 65.5, b: 68.5 },
      { k: 'bh',       a: 68.5, b: 72.5 },
    ];
    const w = {};
    let sum = 0;
    for (const c of centers) {
      const rise = c.a === 0 ? 1.0 : smooth(seg(t, c.a - bw, c.a + bw * 0.55));
      const fall = c.b >= 72.0 ? 1.0 : 1.0 - smooth(seg(t, c.b - bw, c.b + bw * 0.55));
      const val = Math.max(0, rise * fall);
      w[c.k] = val; sum += val;
    }
    const inv = sum > 1e-5 ? 1.0 / sum : 1.0;
    for (const k of Object.keys(w)) w[k] *= inv;
    return w;
  }

  function seek(t) {
    const tt = clamp(t, 0, TOTAL_DURATION);
    const u = tt / TOTAL_DURATION;
    const w = stageWeights(tt);

    // ---------- Particles ----------
    const pu = particleMat.uniforms;
    pu.uTime.value = tt;
    pu.uWCloud.value = w.cloud; pu.uWFrag.value = w.frag; pu.uWDisk.value = w.disk;
    pu.uWJet.value = w.jet; pu.uWWind.value = w.wind; pu.uWShell.value = w.shell;
    pu.uWCollapse.value = w.collapse; pu.uWShock.value = w.shock; pu.uWEjecta.value = w.ejecta;
    pu.uWFallback.value = w.fallback; pu.uWBh.value = w.bh;
    pu.uWindProgress.value = easeOutCubic(seg(tt, 23.0, 30.0));
    pu.uCollapseProgress.value = easeInCubic(seg(tt, 49.0, 54.0));
    pu.uShockProgress.value = easeOutCubic(seg(tt, 53.6, 65.5));
    pu.uFallbackProgress.value = smoother(seg(tt, 64.8, 69.2));
    pu.uIntensity.value =
      1.15 * w.cloud + 1.18 * w.frag + 1.25 * w.disk +
      1.20 * w.jet + 1.05 * w.wind + 0.65 * w.shell +
      1.15 * w.collapse + 1.32 * w.shock + 1.18 * w.ejecta +
      1.05 * w.fallback + 1.12 * w.bh;

    // ---------- Hero Star ----------
    const starBorn = smooth(seg(tt, 11.2, 16.5));
    const giantMix = smooth(seg(tt, 35.5, 41.2));
    const onionShow = smooth(seg(tt, 41.8, 43.1)) * (1.0 - smooth(seg(tt, 53.2, 54.4)));
    const starFadeForOnion = 1.0 - smooth(seg(tt, 41.4, 42.6));
    const starScale =
      lerp(0.01, 0.56, smooth(seg(tt, 11.0, 18.0))) +
      lerp(0.0, 0.44, smooth(seg(tt, 23.0, 30.5))) +
      lerp(0.0, 0.90, giantMix);

    // Never pop the giant star back visible during cutaway exit / shock breakout!
    starGroup.visible = starBorn > 0.01 && tt < 42.65;
    starGroup.scale.setScalar(Math.max(0.001, starScale * lerp(0.84, 1.0, starFadeForOnion)));
    starGroup.rotation.y = tt * 0.16;
    starMat.uniforms.uTime.value = tt;
    starMat.uniforms.uGiantMix.value = giantMix;
    starMat.uniforms.uBrightness.value = lerp(0.95, 1.35, smooth(seg(tt, 23.0, 31.0))) * lerp(1.0, 0.95, giantMix) * starFadeForOnion;
    coronaMat.uniforms.uIntensity.value = lerp(0.55, 1.05, starBorn) * (1.0 - giantMix * 0.30) * starFadeForOnion;
    coronaMat.uniforms.uColor.value.copy(pal.starHot).lerp(pal.giantHot, giantMix);

    const fieldAlpha = (smooth(seg(tt, 16.8, 19.5)) * (1.0 - smooth(seg(tt, 35.5, 38.5)))) * 0.40;
    fieldGroup.visible = fieldAlpha > 0.02;
    fieldMat.opacity = fieldAlpha;
    fieldGroup.rotation.y = -tt * 0.32;

    // ---------- Bipolar Jets ----------
    const jetAlpha = smooth(seg(tt, 17.5, 20.0)) * (1.0 - smooth(seg(tt, 25.0, 27.6)));
    jetGroup.visible = jetAlpha > 0.01;
    if (jetGroup.visible) {
      jetMat.uniforms.uTime.value = tt;
      jetMat.uniforms.uOpacity.value = jetAlpha;
    }

    // ---------- Crisp Camera-Facing Onion-Shell Cutaway ----------
    onion.group.visible = onionShow > 0.02;
    const collapseU = easeInCubic(seg(tt, 49.0, 54.0));
    if (onion.group.visible) {
      onion.group.scale.setScalar(lerp(0.90, 1.08, onionShow));
      // Hold wedge squarely facing camera at (+1.2, +1.5, +6.6)
      onion.group.rotation.y = 0.25 + Math.sin(tt * 0.14) * 0.08;
      onion.layerMeshes.forEach(({ mesh, mat, isCore }, idx) => {
        const lagFactor = isCore ? 0.30 : lerp(0.96, 0.56, idx / (onion.layerMeshes.length - 1));
        mesh.scale.setScalar(lerp(1.0, lagFactor, collapseU));
        if (!isCore) mat.emissiveIntensity = (pal.isMono ? 0.12 : 0.20 + idx * 0.08) * onionShow;
      });
      onion.capMeshes.forEach(({ capA, capB, mat, isCore }, idx) => {
        const lagFactor = isCore ? 0.30 : lerp(0.96, 0.56, idx / (onion.layerMeshes.length - 1));
        capA.scale.setScalar(lerp(1.0, lagFactor, collapseU));
        capB.scale.setScalar(lerp(1.0, lagFactor, collapseU));
        if (!isCore) mat.emissiveIntensity = (pal.isMono ? 0.24 : 0.50 + idx * 0.10) * onionShow;
      });
    }

    // ---------- Filamentary Supernova Shock Breakout ----------
    const shockAlpha = smooth(seg(tt, 53.6, 55.0)) * (1.0 - smooth(seg(tt, 63.0, 66.4)));
    shockGroup.visible = shockAlpha > 0.01;
    if (shockGroup.visible) {
      const shR = lerp(0.55, 4.35, easeOutCubic(seg(tt, 53.6, 65.5)));
      shockOuterShell.scale.setScalar(shR);
      shockInnerShell.scale.setScalar(shR * 0.64);
      shockOuterShell.rotation.y = tt * 0.16;
      shockInnerShell.rotation.y = -tt * 0.22;
      shockMat.uniforms.uTime.value = tt;
      shockMat.uniforms.uOpacity.value = shockAlpha * 0.62;
      shockMat.uniforms.uTurbulence.value = lerp(0.34, 0.68, seg(tt, 54.0, 64.0));
      reboundCore.scale.setScalar(lerp(0.85, 1.85, seg(tt, 53.8, 56.2)));
      reboundCoreMat.uniforms.uOpacity.value = shockAlpha * (1.0 - smooth(seg(tt, 54.8, 59.8))) * 0.92;
    }

    // ---------- Relativistic Black Hole + Tilted Doppler Disk + Lensed Halo ----------
    const bhShow = smooth(seg(tt, 65.2, 68.0));
    bhGroup.visible = bhShow > 0.01;
    lensedHaloMesh.visible = bhShow > 0.01;
    if (bhGroup.visible) {
      const bhS = lerp(0.72, 1.04, easeOutCubic(bhShow));
      bhGroup.scale.setScalar(bhS);
      bhDiskMat.uniforms.uTime.value = tt;
      bhDiskMat.uniforms.uOpacity.value = bhShow;
      photonRingMat.uniforms.uIntensity.value = 2.2 * bhShow;
      lensedHaloMesh.scale.setScalar(bhS);
      lensedHaloMat.uniforms.uTime.value = tt;
      lensedHaloMat.uniforms.uOpacity.value = bhShow * 0.92;
      // Rotate particle system subtly to match black hole disk inclination during finale
      particleSys.rotation.x = lerp(0.0, bhGroup.rotation.x, bhShow);
      particleSys.rotation.z = lerp(0.0, bhGroup.rotation.z, bhShow);
    } else {
      particleSys.rotation.set(0, 0, 0);
    }

    // ---------- Camera (Guaranteed Safe Front-Hemisphere Keyframed Arc — Zero Clipping!) ----------
    if (_debugCam) {
      camera.position.copy(_debugCam.pos);
      camera.lookAt(_debugCam.target);
    } else {
      const camKeys = [
        [0.0,  [-4.2, 2.70, 12.4]],
        [6.0,  [-1.2, 2.35, 11.4]],
        [12.0, [ 3.4, 1.95, 10.4]],
        [18.0, [ 4.4, 1.65, 10.8]],
        [24.0, [ 1.8, 1.55, 11.4]],
        [30.0, [-2.8, 1.25,  9.2]],
        [36.0, [-3.4, 1.20,  9.6]],
        [41.8, [-1.4, 1.40,  9.8]],
        [43.4, [ 0.95, 1.50,  7.65]],
        [49.0, [ 1.15, 1.50,  7.65]],
        [52.6, [ 0.85, 1.50,  7.85]],
        [54.2, [ 1.20, 1.65, 11.60]],
        [59.0, [ 0.20, 1.80, 12.60]],
        [65.5, [-1.40, 1.95, 12.00]],
        [68.2, [ 0.45, 1.98, 10.65]],
        [72.0, [-0.55, 2.15, 10.90]],
      ];
      let cx = camKeys[0][1][0], cy = camKeys[0][1][1], cz = camKeys[0][1][2];
      for (let i = 1; i < camKeys.length; i++) {
        if (tt <= camKeys[i][0] || i === camKeys.length - 1) {
          const [t0, p0] = camKeys[i - 1];
          const [t1, p1] = camKeys[i];
          const k = smoother(seg(tt, t0, t1));
          cx = lerp(p0[0], p1[0], k);
          cy = lerp(p0[1], p1[1], k);
          cz = lerp(p0[2], p1[2], k);
          break;
        }
      }
      const lockBh = smooth(seg(tt, 65.5, 68.0));
      // Subtle living handheld drift so even slow cutaway holds never read static
      cx += Math.sin(tt * 0.42) * 0.08;
      cy += Math.cos(tt * 0.31) * 0.05;
      camera.position.set(cx, cy, cz);
      _camTarget.set(lerp(0, -0.15, lockBh), 0.0, 0.0);
      camera.lookAt(_camTarget);
    }

    // Billboard lensed halo squarely toward camera so Einstein arch wraps cleanly
    if (lensedHaloMesh.visible) {
      lensedHaloMesh.quaternion.copy(camera.quaternion);
    }

    // ---------- Fine Instanced 3D Shards (Sightline-Cleared!) ----------
    const ejPhase = easeOutCubic(seg(tt, 54.0, 65.5));
    const fbPhase = smoother(seg(tt, 64.5, 70.0));
    const isSupernova = seg(tt, 53.6, 56.5);
    shardMat.emissiveIntensity = pal.isMono
      ? lerp(0.02, 0.14, isSupernova * (1.0 - fbPhase * 0.7))
      : lerp(0.06, 0.65, isSupernova * (1.0 - fbPhase * 0.7));
    _camForward.copy(_camTarget).sub(camera.position).normalize();

    for (let i = 0; i < debrisCount; i++) {
      const d = debrisData[i];
      if (tt < 54.0) {
        const a = d.baseAngle + tt * d.speed * 0.4;
        const rad = d.orbitR * lerp(1.32, 1.0, smooth(seg(tt, 0.0, 14.0))) * lerp(1.0, 1.25, giantMix);
        const flat = lerp(0.92, 0.16, smooth(seg(tt, 8.0, 18.0)));
        _tmpV.set(Math.cos(a) * rad, d.yOff * flat * 2.0, Math.sin(a) * rad);
        const sc = d.scale * lerp(0.32, 0.68, smooth(seg(tt, 12.0, 26.0))) * (1.0 - onionShow * 0.72);
        _dummy.scale.setScalar(sc);
      } else {
        const distEj = 0.7 + ejPhase * d.ejSpeed;
        _tmpV.copy(d.dir).multiplyScalar(distEj);
        const a = d.baseAngle + tt * d.speed;
        const bhRad = lerp(2.2, 5.8, (i % 40) / 40);
        _tmpV.x = lerp(_tmpV.x, Math.cos(a) * bhRad, fbPhase * (d.isHot ? 0.90 : 0.45));
        _tmpV.y = lerp(_tmpV.y, d.yOff * 0.52, fbPhase * (d.isHot ? 0.90 : 0.45));
        _tmpV.z = lerp(_tmpV.z, Math.sin(a) * bhRad, fbPhase * (d.isHot ? 0.90 : 0.45));
        _dummy.scale.setScalar(d.scale * lerp(1.1, 0.55, fbPhase));
      }
      // Hide any shard intruding too close to camera lens or crossing in front of the black hole shadow / onion core!
      const camDist = _tmpV.distanceTo(camera.position);
      const inShadow = bhShow > 0.4 && _tmpV.z > 0.1 && Math.hypot(_tmpV.x, _tmpV.y) < 1.35;
      if (camDist < 2.8 || inShadow || (onionShow > 0.3 && _tmpV.length() < 2.25)) {
        _dummy.scale.setScalar(0.0001);
      }
      _dummy.position.copy(_tmpV);
      _dummy.rotation.set(tt * d.spin.x, tt * d.spin.y, tt * d.spin.z);
      _dummy.updateMatrix();
      debrisMesh.setMatrixAt(i, _dummy.matrix);
    }
    debrisMesh.instanceMatrix.needsUpdate = true;

    // ---------- Layer 1 Peripheral Silhouettes (Never Block Hero or Title!) ----------
    for (let i = 0; i < fgCount; i++) {
      const f = fgData[i];
      const a = f.angle + tt * f.speed;
      _tmpV.set(Math.cos(a) * f.dist, f.height + Math.sin(tt * 0.18 + i) * 0.22, Math.sin(a) * f.dist);
      const camDist = _tmpV.distanceTo(camera.position);
      const s = camDist < 3.5 ? 0.0001 : f.scale;
      _dummy.position.copy(_tmpV);
      _dummy.rotation.set(tt * f.spin.x, tt * f.spin.y, tt * f.spin.z);
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      fgMesh.setMatrixAt(i, _dummy.matrix);
    }
    fgMesh.instanceMatrix.needsUpdate = true;

    nebulaMat.uniforms.uTime.value = tt;
    const nebulaBoost = 1.0 - smooth(seg(tt, 30.0, 48.0)) * 0.42 + smooth(seg(tt, 54.0, 62.0)) * 0.35;
    nebulaMat.uniforms.uStrength.value = (pal.isMono ? 0.45 : 0.72) * nebulaBoost;
    bgGroup.rotation.y = tt * 0.01;

    heroLight.intensity = lerp(6.0, 22.0, starBorn) * lerp(1.0, 1.35, isSupernova * (1.0 - shockAlpha * 0.25)) * lerp(1.0, 0.75, bhShow);
    if (pal.isMono) {
      heroLight.color.copy(pal.ink); // Keep B&W 3D shading strictly neutral — never wash rocks in accent hue!
    } else {
      heroLight.color.copy(pal.starHot).lerp(pal.giantHot, giantMix).lerp(pal.shockInner, isSupernova * (1.0 - bhShow)).lerp(pal.bhDiskHot, bhShow);
    }

    const focusDist = camera.position.distanceTo(_camTarget);
    post.setFocus(focusDist, onionShow > 0.5 ? 1.8 : 5.2, 12.0);
    post.setGrade({
      bloomAmt: pal.bloomAmt * lerp(1.0, 0.92, shockAlpha),
      bloomThreshold: pal.bloomThreshold + shockAlpha * 0.10,
    });

    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    post.render();

    _lastAnchors = [];
    if (onion.group.visible && tt >= 43.2 && tt <= 53.0) {
      for (const a of onion.anchorLocals) {
        const wp = a.local.clone().applyMatrix4(onion.group.matrixWorld);
        const p = wp.project(camera);
        _lastAnchors.push({
          id: a.id, label: a.label, name: a.name, color: a.color,
          x: (p.x * 0.5 + 0.5) * width,
          y: (-p.y * 0.5 + 0.5) * height,
          visible: p.z >= -1 && p.z <= 1,
        });
      }
    }
    return getStageAt(tt);
  }

  return {
    PROCESS_CHAIN: stages,
    TOTAL_DURATION,
    seek,
    getStageAt,
    getProjectedAnchors: () => _lastAnchors,
    setColorMode: applyPalette,
    setDebugCamera: (pos, target) => {
      _debugCam = pos ? { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...(target || [0, 0, 0])) } : null;
    },
    resize: (w, h) => { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
    renderer, scene, camera, post,
    dispose: () => {
      post.dispose(); starTex.dispose(); roughTex.dispose(); particleGeo.dispose(); particleMat.dispose();
      starMat.dispose(); coronaMat.dispose(); jetMat.dispose(); fieldMat.dispose(); shockMat.dispose();
      reboundCoreMat.dispose(); bhDiskMat.dispose(); photonRingMat.dispose(); lensedHaloMat.dispose();
      nebulaMat.dispose(); shardGeo.dispose(); shardMat.dispose(); fgGeo.dispose(); fgMat.dispose(); renderer.dispose();
    },
  };
}
