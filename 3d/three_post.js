/* Offline Three.js physical CoC Depth-of-Field + dual-pass Glow Bloom + Filmic Vignette/Grade pipeline.
 * Inspired by lemo-opuscar core/three/post.js, rewritten with zero external addon imports so it works
 * offline inside Playwright/file:// renders using lib/vendor/three.module.min.js.
 */
import * as THREE from '../lib/vendor/three.module.min.js';

const FULLSCREEN_VS = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COC_FS = /* glsl */ `
#include <packing>
varying vec2 vUv;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform float focusDist;
uniform float aperture;
uniform float maxCoc;
uniform float nearClip;
uniform float farClip;

void main() {
  float d = texture2D(tDepth, vUv).x;
  float z = -perspectiveDepthToViewZ(d, nearClip, farClip);
  z = clamp(z, nearClip, farClip);
  // Signed CoC in pixels: negative = foreground, positive = background
  float coc = clamp(aperture * (1.0 / max(0.05, focusDist) - 1.0 / z), -maxCoc, maxCoc);
  vec3 col = texture2D(tColor, vUv).rgb;
  gl_FragColor = vec4(col, coc);
}
`;

const GATHER_FS = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tIn;
uniform vec2 res;
uniform float maxCoc;

void main() {
  vec4 c0 = texture2D(tIn, vUv);
  float a0 = abs(c0.a);
  if (maxCoc < 0.5 || a0 < 0.25) {
    gl_FragColor = vec4(c0.rgb, 1.0);
    return;
  }
  vec3 acc = c0.rgb / (a0 * a0 + 1.0);
  float wsum = 1.0 / (a0 * a0 + 1.0);
  const int N = 48;
  for (int i = 0; i < N; i++) {
    float r = maxCoc * sqrt((float(i) + 0.5) / float(N));
    float th = float(i) * 2.3999632; // Golden angle
    vec2 off = vec2(cos(th), sin(th)) * (r / res);
    vec4 s = texture2D(tIn, clamp(vUv + off, vec2(0.001), vec2(0.999)));
    float sa = abs(s.a);
    // Stop background bokeh bleeding over sharp foreground edge
    if (s.a > c0.a) sa = min(sa, max(a0, 0.0));
    float w = smoothstep(r - 1.5, r + 0.5, sa) / (sa * sa + 1.0);
    acc += s.rgb * w;
    wsum += w;
  }
  gl_FragColor = vec4(acc / max(wsum, 1e-5), 1.0);
}
`;

const BRIGHT_FS = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform float threshold;
void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float knee = max(0.0, l - threshold);
  float scale = l > 1e-5 ? knee / l : 0.0;
  gl_FragColor = vec4(c * scale, 1.0);
}
`;

const BLUR_FS = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform vec2 dir;
void main() {
  vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
  sum += texture2D(tDiffuse, vUv + dir * 1.384615).rgb * 0.316216;
  sum += texture2D(tDiffuse, vUv - dir * 1.384615).rgb * 0.316216;
  sum += texture2D(tDiffuse, vUv + dir * 3.230769).rgb * 0.070270;
  sum += texture2D(tDiffuse, vUv - dir * 3.230769).rgb * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}
`;

const COMPOSITE_FS = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tBase;
uniform sampler2D tBloom;
uniform float bloomAmt;
uniform float vignette;
uniform float warm;
uniform float contrast;
uniform float sat;
uniform float fade;

vec3 acesFilm(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec3 c = texture2D(tBase, vUv).rgb + texture2D(tBloom, vUv).rgb * bloomAmt;
  vec2 d = (vUv - 0.5) * vec2(1.25, 1.0);
  float vig = 1.0 - vignette * smoothstep(0.28, 0.88, length(d));
  c *= vig * fade;
  c *= mix(vec3(1.0), vec3(1.06, 1.0, 0.90), warm);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, sat);
  c = c * (1.0 + contrast) / (1.0 + contrast * c / (c + 0.6));
  c = acesFilm(c);
  c = pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  gl_FragColor = vec4(c, 1.0);
}
`;

