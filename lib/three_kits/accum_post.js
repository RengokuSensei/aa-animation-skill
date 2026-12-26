/**
 * Offline Linear-Float Accumulation Post-Processor for Three.js (zero CDN).
 * Adapted from `krisuuu2/code-animation-skill` (`kit/lib/accum.js`, MIT License).
 * Copyright (c) 2026 krisuuu2
 *
 * Upgraded for `aa-animation-skill` v6.3:
 * - Configurable `width` / `height` (defaults 1920x1080; pass 1080x1920 for vertical Shorts)
 * - Bundled offline `../vendor/three.module.min.js` (zero external network fetches)
 * - Every final frame averages N linear 32-bit float passes with Halton sub-pixel AA,
 *   thin-lens DoF (`aperture` + `focus`), true shutter motion blur (`shutter`), and
 *   optional light jitter (`jitter(i, N, h)`). Includes `mode: 0` (flat print, no ACES)
 *   for woodblock/engraving looks and `mode: 1` (ACES Filmic) for photoreal worlds.
 *
 * Usage alongside `3d/three_post.js` (fast real-time CoC DoF) when rendering hero shots
 * that need genuine multi-sample motion blur, soft jittered shadows, or flat-print plates.
 */
import * as THREE from '../vendor/three.module.min.js';

