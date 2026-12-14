"""Blender 5.2/5.3 core scene, GPU, compositor, shader, and mesh utilities.

Synthesized from Molecular_Animation (molanim/blender) and keep-warm (src/bl.py).
All calls avoid deprecated 2.8-4.x APIs (no .use_nodes, no CompositorNodeComposite,
no BLENDER_EEVEE_NEXT, no default node lookup by translated name).
"""
import bpy
import numpy as np


def by_type(tree, kind: str):
    """Find first node in `tree` matching bl_rna/node.type (language-safe)."""
    return next(n for n in tree.nodes if n.type == kind)


def gpu_setup(prefer='CUDA'):
    """Enable NVIDIA CUDA/OptiX GPU for Cycles without crashing in headless mode."""
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for backend in (prefer, 'OPTIX', 'CUDA', 'NONE'):
            try:
                prefs.compute_device_type = backend
                prefs.get_devices()
                gpus = [d for d in prefs.devices if d.type != 'CPU']
                if gpus:
                    for d in prefs.devices:
                        d.use = (d.type != 'CPU')
                    return backend
            except Exception:
                continue
    except Exception:
        pass
    return 'CPU'


def setup_eevee(scene, width=1920, height=1080, fps=24, samples=24, motion_blur=True):
    """Configure Blender 5.2/5.3 EEVEE with AgX color management."""
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.taa_render_samples = samples
    scene.eevee.use_raytracing = True
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.render.use_motion_blur = motion_blur
    scene.render.motion_blur_shutter = 0.5
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'


def setup_cycles(scene, width=1920, height=1080, fps=24, samples=48, max_bounces=4):
    """Configure Cycles for 4GB VRAM GTX 1650 budget with OpenImageDenoise + AgX."""
    backend = gpu_setup('CUDA')
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'GPU' if backend != 'CPU' else 'CPU'
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    scene.cycles.max_bounces = max_bounces
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.volume_bounces = 0
    scene.cycles.sample_clamp_indirect = 4.0
    scene.render.use_persistent_data = True
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.render.use_motion_blur = True
    scene.render.motion_blur_shutter = 0.5
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'


def setup_bloom(scene, name='StudioCompositor', threshold=1.1, strength=0.35, size=0.55, quality='High'):
    """Blender 5.x CompositorNodeTree bloom (no CompositorNodeComposite)."""
    old = bpy.data.node_groups.get(name)
    if old and old.users == 0:
        bpy.data.node_groups.remove(old)
    ng = bpy.data.node_groups.new(name, 'CompositorNodeTree')
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    rl = ng.nodes.new('CompositorNodeRLayers')
    rl.scene = scene
    glare = ng.nodes.new('CompositorNodeGlare')
    glare.inputs['Type'].default_value = 'Bloom'
    glare.inputs['Quality'].default_value = quality.title() if isinstance(quality, str) else quality
    glare.inputs['Threshold'].default_value = threshold
    glare.inputs['Strength'].default_value = strength
    glare.inputs['Size'].default_value = size
    out = ng.nodes.new('NodeGroupOutput')
    ng.links.new(rl.outputs['Image'], glare.inputs['Image'])
    ng.links.new(glare.outputs['Image'], out.inputs['Image'])
    scene.compositing_node_group = ng
    scene.render.use_compositing = True
    return ng


def add_distance_haze(mat, haze_rgb=(0.02, 0.03, 0.06), near_dist=12.0, far_dist=60.0, max_mix=0.65):
    """Fast zero-noise closed-form distance haze in shader nodes (replaces expensive volumetrics)."""
    nt = mat.node_tree
    out = by_type(nt, 'OUTPUT_MATERIAL')
    surf_link = out.inputs['Surface'].links[0] if out.inputs['Surface'].is_linked else None
    if surf_link is None:
        return
    orig_socket = surf_link.from_socket
    nt.links.remove(surf_link)

    cam_data = nt.nodes.new('ShaderNodeCameraData')
    map_r = nt.nodes.new('ShaderNodeMapRange')
    map_r.interpolation_type = 'SMOOTHSTEP'
    map_r.clamp = True
    map_r.inputs['From Min'].default_value = near_dist
    map_r.inputs['From Max'].default_value = far_dist
    map_r.inputs['To Min'].default_value = 0.0
    map_r.inputs['To Max'].default_value = max_mix

    haze_bsdf = nt.nodes.new('ShaderNodeEmission')
    haze_bsdf.inputs['Color'].default_value = (*haze_rgb, 1.0)
    haze_bsdf.inputs['Strength'].default_value = 1.0

    # Only affect camera rays so haze doesn't act as a light source in Cycles
    lp = nt.nodes.new('ShaderNodeLightPath')
    cam_fac = nt.nodes.new('ShaderNodeMath')
    cam_fac.operation = 'MULTIPLY'

    mix_sh = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(cam_data.outputs['View Z Depth'], map_r.inputs['Value'])
    nt.links.new(map_r.outputs['Result'], cam_fac.inputs[0])
    nt.links.new(lp.outputs['Is Camera Ray'], cam_fac.inputs[1])
    nt.links.new(cam_fac.outputs['Value'], mix_sh.inputs['Fac'])
    nt.links.new(orig_socket, mix_sh.inputs[1])
    nt.links.new(haze_bsdf.outputs['Emission'], mix_sh.inputs[2])
    nt.links.new(mix_sh.outputs['Shader'], out.inputs['Surface'])


