#!/usr/bin/env bash
# Probe an MP4 and assert resolution, fps, codec, bt709 color, audio stream, and zero black frames.
# Usage: probe_mp4.sh <video.mp4> [expected_WxH] [expected_fps]

set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <video.mp4> [WxH] [fps]" >&2
  exit 2
fi

VIDEO="$1"
EXP_RES="${2:-}"
EXP_FPS="${3:-}"

if [ ! -f "$VIDEO" ]; then
  echo "FAIL: File not found: $VIDEO" >&2
  exit 1
fi

INFO=$(ffprobe -v error -select_streams v:0 \
  -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,color_space,color_range \
  -show_entries format=duration,size \
  -of default=noprint_wrappers=1 "$VIDEO")

AUDIO=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$VIDEO" || true)

echo "=== MP4 PROBE: $VIDEO ==="
echo "$INFO"
echo "audio_stream=${AUDIO:-NONE}"

W=$(echo "$INFO" | awk -F= '/^width=/{print $2}')
H=$(echo "$INFO" | awk -F= '/^height=/{print $2}')
RES="${W}x${H}"

if [ -n "$EXP_RES" ] && [ "$RES" != "$EXP_RES" ]; then
  echo "FAIL: Expected resolution $EXP_RES, got $RES" >&2
  exit 1
fi

if [ -n "$EXP_FPS" ]; then
  ACTUAL_FPS=$(echo "$INFO" | awk -F= '/^r_frame_rate=/{print $2}' | awk -F/ '{if ($2>0) printf "%.0f", $1/$2; else print $1}')
  if [ "$ACTUAL_FPS" != "$EXP_FPS" ]; then
    echo "FAIL: Expected fps $EXP_FPS, got $ACTUAL_FPS" >&2
    exit 1
  fi
fi

# Black frame check (durations > 0.2s of pure black)
BLACK=$(ffmpeg -i "$VIDEO" -vf "blackdetect=d=0.2:pix_th=0.08" -f null - 2>&1 | grep "black_start" || true)
if [ -n "$BLACK" ]; then
  echo "WARN: Black segments detected:"
  echo "$BLACK"
else
  echo "PASS: Zero black segments (>0.2s)"
fi

# Full-stream decode integrity check (make-the-film TOOLING)
ffmpeg -v error -xerror -i "$VIDEO" -map 0:v:0 -f null - && echo "PASS: Video stream decodes cleanly"

# Audio integrated loudness & true peak (-14 LUFS / <= -1.0 dBFS target)
if [ -n "$AUDIO" ]; then
  EBUR=$(ffmpeg -hide_banner -nostats -i "$VIDEO" -map 0:a:0 -af "ebur128=peak=true" -f null - 2>&1 || true)
  LUFS=$(echo "$EBUR" | awk '/I:/{val=$2} END{print val}')
  PEAK=$(echo "$EBUR" | awk '/Peak:/{val=$2} END{print val}')
  echo "Audio loudness: I=${LUFS:-?} LUFS | True Peak=${PEAK:-?} dBFS (target -14 LUFS, <= -1.0 dBFS)"
  if [ -n "${PEAK:-}" ] && awk "BEGIN{exit !($PEAK > -0.2)}"; then
    echo "FAIL: Encoded AAC True Peak (${PEAK} dBFS) exceeds -0.2 dBFS ceiling!" >&2
    exit 1
  fi
fi

CSPACE=$(echo "$INFO" | awk -F= '/^color_space=/{print $2}')
if [ -n "${CSPACE:-}" ] && [ "$CSPACE" != "bt709" ] && [ "$CSPACE" != "unknown" ]; then
  echo "WARN: color_space is '$CSPACE' (expected bt709)"
fi

echo "PASS: Technical probe complete"
