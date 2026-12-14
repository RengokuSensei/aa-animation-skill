#!/usr/bin/env python3
"""Blender 5.2/5.3 Python API static linter (plain Python, no Blender required).

Adapted from AmadeusBio-ai/Molecular_Animation tools/bpy_lint.py.
Ignores comments and docstrings; respects `# bpy-lint: ignore` and `# bpy-lint: skip-file`.
Exits 1 on any error; prints warnings for deprecated/fragile 2.8-4.x patterns.
"""
# bpy-lint: skip-file
import io
import re
import sys
import tokenize
from pathlib import Path

RULES = [
    ("eevee-next", "error", r"BLENDER_EEVEE_NEXT", "Use 'BLENDER_EEVEE' in Blender 5.x."),
    ("scene-node-tree", "error", r"\b(?:scene|scn|sc)\.node_tree\b", "Use scene.compositing_node_group = bpy.data.node_groups.new(name, 'CompositorNodeTree')."),
    ("action-fcurves", "error", r"(?:\.action|\b(?:action|act))\.(?:fcurves|groups|id_root)\b", "F-curves live in channelbags in Blender 5.x (use anim_curves.bake_channel or obj.keyframe_insert)."),
    ("auto-smooth", "error", r"\b(?:use_auto_smooth|auto_smooth_angle)\b", "Removed in 4.1: use mesh.shade_smooth() then mesh.set_sharp_from_angle(angle=...)."),
    ("calc-normals", "error", r"\.calc_normals(?:_split)?\s*\(", "Removed in 4.1: normals stay up to date automatically."),
    ("modifier-idprop", "error", r"\[\s*['\"](?:Socket|Input|Output)_\d+(?:_use_attribute|_attribute_name)?['\"]\s*\]", "Blender 5.2 GN modifier inputs are RNA: getattr(mod.properties.inputs, identifier).value = x."),
    ("boolean-fast", "error", r"solver\s*=\s*['\"]FAST['\"]", "Boolean solver 'FAST' became 'FLOAT' in 5.0 (default is 'EXACT')."),
    ("shadow-method", "error", r"\.shadow_method\b", "Removed in 4.2: use obj.visible_shadow = False."),
    ("bgl", "error", r"^\s*(?:import\s+bgl\b|from\s+bgl\b)", "bgl was removed in 5.0: use the gpu module."),
    ("vse-sequences", "error", r"\b(?:sequence_editor|sed?|seq_editor)\.sequences(?:_all)?\b", "VSE uses sequence_editor.strips / strips_all in 5.0+."),
    ("compositor-node", "error", r"['\"]CompositorNode(?:Composite|MixRGB|Math|Value|MapRange|SepRGBA|CombRGBA)['\"]", "Use NodeGroupOutput('Image'), ShaderNodeMix, ShaderNodeMath, CompositorNodeSeparateColor/CombineColor."),
    ("group-sockets", "error", r"\b(?:ng|group|node_group|tree|nt|node_tree)\.(?:inputs|outputs)\.new\s*\(", "Use ng.interface.new_socket(name, in_out='INPUT', socket_type='NodeSocketFloat')."),
    ("eevee-legacy", "error", r"\.(?:use_gtao|gtao_distance|use_bloom|bloom_threshold|bloom_intensity|use_ssr|use_ssr_refraction|use_soft_shadows|shadow_cube_size)\b", "EEVEE Legacy settings removed in 4.2+; use CompositorNodeGlare('Bloom') and scene.eevee.use_raytracing."),
    ("sky-nishita", "error", r"['\"]NISHITA['\"]", "Sky texture uses 'MULTIPLE_SCATTERING' or 'SINGLE_SCATTERING' in 5.x."),
    ("shader-node", "error", r"['\"]ShaderNode(?:TexMusgrave|SeparateRGB|CombineRGB|SeparateHSV|CombineHSV|TexPointDensity)['\"]", "Use ShaderNodeTexNoise, ShaderNodeSeparateColor/CombineColor."),
    ("principled-name", "error", r"inputs(?:\[|\.get\()\s*['\"](?:Specular|Transmission|Clearcoat(?: Roughness| Normal)?|Sheen|Emission|Subsurface(?: Color)?)['\"]", "Use 'Specular IOR Level', 'Transmission Weight', 'Coat Weight', 'Sheen Weight', 'Emission Color', 'Subsurface Weight'."),
    ("context-dict", "error", r"\bbpy\.ops\.\w+\.\w+\(\s*(?:\{|\w*override\w*\s*[,)]|ctx\s*[,)])", "Use `with bpy.context.temp_override(...): bpy.ops...()` in Blender 4+/5+."),
    ("ffmpeg-format", "error", r"file_format\s*=\s*['\"]FFMPEG['\"]", "Set image_settings.media_type = 'VIDEO' before file_format = 'FFMPEG' in 5.0+."),
    ("armature-layers", "error", r"\b\w*(?:arm|armature|bone)\w*(?:\.data)?\.layers\b", "Use armature.collections.new(name) and bcoll.assign(bone)."),
    ("use-nodes", "warning", r"\.use_nodes\b", "Deprecated in 5.0: new materials/worlds already have node_tree; compositor uses scene.compositing_node_group."),
    ("node-by-name", "warning", r"nodes\[\s*['\"](?:Principled BSDF|Material Output|World Output|Background|Emission|Principled Volume)['\"]\s*\]", "Default node names follow UI language; use scene_core.by_type(tree, 'BSDF_PRINCIPLED')."),
    ("blend-method", "warning", r"\.blend_method\b", "Deprecated: use material.surface_render_method ('DITHERED' or 'BLENDED')."),
    ("math-fraction-scalar", "error", r"\.operation\s*=\s*['\"]FRACTION['\"]", "Scalar ShaderNodeMath uses 'FRACT' in Blender 5.x (only ShaderNodeVectorMath uses 'FRACTION')."),
    ("mix-color-inputs", "warning", r"ShaderNodeMix[^;\n]*inputs\[[12]\]", "On ShaderNodeMix RGBA mode, inputs[0]=Factor, inputs[6]=A, inputs[7]=B, outputs[2]=Result (use scene_core.mix_color_node)."),
]
COMPILED = [(n, lvl, re.compile(pat), msg) for n, lvl, pat, msg in RULES]


