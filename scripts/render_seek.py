#!/usr/bin/env python3
"""Deterministic Playwright + FFmpeg renderer for HTML/Canvas/Three.js scenes.

Works out-of-the-box with Python Playwright + SwiftShader/EGL WebGL.
Supports parallel multi-worker chunk rendering (--workers 4) for fast 1080p export.

Page contract:
  window.seek(t_seconds, skipRaf)  # async or sync pure render function of time t
  window.FPS                       # frame rate (default 30)
  window.DUR                       # duration in seconds
  window.READY                     # true when fonts/images/shaders finished loading
  window.LAYOUT                    # optional layout boxes [{id, kind, x, y, w, h}]

Usage:
  render_seek.py scene.html --stills 1.5,8.0,15.0 --out-dir out/stills
  render_seek.py scene.html --sheet out/contact.png --every 2.0
  render_seek.py scene.html --layout-check
  render_seek.py scene.html --render out/clip.mp4 [--audio audio.mp3] [--draft] [--workers 4]
"""
import argparse
import functools
import http.server
import os
import shutil
import subprocess
import sys
import tempfile
import threading
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_local_server(root_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(root_dir))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


def launch_browser(p, use_gpu: bool = True):
    env = os.environ.copy()
    has_nvidia = use_gpu and Path("/dev/nvidia0").exists()
    if has_nvidia:
        env["__NV_PRIME_RENDER_OFFLOAD"] = "1"
        env["__GLX_VENDOR_LIBRARY_NAME"] = "nvidia"
        # Prevent headless Chromium/OpenGL silently falling back to CPU llvmpipe (make-the-film TOOLING)
        icd_json = Path(tempfile.gettempdir()) / "aa_nvidia_egl_icd.json"
        if not icd_json.exists():
            icd_json.write_text('{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}\n')
        env["__EGL_VENDOR_LIBRARY_FILENAMES"] = str(icd_json)
        args = [
            "--use-gl=angle",
            "--use-angle=gl",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
        ]
    else:
        args = [
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
        ]
    return p.chromium.launch(args=args, env=env)


def check_frame0_poster(page):
    """Ensure Frame 0 (t=0.0) renders a bright/composed poster frame, never pure black."""
    from PIL import Image
    import io
    import numpy as np
    page.evaluate("async () => { if (window.seek) await window.seek(0.0, true); }")
    raw = page.screenshot(type="png", animations="disabled", timeout=60000)
    mean_luma = float(np.asarray(Image.open(io.BytesIO(raw)).convert("L")).mean())
    if mean_luma < 6.0:
        print(f"WARN: Frame 0 poster check failed (mean luma={mean_luma:.1f} < 6.0; avoid black frame 0)", file=sys.stderr)
    return mean_luma


def wait_ready(page):
    page.wait_for_function("() => window.READY === true", timeout=30000)


def fit_draft_viewport(page, vw: int, vh: int, is_draft: bool):
    """Prevent CSS viewport overflow in --draft (960x540) if scene uses fixed 1920x1080 CSS."""
    if not is_draft:
        return
    page.evaluate(
        """([vw, vh]) => {
            const de = document.documentElement;
            if (de.scrollWidth > vw + 2 || de.scrollHeight > vh + 2) {
                const z = Math.min(vw / de.scrollWidth, vh / de.scrollHeight);
                de.style.zoom = String(z);
                de.style.overflow = 'hidden';
            }
        }""",
        [vw, vh],
    )


