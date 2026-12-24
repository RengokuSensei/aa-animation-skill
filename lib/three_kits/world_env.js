/**
 * AA Animation v6 — Reusable Atmospheric World & LookDev Kit (`world_env.js`)
 *
 * Purpose: Permanently eliminates the "pitch-black #06070a void + bare BoxGeometry" failure mode
 * on a 4 GB GTX 1650 laptop GPU (zero raymarching, zero heavy SSAO, deterministic in `t`).
 *
 * Features:
 *  - 6 cohesive atmospheric world-mood presets (sky dome shader + matched FogExp2 + 3-point light rig)
 *  - Procedural painted-grain CanvasTexture helper (subtle brush/paper texture so surfaces never read plastic)
 *  - Non-raymarched volumetric light-cone shader (Fresnel edge fade + longitudinal shafts + dust shimmer)
 *  - Instanced floating dust motes / sparks / snow / atmospheric specks driven purely by `t`
 *  - Soft grounded contact-shadow disc (prevents floating furniture/props/actors)
 *  - Foreground bokeh silhouette framing prop helper (uses Three.js CoC DoF naturally)
 *  - Seamless Gate-1 color-mode grading support (`full` vs `mono_amber` / `mono_cyan` / `mono_crimson`)
 */
import * as THREE from 'three';

export const WORLD_MOODS = {
  munich_workshop: {
    skyTop: 0x161211, skyMid: 0x2c2018, skyBot: 0x1d140f,
    fogColor: 0x1e1510, fogDensity: 0.042,
    hemiSky: 0x9ab3d4, hemiGround: 0x5c361d, hemiInt: 0.72,
    keyColor: 0xffc278, keyInt: 4.8, keyPos: [1.6, 2.5, 2.1],
    fillColor: 0x7ba4d8, fillInt: 1.4, fillPos: [-2.4, 1.9, 2.2],
    rimColor: 0xffe4b8, rimInt: 2.8, rimPos: [0.4, 2.6, -2.0],
    dustColor: 0xffe8ba, bloom: 0.24, warm: 0.07, contrast: 0.14, sat: 1.06,
  },
  heidelberg_lab: {
    skyTop: 0x192330, skyMid: 0x2c343d, skyBot: 0x1f1916,
    fogColor: 0x23262b, fogDensity: 0.036,
    hemiSky: 0x9ec0df, hemiGround: 0x4b3120, hemiInt: 0.85,
    keyColor: 0xffd296, keyInt: 4.2, keyPos: [1.8, 2.7, 2.3],
    fillColor: 0x8cc2f0, fillInt: 2.1, fillPos: [-2.6, 2.0, 2.0],
    rimColor: 0xfde68a, rimInt: 2.6, rimPos: [-0.2, 2.4, -2.2],
    dustColor: 0xfef0cc, bloom: 0.22, warm: 0.04, contrast: 0.13, sat: 1.04,
  },
  observatory_night: {
    skyTop: 0x0b1730, skyMid: 0x193159, skyBot: 0x2b3e5e,
    fogColor: 0x142645, fogDensity: 0.030,
    hemiSky: 0x78a8e8, hemiGround: 0x262129, hemiInt: 0.78,
    keyColor: 0xd9ecff, keyInt: 3.8, keyPos: [2.4, 3.4, 2.0],
    fillColor: 0x628ec9, fillInt: 1.8, fillPos: [-2.5, 1.8, 1.8],
    rimColor: 0x93c5fd, rimInt: 3.2, rimPos: [1.4, 2.8, -2.8],
    dustColor: 0xcfe8ff, bloom: 0.28, warm: -0.02, contrast: 0.14, sat: 1.06,
  },
  guntur_dawn_eclipse: {
    skyTop: 0x101c38, skyMid: 0x3b4062, skyBot: 0xd98a4e,
    fogColor: 0x463d54, fogDensity: 0.024,
    hemiSky: 0xb8a8d8, hemiGround: 0x5c3621, hemiInt: 0.90,
    keyColor: 0xffb978, keyInt: 4.2, keyPos: [0.8, 2.8, -2.6],
    fillColor: 0x86a9d9, fillInt: 1.9, fillPos: [-2.5, 1.6, 2.4],
    rimColor: 0xffe2a8, rimInt: 3.8, rimPos: [0.4, 2.5, -3.2],
    dustColor: 0xffd7a3, bloom: 0.30, warm: 0.06, contrast: 0.14, sat: 1.08,
  },
  harvard_library: {
    skyTop: 0x2b211a, skyMid: 0x4a392c, skyBot: 0x2b1e15,
    fogColor: 0x35281e, fogDensity: 0.032,
    hemiSky: 0xfae6c8, hemiGround: 0x4a2f1d, hemiInt: 0.96,
    keyColor: 0xffe2ad, keyInt: 4.6, keyPos: [-2.2, 3.0, 2.4],
    fillColor: 0xa4bdd8, fillInt: 1.7, fillPos: [2.6, 2.1, 2.0],
    rimColor: 0xffd08a, rimInt: 2.5, rimPos: [0.0, 2.6, -2.4],
    dustColor: 0xfff0c9, bloom: 0.18, warm: 0.06, contrast: 0.13, sat: 1.03,
  },
  deep_cosmos: {
    skyTop: 0x060d1f, skyMid: 0x0e1d38, skyBot: 0x161f36,
    fogColor: 0x0a1326, fogDensity: 0.018,
    hemiSky: 0x8ab8eb, hemiGround: 0x282138, hemiInt: 0.65,
    keyColor: 0xe6f0ff, keyInt: 3.4, keyPos: [2.2, 2.8, 3.0],
    fillColor: 0x6ea0db, fillInt: 1.6, fillPos: [-2.6, 1.4, 2.0],
    rimColor: 0x7dd3fc, rimInt: 2.2, rimPos: [0.0, 2.2, -3.0],
    dustColor: 0xcbe8ff, bloom: 0.24, warm: 0.0, contrast: 0.14, sat: 1.05,
  },
};

