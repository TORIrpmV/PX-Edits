#!/usr/bin/env bash
set -euo pipefail
out=${1:-px-release}
command -v ffmpeg >/dev/null || { echo "Instale o FFmpeg e tente de novo.";exit 1; }
mkdir -p "$out"/{videos,capas,previas,stream}
for f in index.html site.js style.css manrope.ttf marca.svg contato.js onda.png trilha.jpg OFL.txt capas/{1..8}.webp capas/reel.webp 7.mp4 8.mp4 reel.mp4 videos/{1..6}.mp4 previas/{1..6}.mp4 previas/destaque.mp4 hls.light.min.js HLS-LICENSE.txt; do
  [[ -s "$f" ]] || { echo "Arquivo ausente: $f";exit 1; }
  if [[ "$f" == *.mp4 && $(stat -Lc %s "$f") -lt 1024 ]];then echo "Vídeo não baixado pelo Git LFS: $f";exit 1;fi
  cp --reflink=auto -- "$f" "$out/$f"
done
for n in 1 2 3 4 5 6 reel;do
  file=videos/$n.mp4
  [[ "$n" != reel ]] || file=reel.mp4
  echo "Preparando $file para streaming"
  mkdir -p "$out/stream/$n"
  ffmpeg -nostdin -loglevel error -y -i "$file" -map 0:v:0 -map 0:a:0 -c copy -f hls -hls_time 2 -hls_playlist_type vod -hls_list_size 0 -hls_segment_type fmp4 -hls_flags independent_segments -hls_segment_filename "$out/stream/$n/%04d.m4s" "$out/stream/$n/main.m3u8"
done