def check_layout(page, dur: float, fps: int, step_s: float = 0.25):
    """Check window.LAYOUT / window.TEXTS for overlaps, subtitle intrusions, and reading-time holds."""
    times = [round(i * step_s, 3) for i in range(int(dur / step_s) + 1)]
    hits = {}
    sub_hits = []
    vw_wh = page.evaluate("() => ({ w: innerWidth, h: innerHeight, hasTexts: typeof window.TEXTS === 'function' })")
    VW, VH = int(vw_wh["w"]), int(vw_wh["h"])
    sampled = page.evaluate(
        """async (ts) => {
            const out = [];
            for (const t of ts) {
                if (window.seek) await window.seek(t, true);
                else if (window.draw) window.draw(Math.round(t * (window.FPS || 30)));
                const extraTexts = typeof window.TEXTS === 'function' ? (window.TEXTS(t) || []) : [];
                out.push({ layout: window.LAYOUT || [], extraTexts });
            }
            return out;
        }""",
        times,
    )

    seen_text = {}
    partial_text = {}
    for t, sample in zip(times, sampled):
        boxes = sample["layout"]
        texts = [b for b in boxes if b.get("kind") == "text" and b.get("w", 0) > 0 and b.get("h", 0) > 0]
        keeps = [b for b in boxes if b.get("kind") == "keep" and b.get("w", 0) > 0 and b.get("h", 0) > 0]
        for i in range(len(texts)):
            a = texts[i]
            for j in range(i + 1, len(texts)):
                b = texts[j]
                ox = max(0.0, min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]))
                oy = max(0.0, min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"]))
                if ox >= 4 and oy >= 4:
                    key = f"{a['id']} x {b['id']}"
                    hits.setdefault(key, []).append(t)
            for k in keeps:
                ox = max(0.0, min(a["x"] + a["w"], k["x"] + k["w"]) - max(a["x"], k["x"]))
                oy = max(0.0, min(a["y"] + a["h"], k["y"] + k["h"]) - max(a["y"], k["y"]))
                if ox >= 6 and oy >= 6:
                    inside = (
                        a["x"] >= k["x"] - 2 and a["y"] >= k["y"] - 2
                        and a["x"] + a["w"] <= k["x"] + k["w"] + 2
                        and a["y"] + a["h"] <= k["y"] + k["h"] + 2
                    )
                    if not inside:
                        key = f"{a['id']} straddles {k['id']}"
                        hits.setdefault(key, []).append(t)
            if "subtitle" not in a["id"].lower():
                if a["y"] + a["h"] > 930 and a["y"] < 1045:
                    sub_hits.append((a["id"], t, round(a["y"]), round(a["y"] + a["h"])))

        # Accumulate readcheck hold spans for any text items exposing `.text` or via `window.TEXTS(t)`
        read_items = [
            {"id": str(b["id"]), "text": b["text"], "x0": b["x"], "y0": b["y"], "x1": b["x"] + b["w"], "y1": b["y"] + b["h"], "pass": bool(b.get("pass"))}
            for b in texts if b.get("text")
        ] + [
            {"id": str(b["id"]), "text": b.get("text", ""), "x0": b["x0"], "y0": b["y0"], "x1": b["x1"], "y1": b["y1"], "pass": bool(b.get("pass"))}
            for b in sample["extraTexts"] if b.get("text")
        ]
        vis_keys = set()
        for b in read_items:
            if b["pass"]:
                continue
            key = f"{b['id']}\0{b['text']}"
            in_bounds = b["x0"] >= 0 and b["y0"] >= 0 and b["x1"] <= VW and b["y1"] <= VH
            if not in_bounds:
                partial_text.setdefault(key, {"id": b["id"], "text": b["text"], "t0": t})
                continue
            vis_keys.add(key)
            rec = seen_text.setdefault(key, {"id": b["id"], "text": b["text"], "t0": t, "run": 0.0, "done": False})
            if not rec["done"]:
                rec["run"] = min(t + step_s, dur) - rec["t0"]
        for k, rec in seen_text.items():
            if k not in vis_keys:
                rec["done"] = True

    read_fails = []
    for k, rec in seen_text.items():
        partial_text.pop(k, None)
        chars = [ch for ch in rec["text"] if not ch.isspace()]
        cjk = sum(1 for ch in chars if "\u4e00" <= ch <= "\u9fff" or "\u3040" <= ch <= "\u30ff" or "\uac00" <= ch <= "\ud7af")
        other = len(chars) - cjk
        need = max(1.5, cjk / 4.5 + other / 15.0 + 1.5)
        if rec["run"] + 1e-6 < need:
            read_fails.append(f"READCHECK_TOO_BRIEF: {rec['id']} at {rec['t0']:.2f}s got {rec['run']:.2f}s < need {need:.2f}s ({rec['text'][:24]!r})")
    for rec in partial_text.values():
        read_fails.append(f"READCHECK_OUT_OF_FRAME: {rec['id']} at {rec['t0']:.2f}s ({rec['text'][:24]!r})")

    if not hits and not sub_hits and not read_fails:
        extra = f", readcheck={len(seen_text)} texts" if seen_text else ""
        print(f"LAYOUT_CHECK: CLEAN ({len(times)} sampled timestamps{extra})")
        return True
    for k, ts in hits.items():
        print(f"COLLISION: {k} at t={ts[:6]}")
    for sid, t, y0, y1 in sub_hits[:10]:
        print(f"SUBTITLE_BAND_INTRUSION: {sid} (y={y0}..{y1}) at t={t}")
    for rf in read_fails[:10]:
        print(rf)
    return False


def render_chunk_worker(task):
    """Render frames [start_f, end_f) with optional shutter-angle subframe tmix motion blur."""
    url, vw, vh, src_fps, out_fps, start_f, end_f, chunk_mp4, crf, draft, use_gpu, subframes = task
    subframes = max(1, int(subframes))
    vf_parts = []
    if subframes > 1:
        vf_parts.append(f"tmix=frames={subframes}:weights='" + " ".join(["1"] * subframes) + "'")
        vf_parts.append(f"select='not(mod(n\\,{subframes}))',setpts=N/({out_fps}*TB)")
    vf_parts.append("scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p")
    vf_str = ",".join(vf_parts)

    ff_cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", str(out_fps * subframes), "-c:v", "mjpeg", "-i", "-",
        "-vf", vf_str,
        "-r", str(out_fps),
        "-c:v", "libx264", "-preset", "ultrafast" if draft else "fast",
        "-crf", "12" if not draft else "16", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-threads", "4",
        chunk_mp4,
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
    errors = []
    shutter = 0.5 / out_fps
    with sync_playwright() as p:
        browser = launch_browser(p, use_gpu=use_gpu)
        page = browser.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=1)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        wait_ready(page)
        fit_draft_viewport(page, vw, vh, draft)
        try:
            for f in range(start_f, end_f):
                t_base = f / float(src_fps)
                for sf in range(subframes):
                    dt = 0.0 if subframes == 1 else (sf / float(subframes)) * shutter
                    page.evaluate("async (t) => { await window.seek(t, true); }", t_base + dt)
                    jpg_bytes = page.screenshot(
                        type="jpeg",
                        quality=88 if draft else 96,
                        animations="disabled",
                        timeout=120000,
                    )
                    proc.stdin.write(jpg_bytes)
                if (f - start_f) > 0 and (f - start_f) % max(1, int(src_fps * 5)) == 0:
                    print(f"[chunk {start_f}-{end_f}] frame {f}/{end_f}", flush=True)
            proc.stdin.close()
            rc = proc.wait()
            if rc != 0:
                raise RuntimeError(f"FFmpeg chunk {start_f}-{end_f} exited {rc}")
        except Exception:
            proc.kill()
            raise
        finally:
            browser.close()
    return errors


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("html", help="Path to HTML file")
    ap.add_argument("--stills", help="Comma-separated timestamps in seconds (e.g. 1.0,5.5,12.0)")
    ap.add_argument("--out-dir", default="out/stills", help="Directory for --stills PNGs")
    ap.add_argument("--sheet", help="Output PNG path for overview contact sheet")
    ap.add_argument("--every", type=float, default=2.0, help="Seconds interval for --sheet")
    ap.add_argument("--layout-check", action="store_true", help="Run automated text collision check")
    ap.add_argument("--render", help="Output MP4 path")
    ap.add_argument("--audio", help="Optional audio file to mux with --render")
    ap.add_argument("--draft", action="store_true", help="Render fast 960x540 draft")
    ap.add_argument("--workprint", action="store_true", help="Render ultra-fast 640x360 12fps rhythm workprint")
    ap.add_argument("--shutter-subframes", type=int, default=1, help="Subframes per frame blended for 180-deg motion blur (e.g. 4-6)")
    ap.add_argument("--workers", type=int, default=3, help="Parallel render workers (default 3)")
    ap.add_argument("--swiftshader", action="store_true", help="Force CPU SwiftShader instead of NVIDIA GL offload")
    ap.add_argument("--crf", type=int, default=16)
    args = ap.parse_args()

    html_path = Path(args.html).resolve()
    if not html_path.is_file():
        print(f"HTML not found: {html_path}", file=sys.stderr)
        return 2

    if args.workprint:
        vw, vh = 640, 360
        is_small = True
    elif args.draft:
        vw, vh = 960, 540
        is_small = True
    else:
        vw, vh = 1920, 1080
        is_small = False

    repo_root = html_path.parent
    for parent in html_path.parents:
        if (parent / ".agents").is_dir() or (parent / "GEMINI.md").exists():
            repo_root = parent
            break
    rel_url = html_path.relative_to(repo_root).as_posix()
    srv, port = start_local_server(repo_root)
    url = f"http://127.0.0.1:{port}/{rel_url}?render=1"

    use_gpu = not args.swiftshader
    try:
        with sync_playwright() as p:
            browser = launch_browser(p, use_gpu=use_gpu)
            page = browser.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=1)
            main_errs = []
            page.on("pageerror", lambda e: main_errs.append(str(e)))
            page.goto(url)
            wait_ready(page)
            fit_draft_viewport(page, vw, vh, is_small)
            if main_errs:
                print("PAGE_ERRORS:", main_errs[:10], file=sys.stderr)
            meta = page.evaluate("() => ({ fps: window.FPS || 30, dur: window.DUR || 10 })")
            fps = 12 if args.workprint else int(meta["fps"])
            dur = float(meta["dur"])
            total_frames = int(round(dur * fps))
            if args.layout_check or args.render:
                check_frame0_poster(page)

            if args.layout_check:
                ok = check_layout(page, dur, fps)
                browser.close()
                return 0 if ok else 1

            if args.stills:
                out_dir = Path(args.out_dir)
                out_dir.mkdir(parents=True, exist_ok=True)
                ts_list = [float(x.strip()) for x in args.stills.split(",") if x.strip()]
                for idx, t in enumerate(ts_list):
                    page.evaluate("async (t) => { await window.seek(t); }", t)
                    out_png = out_dir / f"still_{idx:02d}_t{t:.2f}s.png"
                    page.screenshot(path=str(out_png), animations="disabled", timeout=120000)
                    print(f"Wrote {out_png}")
                browser.close()
                return 0

            if args.sheet:
                out_sheet = Path(args.sheet)
                out_sheet.parent.mkdir(parents=True, exist_ok=True)
                tmp = Path(tempfile.mkdtemp(prefix="sheet_"))
                try:
                    times = []
                    t = 0.5
                    while t < dur:
                        times.append(round(t, 3))
                        t += args.every
                    for i, ts in enumerate(times):
                        page.evaluate("async (t) => { await window.seek(t); }", ts)
                        page.evaluate(
                            """(ts) => {
                                let el = document.getElementById('__qc_ts');
                                if (!el) {
                                    el = document.createElement('div');
                                    el.id = '__qc_ts';
                                    el.style.cssText = 'position:fixed;top:12px;left:12px;padding:6px 12px;background:rgba(0,0,0,0.78);color:#fff;font:700 22px monospace;z-index:999999;border-radius:6px;';
                                    document.body.appendChild(el);
                                }
                                el.textContent = ts.toFixed(2) + 's';
                            }""",
                            ts,
                        )
                        page.screenshot(path=str(tmp / f"f_{i:04d}.png"), animations="disabled", timeout=120000)
                    cols = 4 if len(times) <= 16 else 5
                    rows = (len(times) + cols - 1) // cols
                    subprocess.run(
                        [
                            "ffmpeg", "-y", "-loglevel", "error",
                            "-i", str(tmp / "f_%04d.png"),
                            "-vf", f"scale=480:-1,tile={cols}x{rows}",
                            "-frames:v", "1", str(out_sheet),
                        ],
                        check=True,
                    )
                    print(f"Wrote contact sheet ({len(times)} frames): {out_sheet}")
                finally:
                    shutil.rmtree(tmp, ignore_errors=True)
                browser.close()
                return 0

            browser.close()

        if args.render:
            out_mp4 = Path(args.render)
            out_mp4.parent.mkdir(parents=True, exist_ok=True)
            workers = max(1, min(args.workers, 8))
            if total_frames < 150:
                workers = 1
            chunk_dir = Path(tempfile.mkdtemp(prefix="chunks_"))
            try:
                step = (total_frames + workers - 1) // workers
                tasks = []
                chunk_paths = []
                subframes = 1 if is_small else max(1, args.shutter_subframes)
                for w in range(workers):
                    sf = w * step
                    ef = min(total_frames, (w + 1) * step)
                    if sf >= ef:
                        continue
                    cpath = str(chunk_dir / f"chunk_{w:02d}.mp4")
                    chunk_paths.append(cpath)
                    tasks.append((url, vw, vh, fps, fps, sf, ef, cpath, args.crf, is_small, use_gpu, subframes))

                backend = "NVIDIA ANGLE GL" if (use_gpu and Path("/dev/nvidia0").exists()) else "SwiftShader"
                print(f"Rendering {total_frames} frames @ {fps}fps ({vw}x{vh}) across {len(tasks)} workers [{backend}]...", flush=True)
                all_errs = []
                with ProcessPoolExecutor(max_workers=len(tasks)) as ex:
                    for errs in ex.map(render_chunk_worker, tasks):
                        all_errs.extend(errs)

                concat_txt = chunk_dir / "concat.txt"
                concat_txt.write_text("".join(f"file '{p}'\n" for p in chunk_paths))
                merged_vid = chunk_dir / "merged_silent.mp4"
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(merged_vid)],
                    check=True,
                )

                ff_mux = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(merged_vid)]
                if args.audio:
                    ff_mux += ["-i", str(Path(args.audio).resolve()), "-c:a", "aac", "-b:a", "256k", "-shortest"]
                else:
                    ff_mux += ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000", "-c:a", "aac", "-b:a", "128k", "-shortest"]
                ff_mux += [
                    "-c:v", "libx264", "-preset", "fast" if args.draft else "slow",
                    "-crf", str(args.crf), "-pix_fmt", "yuv420p",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                    "-threads", "10", "-movflags", "+faststart", str(out_mp4),
                ]
                subprocess.run(ff_mux, check=True)
                if all_errs:
                    print("PAGE_ERRORS:", all_errs[:10], file=sys.stderr)
                print(f"Render complete: {out_mp4} ({total_frames} frames @ {fps}fps)", flush=True)
            finally:
                shutil.rmtree(chunk_dir, ignore_errors=True)
            return 0
        return 0
    finally:
        srv.shutdown()


if __name__ == "__main__":
    sys.exit(main())