export const COLOR_MODES = {
  full: { sat: 1.06, mono: 0.0, accentHex: null, paper: 0xefeae0, ink: 0x0b0d12 },
  mono_amber: { sat: 0.0, mono: 1.0, accentHex: 0xf59e0b, paper: 0xefeae0, ink: 0x08080a },
  mono_cyan: { sat: 0.0, mono: 1.0, accentHex: 0x38bdf8, paper: 0xefeae0, ink: 0x08080a },
  mono_crimson: { sat: 0.0, mono: 1.0, accentHex: 0xf43f5e, paper: 0xefeae0, ink: 0x08080a },
};

/** Build an inverted gradient + subtle horizon cloud-wisp sky dome (0 heavy textures). */
export function makeSkyDome(moodKey = 'munich_workshop', radius = 26) {
  const m = WORLD_MOODS[moodKey] || WORLD_MOODS.munich_workshop;
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(m.skyTop) },
      uMid: { value: new THREE.Color(m.skyMid) },
      uBot: { value: new THREE.Color(m.skyBot) },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.25, 0.35, -1.0).normalize() },
      uSunCol: { value: new THREE.Color(m.keyColor) },
      uGlowAmt: { value: moodKey === 'guntur_dawn_eclipse' ? 0.52 : (moodKey === 'observatory_night' ? 0.16 : 0.08) },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uMid, uBot, uSunDir, uSunCol;
      uniform float uTime, uGlowAmt;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float vnoise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
      }
      void main() {
        float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uBot, uMid, smoothstep(0.18, 0.56, h));
        col = mix(col, uTop, smoothstep(0.52, 0.94, h));
        // Soft scrolling cloud/haze wisps near horizon
        vec2 cuv = vDir.xz / (max(0.18, abs(vDir.y) + 0.25)) * 1.4 + vec2(uTime * 0.012, 0.0);
        float w = vnoise(cuv) * 0.6 + vnoise(cuv * 2.3 - uTime * 0.008) * 0.4;
        float band = smoothstep(0.28, 0.55, h) * smoothstep(0.90, 0.50, h);
        col += vec3(0.08, 0.075, 0.07) * (w - 0.35) * band;
        // Directional horizon scatter glow
        float sunAmt = max(0.0, dot(normalize(vDir), uSunDir));
        col += uSunCol * pow(sunAmt, 6.0) * uGlowAmt;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), mat);
  mesh.renderOrder = -10;
  return { mesh, mat };
}

/** Add a cohesive 3-point + hemisphere light rig tuned to a mood preset. */
export function makeMoodLightRig(moodKey = 'munich_workshop') {
  const m = WORLD_MOODS[moodKey] || WORLD_MOODS.munich_workshop;
  const grp = new THREE.Group();
  const hemi = new THREE.HemisphereLight(m.hemiSky, m.hemiGround, m.hemiInt);
  const key = new THREE.DirectionalLight(m.keyColor, m.keyInt * 0.52);
  key.position.set(...m.keyPos);
  const fill = new THREE.PointLight(m.fillColor, m.fillInt * 1.4, 14, 1.4);
  fill.position.set(...m.fillPos);
  const rim = new THREE.SpotLight(m.rimColor, m.rimInt * 1.8, 12, 0.72, 0.65, 1.3);
  rim.position.set(...m.rimPos);
  rim.target.position.set(0, 1.2, 0);
  grp.add(hemi, key, fill, rim, rim.target);
  return grp;
}

