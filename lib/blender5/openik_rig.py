"""OpenIK-inspired rigging & pure-Python FABRIK solver helpers for Blender 5.2+.

Maps core constraint/solver semantics from WouterApts/openik-unity (MIT) onto:
  1. Native Blender 5.2+ armature pose-bone constraints (IK, Hinge, Ball-Socket, Slider, TrackTo).
  2. Standalone NumPy/Python Soft-IK & FABRIK solver (`solve_fabrik_3d`) for procedural
     cables, robotic arms, booms, telescopes, and character reach baked via Blender 5.x channelbags.

Compliant with `scripts/bpy_52_lint.py` (no legacy `fcurves`, no `.use_nodes`).
"""
from __future__ import annotations

import math
from typing import Iterable, List, Optional, Sequence, Tuple

Vec3 = Tuple[float, float, float]


def soften_reach(distance: float, max_reach: float, softness: float = 0.0) -> float:
    """OpenIK TwoBoneIKSolver.SoftenReach — smooth exponential extension easing."""
    if softness <= 0.0 or max_reach <= 0.0:
        return distance
    s = max(0.0, min(0.5, softness))
    soft_len = s * max_reach
    hard_reach = max_reach - soft_len
    if distance <= hard_reach:
        return distance
    return hard_reach + soft_len * (1.0 - math.exp(-(distance - hard_reach) / soft_len))