def strip_comments_and_docstrings(text: str):
    lines = text.splitlines()
    ignored = set()
    skip = False

    def blank(start, end):
        (r0, c0), (r1, c1) = start, end
        for r in range(r0, r1 + 1):
            a = c0 if r == r0 else 0
            b = c1 if r == r1 else len(lines[r - 1])
            lines[r - 1] = lines[r - 1][:a] + " " * (b - a) + lines[r - 1][b:]

    tokens = list(tokenize.generate_tokens(io.StringIO(text).readline))
    quiet = (tokenize.NL, tokenize.COMMENT)
    prev = tokenize.NEWLINE
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t.type == tokenize.COMMENT:
            if re.search(r"bpy-lint:\s*skip-file", t.string):
                skip = True
            elif re.search(r"bpy-lint:\s*ignore", t.string):
                ignored.add(t.start[0])
            blank(t.start, (t.start[0], len(lines[t.start[0] - 1])))
        elif t.type == tokenize.STRING and prev in (tokenize.NEWLINE, tokenize.INDENT, tokenize.DEDENT):
            j = i
            while j + 1 < len(tokens) and tokens[j + 1].type in (tokenize.STRING, *quiet):
                j += 1
            after = tokens[j + 1].type if j + 1 < len(tokens) else tokenize.ENDMARKER
            if after in (tokenize.NEWLINE, tokenize.ENDMARKER):
                for s in tokens[i:j + 1]:
                    if s.type == tokenize.STRING:
                        blank(s.start, s.end)
        if t.type not in quiet:
            prev = t.type
        i += 1
    return lines, ignored, skip


def lint_path(path: Path) -> int:
    text = path.read_text(encoding="utf-8", errors="replace")
    lines, ignored, skip = strip_comments_and_docstrings(text)
    if skip:
        return 0
    errs = 0
    for lineno, line in enumerate(lines, 1):
        if lineno in ignored:
            continue
        for rule, lvl, rx, msg in COMPILED:
            if rx.search(line):
                print(f"{path}:{lineno}: {lvl.upper()} [{rule}]: {msg}")
                if lvl == "error":
                    errs += 1
    return errs


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: bpy_52_lint.py <script.py> [...]", file=sys.stderr)
        return 2
    errs = 0
    for arg in sys.argv[1:]:
        p = Path(arg)
        if p.is_file():
            errs += lint_path(p)
        elif p.is_dir():
            for py in sorted(p.rglob("*.py")):
                errs += lint_path(py)
    if errs == 0:
        print("bpy_52_lint: CLEAN (0 errors)")
    return 1 if errs > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