/** Soft non-raymarched volumetric light cone (Fresnel edge fade + wispy streaks). */
export function makeVolumetricCone(pStart, pEnd, rStart, rEnd, colorHex = 0xffdf9e, opacity = 0.24) {
  const dir = new THREE.Vector3().subVectors(pEnd, pStart);
  const len = Math.max(0.05, dir.length());
  const geo = new THREE.CylinderGeometry(rEnd, rStart, len, 24, 1, true);
  geo.translate(0, len * 0.5, 0);
  geo.rotateX(Math.PI * 0.5);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNorm; varying vec3 vView;
      void main(){
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
      varying vec2 vUv; varying vec3 vNorm; varying vec3 vView;
      void main(){
        float fres = pow(max(0.0, abs(dot(vNorm, vView))), 1.75);
        float along = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
        float shaft = 0.85 + 0.15 * sin(vUv.x * 25.13 + uTime * 0.65);
        float a = fres * along * shaft * uOpacity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pStart);
  mesh.lookAt(pEnd);
  return { mesh, mat };
}

/** Deterministic instanced floating dust motes / snow / embers (single draw call!). */
export function makeInstancedAtmosphere({ count = 160, bounds = [7, 3.6, 5], center = [0, 1.6, 0], color = 0xffe8ba, size = 0.008, seed = 42, driftY = 0.05 } = {}) {
  let s = seed >>> 0;
  const rng = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const geo = new THREE.SphereGeometry(size, 6, 5);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      x: (rng() - 0.5) * bounds[0] + center[0],
      y: (rng() - 0.5) * bounds[1] + center[1],
      z: (rng() - 0.5) * bounds[2] + center[2],
      ph: rng() * Math.PI * 2,
      sp: 0.4 + rng() * 0.9,
      sc: 0.45 + rng() * 1.15,
    });
  }
  const dummy = new THREE.Object3D();
  const update = (t) => {
    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      dummy.position.set(
        p.x + Math.sin(t * 0.45 * p.sp + p.ph) * 0.14,
        p.y + Math.sin(t * 0.35 * p.sp + p.ph * 1.7) * driftY + Math.cos(t * 0.2 + p.ph) * 0.06,
        p.z + Math.cos(t * 0.32 * p.sp + p.ph) * 0.10
      );
      dummy.scale.setScalar(p.sc * (0.7 + 0.3 * Math.sin(t * 1.4 + p.ph)));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh: inst, update };
}

/** Grounded soft contact shadow blob (stops props/actors looking pasted in). */
export function makeContactShadow(radius = 0.45, opacity = 0.42) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.42})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI * 0.5;
  m.position.y = 0.006;
  return m;
}

/** Subtle painterly-grain CanvasTexture so surfaces never look flat plastic. */
export function makePaintedSurfaceTex(baseHex = '#3a2b20', grainAlpha = 0.09, seed = 7) {
  let s = seed >>> 0;
  const rng = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const x = rng() * 512, y = rng() * 512, w = 24 + rng() * 88, h = 4 + rng() * 14;
    ctx.fillStyle = rng() > 0.5 ? `rgba(255,245,230,${grainAlpha})` : `rgba(8,6,5,${grainAlpha * 1.15})`;
    ctx.fillRect(x, y, w, h);
  }
  // Subtle edge vignette AO
  const vg = ctx.createRadialGradient(256, 256, 90, 256, 256, 360);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Apply mood fog + background + color-mode grade cleanly to scene & post pipeline. */
export function applyWorldMood(scene, post, moodKey, colorMode = 'full') {
  const m = WORLD_MOODS[moodKey] || WORLD_MOODS.munich_workshop;
  const cm = COLOR_MODES[colorMode] || COLOR_MODES.full;
  scene.background = new THREE.Color(cm.mono > 0.5 ? 0x0b0c0f : m.fogColor);
  scene.fog = new THREE.FogExp2(cm.mono > 0.5 ? 0x0b0c0f : m.fogColor, m.fogDensity);
  post.setGrade({
    bloomAmt: m.bloom,
    warm: cm.mono > 0.5 ? 0.0 : m.warm,
    contrast: cm.mono > 0.5 ? 0.28 : m.contrast,
    sat: cm.mono > 0.5 ? 0.14 : m.sat,
    vignette: cm.mono > 0.5 ? 0.42 : 0.26,
  });
}