def _vsub(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def _vadd(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def _vscale(a: Vec3, s: float) -> Vec3:
    return (a[0] * s, a[1] * s, a[2] * s)


def _vdot(a: Vec3, b: Vec3) -> float:
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def _vcross(a: Vec3, b: Vec3) -> Vec3:
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def _vlen(a: Vec3) -> float:
    return math.sqrt(_vdot(a, a))


def _vnorm(a: Vec3, fallback: Vec3 = (0.0, 0.0, 1.0)) -> Vec3:
    l = _vlen(a)
    return (a[0] / l, a[1] / l, a[2] / l) if l > 1e-10 else fallback


def solve_fabrik_3d(
    positions: Sequence[Vec3],
    target: Vec3,
    *,
    root_pos: Optional[Vec3] = None,
    max_iter: int = 16,
    tol: float = 1e-3,
    softness: float = 0.0,
    pole: Optional[Vec3] = None,
) -> Tuple[List[Vec3], int, float]:
    """Pure-Python singularity-safe FABRIK solver (zero Blender dependency for unit tests).

    Returns `(solved_positions, iterations, distance_error_to_real_target)`.
    """
    pts: List[Vec3] = [tuple(float(v) for v in p) for p in positions]
    n = len(pts)
    if n < 2:
        return pts, 0, 0.0

    lens = [_vlen(_vsub(pts[i + 1], pts[i])) for i in range(n - 1)]
    chain_len = sum(lens)
    root = tuple(float(v) for v in root_pos) if root_pos is not None else pts[0]
    real_t = tuple(float(v) for v in target)

    r2t = _vsub(real_t, root)
    d_raw = _vlen(r2t)
    d_eff = min(chain_len, soften_reach(d_raw, chain_len, softness)) if softness > 0.0 else min(chain_len, d_raw)
    t = _vadd(root, _vscale(r2t, d_eff / d_raw)) if d_raw > 1e-8 else real_t

    # Singularity sideways nudge when nearly straight & folding inward (OpenIK FABRIKSolver.cs)
    sing = (0.0, 0.0, 0.0)
    if d_raw > 1e-8 and lens[-1] > 0.0:
        r2e = _vsub(pts[-1], root)
        l_r2e = _vlen(r2e)
        if l_r2e >= chain_len - 0.1 * lens[-1] and d_eff < l_r2e:
            if _vdot(_vscale(r2e, 1.0 / l_r2e), _vscale(r2t, 1.0 / d_raw)) > 0.999:
                ik_dir = _vscale(r2t, 1.0 / d_raw)
                sec = _vnorm(_vsub(pole, root)) if pole is not None else (ik_dir[1], ik_dir[2], ik_dir[0])
                perp = _vcross(ik_dir, sec)
                if _vlen(perp) < 1e-6:
                    perp = _vcross(ik_dir, (0.0, 0.0, 1.0))
                sing = _vscale(_vnorm(perp), 0.45 * lens[-1])

    it = 0
    err = _vlen(_vsub(pts[-1], t))
    while it < max_iter and err > tol:
        it_target = _vadd(t, sing) if (it == 0 and _vlen(sing) > 0.0) else t
        # Forward: tip -> root
        pts[-1] = it_target
        for i in range(n - 2, -1, -1):
            d = _vnorm(_vsub(pts[i], pts[i + 1]), (0.0, 0.0, -1.0))
            pts[i] = _vadd(pts[i + 1], _vscale(d, lens[i]))
        # Backward: root -> tip
        pts[0] = root
        for i in range(n - 1):
            d = _vnorm(_vsub(pts[i + 1], pts[i]), (0.0, 0.0, 1.0))
            pts[i + 1] = _vadd(pts[i], _vscale(d, lens[i]))
        it += 1
        err = _vlen(_vsub(pts[-1], t))

    # Pole alignment around root->tip axis (Rodrigues rotation)
    if pole is not None and n >= 3:
        axis = _vnorm(_vsub(pts[-1], pts[0]), (0.0, 0.0, 1.0))
        def _proj(v: Vec3) -> Vec3:
            return _vsub(v, _vscale(axis, _vdot(v, axis)))
        cm = _proj(_vsub(pts[1], pts[0]))
        pv = _proj(_vsub(pole, pts[0]))
        if _vlen(cm) > 1e-6 and _vlen(pv) > 1e-6:
            c_u, p_u = _vnorm(cm), _vnorm(pv)
            ang = math.atan2(_vdot(axis, _vcross(c_u, p_u)), max(-1.0, min(1.0, _vdot(c_u, p_u))))
            ca, sa = math.cos(ang), math.sin(ang)
            for i in range(1, n - 1):
                v = _vsub(pts[i], pts[0])
                vr = _vadd(_vadd(_vscale(v, ca), _vscale(_vcross(axis, v), sa)), _vscale(axis, _vdot(axis, v) * (1.0 - ca)))
                pts[i] = _vadd(pts[0], vr)

    return pts, it, _vlen(_vsub(pts[-1], real_t))


# ── Blender 5.2+ Armature Constraint Builders (lazy bpy import) ──────────────
def _require_bpy():
    import bpy  # type: ignore
    return bpy


def add_two_bone_ik(
    armature_obj,
    bone_name: str,
    target_obj,
    pole_obj=None,
    chain_count: int = 2,
    pole_angle_deg: float = 0.0,
    use_stretch: bool = False,
    name: str = "OpenIK_TwoBone",
):
    """Attach a native Blender IK constraint matching OpenIK TwoBone/FABRIK semantics."""
    pb = armature_obj.pose.bones[bone_name]
    con = pb.constraints.new(type="IK")
    con.name = name
    con.target = target_obj
    con.chain_count = int(chain_count)
    con.use_stretch = bool(use_stretch)
    if pole_obj is not None:
        con.pole_target = pole_obj
        con.pole_angle = math.radians(pole_angle_deg)
    return con


def add_hinge_limits(
    armature_obj,
    bone_name: str,
    axis: str = "X",
    min_deg: float = -135.0,
    max_deg: float = 0.0,
):
    """Lock non-hinge IK axes and clamp the hinge axis (OpenIK HingeIKJoint equivalent)."""
    pb = armature_obj.pose.bones[bone_name]
    ax = axis.upper()
    for a in ("X", "Y", "Z"):
        setattr(pb, f"lock_ik_{a.lower()}", a != ax)
        setattr(pb, f"use_ik_limit_{a.lower()}", True)
        if a == ax:
            setattr(pb, f"ik_min_{a.lower()}", math.radians(min_deg))
            setattr(pb, f"ik_max_{a.lower()}", math.radians(max_deg))
        else:
            setattr(pb, f"ik_min_{a.lower()}", 0.0)
            setattr(pb, f"ik_max_{a.lower()}", 0.0)
    return pb


def add_ball_socket_limits(
    armature_obj,
    bone_name: str,
    swing_pitch_deg: float = 65.0,
    swing_yaw_deg: float = 55.0,
    twist_deg: float = 40.0,
):
    """Symmetric swing/twist IK limits (OpenIK BallSocketIKJoint equivalent)."""
    pb = armature_obj.pose.bones[bone_name]
    for a, deg in (("x", swing_pitch_deg), ("y", twist_deg), ("z", swing_yaw_deg)):
        setattr(pb, f"lock_ik_{a}", deg <= 0.0)
        setattr(pb, f"use_ik_limit_{a}", True)
        setattr(pb, f"ik_min_{a}", -math.radians(abs(deg)))
        setattr(pb, f"ik_max_{a}", math.radians(abs(deg)))
    return pb


def add_slider_limit(
    armature_obj,
    bone_name: str,
    axis: str = "Y",
    min_m: float = -0.25,
    max_m: float = 0.25,
    name: str = "OpenIK_Slider",
):
    """Linear travel limit along one local axis (OpenIK SliderIKJoint equivalent)."""
    pb = armature_obj.pose.bones[bone_name]
    ax = axis.upper()
    con = pb.constraints.new(type="LIMIT_LOCATION")
    con.name = name
    con.owner_space = "LOCAL"
    for a in ("x", "y", "z"):
        setattr(con, f"use_min_{a}", True)
        setattr(con, f"use_max_{a}", True)
        setattr(con, f"min_{a}", min_m if a == ax.lower() else 0.0)
        setattr(con, f"max_{a}", max_m if a == ax.lower() else 0.0)
    return con


def add_track_to(obj, target_obj, track_axis: str = "TRACK_NEGATIVE_Z", up_axis: str = "UP_Y"):
    """Camera or head/eye gaze tracking constraint."""
    con = obj.constraints.new(type="TRACK_TO")
    con.target = target_obj
    con.track_axis = track_axis
    con.up_axis = up_axis
    return con


def bake_fabrik_object_chain(
    objects: Iterable,
    frames: Sequence[int],
    targets: Sequence[Vec3],
    *,
    root_pos: Optional[Vec3] = None,
    softness: float = 0.08,
    pole: Optional[Vec3] = None,
):
    """Solve FABRIK per frame for a chain of Blender objects and bake via Blender 5.x channelbag."""
    _require_bpy()
    from .anim_curves import bake_channel

    objs = list(objects)
    init_pts = [tuple(o.location) for o in objs]
    per_obj = [[] for _ in objs]
    cur_pts = init_pts
    for tgt in targets:
        cur_pts, _, _ = solve_fabrik_3d(
            cur_pts, tgt, root_pos=root_pos or init_pts[0], softness=softness, pole=pole
        )
        for j, p in enumerate(cur_pts):
            per_obj[j].append(list(p))
    for obj, traj in zip(objs, per_obj):
        bake_channel(obj, "location", frames, traj)