export function createPostPipeline(renderer, scene, camera, width, height, opts = {}) {
  const ssaa = opts.ssaa || 1;
  const w = Math.round(width * ssaa);
  const h = Math.round(height * ssaa);
  const bw = Math.max(64, Math.round(w / 2));
  const bh = Math.max(64, Math.round(h / 2));

  const depthTex = new THREE.DepthTexture(w, h);
  depthTex.type = THREE.FloatType;

  const rtScene = new THREE.WebGLRenderTarget(w, h, {
    samples: opts.samples ?? 4,
    type: THREE.HalfFloatType,
    depthTexture: depthTex,
  });
  const rtCoc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const rtDof = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const rtBloomA = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType });
  const rtBloomB = new THREE.WebGLRenderTarget(bw, bh, { type: THREE.HalfFloatType });

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  function makeQuadScene(fragmentShader, uniforms) {
    const mat = new THREE.ShaderMaterial({ vertexShader: FULLSCREEN_VS, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene();
    sc.add(new THREE.Mesh(quadGeo, mat));
    return { scene: sc, mat, u: mat.uniforms };
  }

  const passCoc = makeQuadScene(COC_FS, {
    tColor: { value: rtScene.texture },
    tDepth: { value: depthTex },
    focusDist: { value: opts.focusDist ?? 8.0 },
    aperture: { value: opts.aperture ?? 0.0 },
    maxCoc: { value: (opts.maxCoc ?? 14.0) * ssaa },
    nearClip: { value: camera.near },
    farClip: { value: camera.far },
  });
  const passGather = makeQuadScene(GATHER_FS, {
    tIn: { value: rtCoc.texture },
    res: { value: new THREE.Vector2(w, h) },
    maxCoc: { value: (opts.maxCoc ?? 14.0) * ssaa },
  });
  const passBright = makeQuadScene(BRIGHT_FS, {
    tDiffuse: { value: rtDof.texture },
    threshold: { value: opts.bloomThreshold ?? 0.78 },
  });
  const passBlur = makeQuadScene(BLUR_FS, {
    tDiffuse: { value: rtBloomA.texture },
    dir: { value: new THREE.Vector2(1.0 / bw, 0.0) },
  });
  const passComp = makeQuadScene(COMPOSITE_FS, {
    tBase: { value: rtDof.texture },
    tBloom: { value: rtBloomA.texture },
    bloomAmt: { value: opts.bloomAmt ?? 0.32 },
    vignette: { value: opts.vignette ?? 0.28 },
    warm: { value: opts.warm ?? 0.0 },
    contrast: { value: opts.contrast ?? 0.08 },
    sat: { value: opts.sat ?? 1.06 },
    fade: { value: opts.fade ?? 1.0 },
  });

  const api = {
    setFocus(focusDist, aperture = 8.0, maxCoc = 14.0) {
      passCoc.u.focusDist.value = focusDist;
      passCoc.u.aperture.value = aperture * ssaa;
      passCoc.u.maxCoc.value = maxCoc * ssaa;
      passGather.u.maxCoc.value = maxCoc * ssaa;
    },
    setGrade({ bloomAmt, bloomThreshold, vignette, warm, contrast, sat, fade } = {}) {
      if (bloomAmt !== undefined) passComp.u.bloomAmt.value = bloomAmt;
      if (bloomThreshold !== undefined) passBright.u.threshold.value = bloomThreshold;
      if (vignette !== undefined) passComp.u.vignette.value = vignette;
      if (warm !== undefined) passComp.u.warm.value = warm;
      if (contrast !== undefined) passComp.u.contrast.value = contrast;
      if (sat !== undefined) passComp.u.sat.value = sat;
      if (fade !== undefined) passComp.u.fade.value = fade;
    },
    render() {
      const prevAuto = renderer.autoClear;
      renderer.autoClear = true;
      renderer.setRenderTarget(rtScene);
      renderer.clear();
      renderer.render(scene, camera);

      passCoc.u.nearClip.value = camera.near;
      passCoc.u.farClip.value = camera.far;
      renderer.setRenderTarget(rtCoc);
      renderer.render(passCoc.scene, orthoCam);

      renderer.setRenderTarget(rtDof);
      renderer.render(passGather.scene, orthoCam);

      if (passComp.u.bloomAmt.value > 0.001) {
        renderer.setRenderTarget(rtBloomA);
        renderer.render(passBright.scene, orthoCam);

        passBlur.u.tDiffuse.value = rtBloomA.texture;
        passBlur.u.dir.value.set(1.6 / bw, 0.0);
        renderer.setRenderTarget(rtBloomB);
        renderer.render(passBlur.scene, orthoCam);

        passBlur.u.tDiffuse.value = rtBloomB.texture;
        passBlur.u.dir.value.set(0.0, 1.6 / bh);
        renderer.setRenderTarget(rtBloomA);
        renderer.render(passBlur.scene, orthoCam);
      }

      renderer.setRenderTarget(null);
      renderer.render(passComp.scene, orthoCam);
      renderer.autoClear = prevAuto;
    },
    dispose() {
      [rtScene, rtCoc, rtDof, rtBloomA, rtBloomB].forEach((t) => t.dispose());
      [passCoc, passGather, passBright, passBlur, passComp].forEach((p) => p.mat.dispose());
      quadGeo.dispose();
    },
  };
  return api;
}
