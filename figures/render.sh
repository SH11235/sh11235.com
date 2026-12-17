#!/usr/bin/env bash
# 記事の図の HTML を PNG にする: figures/render.sh <name> [height]
# figures/<name>.html を描画して src/content/articles/images/<name>.png に書く。
set -euo pipefail
name="$1"; height="${2:-770}"
root="$(cd "$(dirname "$0")/.." && pwd -W)"
edge="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
out="$root/src/content/articles/images/$name.png"
profile="$(mktemp -d)"
rm -f "$out"
"$edge" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$profile" \
  --force-device-scale-factor=2 --window-size=1200,"$height" \
  --screenshot="$out" "file:///$root/figures/$name.html"
# Edge は終了後に PNG を書き終えることがあるので、ファイルの大きさが止まるまで待つ
prev=-1
for _ in $(seq 1 50); do
  size=$(stat -c %s "$out" 2>/dev/null || echo 0)
  [ "$size" -gt 0 ] && [ "$size" = "$prev" ] && break
  prev=$size; sleep 0.2
done
rm -rf "$profile"
echo "$out ($size bytes)"