def mesh_from_arrays(name, vertices, faces, smooth=True, collection=None, material=None):
    """Fast mesh creation via foreach_set (no bpy.ops)."""
    me = bpy.data.meshes.new(name)
    V = np.asarray(vertices, np.float32)
    F = np.asarray(faces, np.int32)
    k = F.shape[1]
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, k, dtype=np.int32))
    me.update(calc_edges=True)
    if smooth:
        me.polygons.foreach_set('use_smooth', np.ones(len(F), dtype=bool))
    me.validate()
    obj = bpy.data.objects.new(name, me)
    (collection or bpy.context.scene.collection).objects.link(obj)
    if material is not None:
        me.materials.append(material)
    return obj


def mix_color_node(tree, factor=0.5, col_a=(0.0, 0.0, 0.0, 1.0), col_b=(1.0, 1.0, 1.0, 1.0)):
    """Create a Blender 5.x ShaderNodeMix configured for RGBA Color (Factor=0, A=6, B=7, Result=2)."""
    mix = tree.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[0].default_value = factor
    mix.inputs[6].default_value = col_a
    mix.inputs[7].default_value = col_b
    return mix


def setup_terminator_rim(mat, rim_rgb=(0.35, 0.65, 1.0), strength=1.4, power=7.0):
    """Camera-ray-only Fresnel atmospheric rim shader (Facing^7) preserving true planet day/night shadow."""
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    transp = nt.nodes.new('ShaderNodeBsdfTransparent')
    emit = nt.nodes.new('ShaderNodeEmission')
    emit.inputs['Color'].default_value = (*rim_rgb, 1.0)
    emit.inputs['Strength'].default_value = strength

    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.5
    pow_n = nt.nodes.new('ShaderNodeMath')
    pow_n.operation = 'POWER'
    pow_n.inputs[1].default_value = power

    lp = nt.nodes.new('ShaderNodeLightPath')
    cam_mul = nt.nodes.new('ShaderNodeMath')
    cam_mul.operation = 'MULTIPLY'
    mix_sh = nt.nodes.new('ShaderNodeMixShader')

    nt.links.new(lw.outputs['Facing'], pow_n.inputs[0])
    nt.links.new(pow_n.outputs['Value'], cam_mul.inputs[0])
    nt.links.new(lp.outputs['Is Camera Ray'], cam_mul.inputs[1])
    nt.links.new(cam_mul.outputs['Value'], mix_sh.inputs['Fac'])
    nt.links.new(transp.outputs['BSDF'], mix_sh.inputs[1])
    nt.links.new(emit.outputs['Emission'], mix_sh.inputs[2])
    nt.links.new(mix_sh.outputs['Shader'], out.inputs['Surface'])
    return mat


def audit_mesh_integrity(obj):
    """Verify Blender 5.2/5.3 mesh asset hygiene (scale, empty materials, degenerate/zero-area faces)."""
    issues = []
    if obj.type != 'MESH':
        return {'object': obj.name, 'ok': True, 'issues': []}
    sx, sy, sz = obj.scale
    if min(sx, sy, sz) < 0:
        issues.append(f'negative_scale:{(round(sx, 3), round(sy, 3), round(sz, 3))}')
    if any(abs(v - 1.0) > 0.02 for v in (sx, sy, sz)):
        issues.append(f'unapplied_scale:{(round(sx, 3), round(sy, 3), round(sz, 3))}')
    if not obj.data.materials or any(m is None for m in obj.data.materials):
        issues.append('missing_material_slot')
    zero_area = sum(1 for p in obj.data.polygons if p.area < 1e-8)
    if zero_area:
        issues.append(f'zero_area_faces:{zero_area}')
    return {'object': obj.name, 'ok': not issues, 'polys': len(obj.data.polygons), 'issues': issues}


def build_gn_tree(spec, apply_to=None):
    """Compile a declarative EL4CTEO/blender-skills JSON GeometryNodeTree onto a datablock or modifier."""
    name = spec.get('name', 'GN_Procedural')
    ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    for direction, key in (('INPUT', 'inputs'), ('OUTPUT', 'outputs')):
        for item in spec.get(key, []):
            sock = ng.interface.new_socket(item[0], in_out=direction, socket_type=f'NodeSocket{item[1].title()}' if not item[1].startswith('NodeSocket') else item[1])
            if len(item) >= 3 and hasattr(sock, 'default_value'):
                sock.default_value = item[2]
    g_in = ng.nodes.new('NodeGroupInput')
    g_out = ng.nodes.new('NodeGroupOutput')
    node_map = {'in': g_in, 'out': g_out}
    for nid, nspec in spec.get('nodes', {}).items():
        node = ng.nodes.new(nspec[0])
        for prop, val in (nspec[1] if len(nspec) > 1 else {}).items():
            setattr(node, prop, val)
        for in_name, val in (nspec[2] if len(nspec) > 2 else {}).items():
            if in_name in node.inputs:
                node.inputs[in_name].default_value = val
        node_map[nid] = node
    for src, dst in spec.get('links', []):
        sn, ss = src.split('.', 1)
        dn, ds = dst.split('.', 1)
        ng.links.new(node_map[sn].outputs[ss], node_map[dn].inputs[ds])
    if apply_to is not None:
        mod = apply_to.modifiers.new(name=name, type='NODES')
        mod.node_group = ng
        return ng, mod
    return ng

