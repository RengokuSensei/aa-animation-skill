"""Blender 5.x procedural animation curves & channelbag baking.

Synthesized from keep-warm (src/anim.py) and Molecular_Animation (docs/blender-5.md).
Uses Fritsch-Carlson monotone cubic splines (zero overshoot), second-order
spring follow-through, organic moving holds, and Blender 5.x channelbag baking.
"""
import math
import bpy
import numpy as np


class Clip:
    """Frame-indexed channel generator for deterministic animation curves."""

    def __init__(self, num_frames: int, fps: int = 24, pad: int = 0):
        self.N = num_frames
        self.fps = fps
        self.f = np.arange(1 - pad, num_frames + pad + 1, dtype=float)
        self.n = len(self.f)
        self.t = (self.f - 1.0) / float(fps)

    def monotone_cubic(self, *keys):
        """Monotone cubic spline through (frame, value) pairs: eased, never overshoots."""
        keys = sorted(keys, key=lambda k: k[0])
        x = np.array([k[0] for k in keys], dtype=float)
        y = np.array([k[1] for k in keys], dtype=float)
        f = np.clip(self.f, x[0], x[-1])
        if len(x) == 1:
            return np.full(self.n, y[0], dtype=float)
        h = np.diff(x)
        d = np.diff(y) / np.maximum(h, 1e-9)
        m = np.zeros(len(x), dtype=float)
        for i in range(1, len(x) - 1):
            if d[i - 1] * d[i] > 0:
                w1 = 2.0 * h[i] + h[i - 1]
                w2 = h[i] + 2.0 * h[i - 1]
                m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
        idx = np.clip(np.searchsorted(x, f, side='right') - 1, 0, len(x) - 2)
        s = (f - x[idx]) / np.maximum(h[idx], 1e-9)
        h00 = 2 * s ** 3 - 3 * s ** 2 + 1
        h10 = s ** 3 - 2 * s ** 2 + s
        h01 = -2 * s ** 3 + 3 * s ** 2
        h11 = s ** 3 - s ** 2
        return h00 * y[idx] + h10 * h[idx] * m[idx] + h01 * y[idx + 1] + h11 * h[idx] * m[idx + 1]

    def vec_spline(self, *keys):
        """Apply monotone_cubic component-wise to vector keys (frame, [x, y, z])."""
        dims = len(keys[0][1])
        return np.stack([self.monotone_cubic(*[(k[0], k[1][j]) for k in keys]) for j in range(dims)], axis=-1)

    def drift(self, amp: float, hz: float = 0.2, seed: int = 0):
        """Organic moving-hold drift using incommensurate sines (never frozen dead)."""
        rng = np.random.default_rng(seed)
        out = np.zeros(self.n, dtype=float)
        for mult, weight in ((1.0, 1.0), (1.73, 0.5), (2.91, 0.22)):
            out += weight * np.sin(2.0 * math.pi * hz * mult * self.t + rng.random() * 2.0 * math.pi)
        return amp * out / 1.4

    def spring(self, signal, hz: float = 3.0, zeta: float = 0.35, substeps: int = 16):
        """Second-order damped spring follow-through of `signal`."""
        x = np.asarray(signal, dtype=float)
        w = 2.0 * math.pi * hz
        dt = 1.0 / (self.fps * substeps)
        out = np.zeros_like(x)
        pos = x[0].copy() if x.ndim > 1 else float(x[0])
        vel = pos * 0.0
        for i in range(self.n):
            a = x[max(i - 1, 0)]
            b = x[i]
            for s in range(substeps):
                tgt = a + (b - a) * (s + 1) / substeps
                acc = w * w * (tgt - pos) - 2.0 * zeta * w * vel
                vel = vel + acc * dt
                pos = pos + vel * dt
            out[i] = pos
        return out


def ensure_channelbag(id_block):
    """Return the Blender 5.x channelbag for `id_block` (Object, Camera, Material, etc.)."""
    ad = id_block.animation_data_create()
    if ad.action is None:
        act = bpy.data.actions.new(id_block.name + '_Action')
        slot = act.slots.new(id_type=id_block.id_type, name=id_block.name)
        ad.action = act
        ad.action_slot = slot
        layer = act.layers.new('Main')
        layer.strips.new(type='KEYFRAME')
    act = ad.action
    strip = act.layers[0].strips[0]
    if ad.action_slot is None:
        ad.action_slot = act.slots.new(id_type=id_block.id_type, name=id_block.name)
    return strip.channelbag(ad.action_slot, ensure=True)


def bake_channel(id_block, data_path: str, frames, values, index: int = -1):
    """Fast batch-bake array `values` onto `data_path` via Blender 5.x channelbag."""
    cb = ensure_channelbag(id_block)
    arr = np.asarray(values, dtype=float)
    if arr.ndim == 1:
        arr = arr[:, None]
        indices = [max(index, 0)]
    else:
        indices = list(range(arr.shape[1]))
    n = len(frames)
    frames_arr = np.asarray(frames, dtype=np.float32)
    for col_j, arr_idx in enumerate(indices):
        for old in [fc for fc in cb.fcurves if fc.data_path == data_path and fc.array_index == arr_idx]:
            cb.fcurves.remove(old)
        fc = cb.fcurves.new(data_path, index=arr_idx)
        fc.keyframe_points.add(n)
        co = np.empty(n * 2, dtype=np.float32)
        co[0::2] = frames_arr
        co[1::2] = arr[:, col_j].astype(np.float32)
        fc.keyframe_points.foreach_set('co', co)
        # 1 = LINEAR between per-frame samples (already spline-evaluated!)
        fc.keyframe_points.foreach_set('interpolation', np.ones(n, dtype=np.int32))
        fc.update()
