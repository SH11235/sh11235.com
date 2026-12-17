#!/usr/bin/env bash
# 記事の図の HTML を PNG にする: figures/render.sh <name> [height]
# figures/<name>.html を描画し、src/content/articles/images/<name>-<中身のハッシュ>.png に書いて、
# 記事の参照をその名前に差し替える。開発サーバーは画像を長くキャッシュさせるので、
# 同じ名前で上書きするとプレビューに古い図が残る。
set -euo pipefail
name="$1"; height="${2:-770}"
root="$(cd "$(dirname "$0")/.." && pwd -W)"
images="$root/src/content/articles/images"
edge="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
tmp="$(mktemp -d)"
out="$tmp/$name.png"
"$edge" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$tmp/profile" \
  --force-device-scale-factor=2 --window-size=1200,"$height" \
  --screenshot="$out" "file:///$root/figures/$name.html"
# Edge は終了後に PNG を書き終えることがあるので、ファイルの大きさが止まるまで待つ
prev=-1; size=0
for _ in $(seq 1 50); do
  size=$(stat -c %s "$out" 2>/dev/null || echo 0)
  [ "$size" -gt 0 ] && [ "$size" = "$prev" ] && break
  prev=$size; sleep 0.2
done
[ "$size" -gt 0 ] || { echo "PNG が書かれなかった: $out" >&2; exit 1; }
hash=$(sha256sum "$out" | cut -c1-8)
final="$name-$hash.png"
rm -f "$images/$name.png" "$images/$name"-????????.png
cp "$out" "$images/$final"
rm -rf "$tmp"
grep -lE "images/$name(-[0-9a-f]{8})?\.png" "$root"/src/content/articles/*.md | while read -r md; do
  sed -i -E "s#images/$name(-[0-9a-f]{8})?\.png#images/$final#g" "$md"
done
echo "$images/$final ($size bytes)"
grep -ln "images/$final" "$root"/src/content/articles/*.md