export const halton = (i, b) => {
  let f = 1;
  let r = 0;
  let n = i + 1;
  while (n > 0) {
    f /= b;
    r += f * (n % b);
    n = Math.floor(n / b);
  }
  return r;
};

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export function makeAccum(canvas, opt = {}) {
  const W = opt.width ?? 1920;
  const H = opt.height ?? 1080;
  canvas.width = W;
  canvas.height = H;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const rt = (w, h, type, extra = {}) =>
    new THREE.WebGLRenderTarget(w, h, {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      ...extra,
    });

  // Note: keep samples: 0 on headless Chromium ANGLE EGL + DepthTexture
  const pass = rt(W, H, THREE.HalfFloatType, { depthBuffer: true, samples: opt.samples ?? 0 });
  const acc = rt(W, H, THREE.FloatType);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeom = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(quadGeom);
  quad.frustumCulled = false;
  const qs = new THREE.Scene();
  qs.add(quad);

  const blit = (mat, target) => {
    quad.material = mat;
    const prev = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(target);
    renderer.render(qs, quadCam);
    renderer.autoClear = prev;
  };

  const mk = (fs, uniforms, extra = {}) =>
    new THREE.ShaderMaterial({
      vertexShader: VS,
      fragmentShader: 'precision highp float; varying vec2 vUv;\n' + fs,
      uniforms,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      ...extra,
    });

  const addMat = mk(
    'uniform sampler2D t; uniform float k; void main(){ vec3 c = texture2D(t, vUv).rgb; if (!(c.r < 1e5 && c.g < 1e5 && c.b < 1e5)) c = vec3(0.); gl_FragColor = vec4(min(c, vec3(60.)) * k, 1.); }',
    { t: { value: null }, k: { value: 1 } },
    {
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendEquation: THREE.AddEquation,
      transparent: true,
    }
  );

  const LV = 6;
  const down = [];
  const up = [];
  for (let i = 0; i < LV; i++) {
    const w = Math.max(1, W >> (i + 1));
    const h = Math.max(1, H >> (i + 1));
    down.push(rt(w, h, THREE.HalfFloatType));
    up.push(rt(w, h, THREE.HalfFloatType));
  }

  const downMat = mk(
    'uniform sampler2D t; uniform vec2 px; uniform float thr; void main(){ vec3 s = vec3(0.); for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec3 c = texture2D(t, vUv + vec2(x,y)*px).rgb; float w = (x==0?2.:1.)*(y==0?2.:1.); if (thr > 0.) { float l = max(c.r, max(c.g, c.b)); c *= max(l - thr, 0.) / max(l, 1e-4); } s += c*w; } gl_FragColor = vec4(s/16., 1.); }',
    { t: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: 0 } }
  );
  const upMat = mk(
    'uniform sampler2D a, b; uniform vec2 px; uniform float r; void main(){ vec3 s = vec3(0.); for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ float w = (x==0?2.:1.)*(y==0?2.:1.); s += texture2D(b, vUv + vec2(x,y)*px).rgb*w; } gl_FragColor = vec4(texture2D(a, vUv).rgb + s/16.*r, 1.); }',
    { a: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, r: { value: 1 } }
  );

  const G = {
    t: { value: null },
    b: { value: null },
    exposure: { value: 1 },
    bloom: { value: 0.06 },
    mode: { value: 1 },
    sat: { value: 1 },
    contrast: { value: 1 },
    tint: { value: new THREE.Vector3(1, 1, 1) },
    vig: { value: 0.25 },
    grain: { value: 0.015 },
    seed: { value: 0 },
    ca: { value: 0 },
  };

  const gradeMat = mk(
    `uniform sampler2D t, b; uniform float exposure, bloom, mode, sat, contrast, vig, grain, seed, ca; uniform vec3 tint;
    vec3 aces(vec3 v){ const mat3 A = mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777), B = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v = A*v; v = (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return clamp(B*v,0.,1.); }
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){ vec2 d = vUv-.5; vec3 c = vec3(texture2D(t, vUv + d*ca).r, texture2D(t, vUv).g, texture2D(t, vUv - d*ca).b);
      c += texture2D(b, vUv).rgb*bloom; c *= exposure*tint; c *= 1. - vig*smoothstep(.25, .85, length(d*vec2(.8,1.)))*1.6;
      if (mode > .5) c = aces(c); c = clamp(c, 0., 1.); c = mix(c*12.92, 1.055*pow(max(c, 1e-6), vec3(1./2.4))-.055, step(.0031308, c));
      c = (c-.5)*contrast+.5; c = mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, sat);
      c += (h(gl_FragCoord.xy+seed*17.)+h(gl_FragCoord.xy*1.3+seed*31.)-1.)*max(grain, .004); gl_FragColor = vec4(clamp(c,0.,1.), 1.); }`,
    G
  );

  const savedPos = new THREE.Vector3();
  const rx = new THREE.Vector3();
  const uy = new THREE.Vector3();

  async function frame(t, o) {
    const N = o.N ?? 16;
    const cam = o.camera;
    renderer.setRenderTarget(acc);
    renderer.setClearColor(0, 1);
    renderer.clear();

    for (let i = 0; i < N; i++) {
      const h = [halton(i, 2), halton(i, 3), halton(i, 5), halton(i, 7)];
      const st = o.shutter ? (((i * 0.618034) % 1) - 0.5) * o.shutter : 0;
      if (o.update && (o.shutter || i === 0)) o.update(t + st);
      if (o.jitter) o.jitter(i, N, h);

      if (cam) {
        cam.aspect = W / H;
        cam.setViewOffset(W, H, h[0] - 0.5, h[1] - 0.5, W, H);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
        if (o.aperture) {
          const f = typeof o.focus === 'function' ? o.focus() : o.focus;
          const a = 6.2831853 * h[2];
          const r = Math.sqrt(h[3]) * o.aperture;
          const dx = Math.cos(a) * r;
          const dy = Math.sin(a) * r;
          const e = cam.projectionMatrix.elements;
          savedPos.copy(cam.position);
          rx.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
          uy.setFromMatrixColumn(cam.matrixWorld, 1).normalize();
          cam.position.addScaledVector(rx, dx).addScaledVector(uy, dy);
          e[8] -= (e[0] * dx) / f;
          e[9] -= (e[5] * dy) / f;
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
          cam.updateMatrixWorld(true);
        }
      }

      if (o.draw) {
        o.draw(pass, i, N, h, t + st);
      } else {
        renderer.setRenderTarget(pass);
        renderer.render(o.scene, cam);
      }

      if (cam && o.aperture) cam.position.copy(savedPos);
      addMat.uniforms.t.value = pass.texture;
      addMat.uniforms.k.value = 1 / N;
      blit(addMat, acc);

      if (i % 8 === 7) {
        renderer.getContext().flush();
        await new Promise((r) => setTimeout(r));
      }
    }

    if (cam) {
      cam.clearViewOffset();
      cam.updateMatrixWorld(true);
    }
    finish(o.grade || {}, t);
  }

  function finish(g, t) {
    let src = acc.texture;
    let sw = W;
    let sh = H;
    for (let i = 0; i < LV; i++) {
      downMat.uniforms.t.value = src;
      downMat.uniforms.px.value.set(1 / sw, 1 / sh);
      downMat.uniforms.thr.value = i ? 0 : (g.threshold ?? 0.9);
      blit(downMat, down[i]);
      src = down[i].texture;
      sw = down[i].width;
      sh = down[i].height;
    }
    let b = down[LV - 1];
    for (let i = LV - 2; i >= 0; i--) {
      upMat.uniforms.a.value = down[i].texture;
      upMat.uniforms.b.value = b.texture;
      upMat.uniforms.px.value.set(1 / b.width, 1 / b.height);
      blit(upMat, up[i]);
      b = up[i];
    }
    G.t.value = acc.texture;
    G.b.value = b.texture;
    for (const k of ['exposure', 'bloom', 'mode', 'sat', 'contrast', 'vig', 'grain', 'ca']) {
      if (g[k] !== undefined) G[k].value = g[k];
    }
    if (g.tint) G.tint.value.fromArray(g.tint);
    G.seed.value = Math.round(t * 30) % 997;
    blit(gradeMat, null);
  }

  function dispose() {
    pass.dispose();
    acc.dispose();
    down.forEach((t) => t.dispose());
    up.forEach((t) => t.dispose());
    [addMat, downMat, upMat, gradeMat].forEach((m) => m.dispose());
    quadGeom.dispose();
  }

  return { renderer, frame, finish, acc, pass, blit, mk, dispose, W, H };
}
