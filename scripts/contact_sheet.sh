#!/usr/bin/env bash
# Generate a labeled contact sheet spanning the FULL duration of an MP4,
# or tile an explicit list of PNG/JPG frames.
# Usage:
#   contact_sheet.sh video.mp4 out.png [colsxrows=4x3]
#   contact_sheet.sh video.mp4 out.png fps=<rate> [colsxrows=5x4]
#   contact_sheet.sh --frames out.png img1.png img2.png ...

set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <video.mp4> <out.png> [colsxrows|fps=<rate>]" >&2
  echo "   or: $0 --frames <out.png> <img1.png> ..." >&2
  exit 2
fi

if [ "$1" = "--frames" ]; then
  OUT="$2"
  shift 2
  N="$#"
  if [ "$N" -eq 0 ]; then
    echo "No images provided" >&2
    exit 2
  fi
  COLS=4
  INPUTS=()
  FILTER=""
  i=0
  for img in "$@"; do
    INPUTS+=(-i "$img")
    FILTER+="[${i}:v]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2,drawtext=text='$(basename "$img")':x=10:y=10:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6[v${i}];"
    i=$((i + 1))
  done
  STACK=""
  for ((j=0; j<N; j++)); do
    STACK+="[v${j}]"
  done
  LAYOUT="$(python3 -c "
cols=${COLS}; n=${N}
print('|'.join(f'{(k % cols)*480}_{(k // cols)*270}' for k in range(n)))
")"
  FILTER+="${STACK}xstack=inputs=${N}:layout=${LAYOUT}"
  ffmpeg -y "${INPUTS[@]}" -filter_complex "$FILTER" -frames:v 1 "$OUT" >/dev/null 2>&1
  echo "Wrote $OUT ($N frames)"
else
  VIDEO="$1"
  OUT="$2"
  ARG3="${3:-4x3}"
  TILE="${4:-4x3}"
  if [[ "$ARG3" == fps=* ]]; then
    FPS="${ARG3#fps=}"
    TILE="${4:-5x4}"
    FILTER="fps=${FPS},scale=420:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=${TILE}:margin=4:padding=4:color=0x111114"
    ffmpeg -y -i "$VIDEO" -vf "$FILTER" -frames:v 1 "$OUT" >/dev/null 2>&1
    echo "Wrote contact sheet (${FPS} fps, tile=${TILE}): $OUT"
  else
    if [[ "$ARG3" == *x* ]]; then
      TILE="$ARG3"
    else
      TILE="4x3"
    fi
    COLS="${TILE%x*}"
    ROWS="${TILE#*x}"
    TOTAL=$(( COLS * ROWS ))
    DUR="$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$VIDEO")"
    SELECT_EXPR="$(python3 -c "
import subprocess, sys
dur = float('${DUR}')
n = int('${TOTAL}')
out = subprocess.check_output([
    'ffprobe', '-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=nb_frames,r_frame_rate', '-of', 'default=nw=1', '${VIDEO}'
], text=True)
kv = dict(line.split('=') for line in out.strip().splitlines() if '=' in line)
num, den = map(float, kv.get('r_frame_rate', '24/1').split('/'))
fps = num / max(den, 1.0)
nb = int(kv.get('nb_frames', '0')) if kv.get('nb_frames', '').isdigit() else max(1, int(round(dur * fps)))
idxs = [min(nb - 1, int(round((k + 0.5) * nb / n))) for k in range(n)]
print('+'.join('eq(n\\\\,' + str(i) + ')' for i in idxs))
")"
    FILTER="select='${SELECT_EXPR}',scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=${TILE}:margin=4:padding=4:color=0x111114"
    ffmpeg -y -i "$VIDEO" -vf "$FILTER" -vsync vfr -frames:v 1 "$OUT" >/dev/null 2>&1
    echo "Wrote full-span contact sheet (${TOTAL} evenly spaced frames, ${TILE}, dur=${DUR}s): $OUT"
  fi
fi
