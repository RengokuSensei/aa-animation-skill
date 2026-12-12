#!/usr/bin/env bash
# Generate a labeled contact sheet from an MP4 (1 fps overview) or a list of PNG frames.
# Usage:
#   contact_sheet.sh video.mp4 out/contact.png [fps=1]
#   contact_sheet.sh --frames out/contact.png img1.png img2.png ...

set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <video.mp4> <out.png> [fps]" >&2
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
  ROWS=$(( (N + COLS - 1) / COLS ))
  INPUTS=()
  FILTER=""
  i=0
  for img in "$@"; do
    INPUTS+=(-i "$img")
    FILTER+="[${i}:v]scale=480:-1,drawtext=text='$(basename "$img")':x=10:y=10:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6[v${i}];"
    i=$((i + 1))
  done
  STACK=""
  for ((j=0; j<N; j++)); do
    STACK+="[v${j}]"
  done
  FILTER+="${STACK}xstack=inputs=${N}:layout=$(python3 -c "
cols=${COLS}; n=${N}
parts=[]
for k in range(n):
    r, c = divmod(k, cols)
    parts.append(f'{c}*w0_{r}' if False else f'{c*480}_{r*270}')
print('|'.join(parts))
")"
  ffmpeg -y "${INPUTS[@]}" -filter_complex "$FILTER" -frames:v 1 "$OUT" >/dev/null 2>&1
  echo "Wrote $OUT ($N frames)"
else
  VIDEO="$1"
  OUT="$2"
  FPS="${3:-1}"
  ffmpeg -y -i "$VIDEO" -vf "fps=${FPS},scale=384:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=5x4" -frames:v 1 "$OUT" >/dev/null 2>&1
  echo "Wrote overview contact sheet: $OUT"
fi
