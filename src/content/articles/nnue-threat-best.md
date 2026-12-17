---
title: 将棋 NNUE の今のベスト（Threat 特徴つき LayerStacks）の構成と学習条件
date: 2026-12-17
description: 自作将棋エンジン rshogi の評価関数で、今いちばん強い Threat 特徴つき LayerStacks の構成と学習条件、2026 年 5 月からのレートの伸び
draft: true
---

> 下書きの骨子です。数字は出典の doc から転記したもので、出典は HTML コメントに書いています。
> 公開前の必須条件: 本文を書いた後の第二レビュー、`（user: …）` と TODO の片付け、公開する起動引数の範囲の決定、出典の HTML コメントの削除 (ページのソースに残り、内部の名前やパスが見えるため)。

![2026 年 5 月の LayerStacks から今のベストまでのレートの推移](./images/nnue-rating-progress-2026-f655bb44.png)

- 今のベスト (Threat 特徴つきの LayerStacks、1536 + Threat 512) は、2026 年 5 月の LayerStacks (bullet-shogi で学習した 1536-15-32) から **+184 nElo** (対局の差をつないだ値、目安 ±48)
- そのうち第7回世界将棋AI電竜戦のモデル (2304-15-64) までが **+107**、電竜戦のモデルから今のベストまでが **+77**
- （user: 書いた動機・一言）

<!-- 出典: 5 月 → gated50b@1200 +83.9 ±15.2 (直接対決、固定 300k) = experiments/tatara/20260830-g50b1200-vs-v100-general-n300k.md
     gated50b@1200 → QAT 8bucket@1200 +1 ±15 (general、固定 300k) = rshogi/nnue_ledger.md の QAT 8bucket 節
     QAT 8bucket@1200 → x1@1200 −2 ±7 (general、10,000 局、固定 300k) = rshogi/20261102-dl-teacher-x1-milestone-eval/README.md カード 5
     x1@1200 → 2304@1200 +23.6 ±17.6 (Fischer 20+2.5 秒・8 thread、NPS 補正、750 pair で停止) = rshogi/20261105-ft2304-x1-1200-sprt/README.md
     2304@1200 → AdamW 600 +64 ±22 (固定 300k、1000 局) = rshogi/20261128-b5-sf-optimizer/README.md
     AdamW 600 → Ranger 600 −6 ±22 (AdamW 視点 +6) = rshogi/20261130-b1-ranger-onecycle/README.md
     Ranger 600 → RS-633 600 +19.7 ±22 (固定 300k、1000 局) = rshogi/20261209-screening-chain/README.md の 600 sb 節
     合計: 83.9+1−2 = 82.9 → +23.6 = 106.5 → +64 = 170.5 → −6 = 164.5 → +19.7 = 184.2
     ± は各対局の 95% 区間の二乗和の平方根 (対局どうしは独立と仮定): 2304@1200 まで ±28、RS-633 600 まで ±48 -->

## 共通条件 (対局の読み方)

- nElo、± は 95% 区間。1 ペア = 先後入れ替えの 2 局
- 主な対局条件: 固定 30 万 nodes・1 thread・やねうら王互角局面集の 32 手目から。同じエンジン同士で比べるので探索の改善は含まない
- 図の値は別々の対局をつないだもので、5 月のモデルとの直接対決ではない。FT を 1536 から 2304 に広げた区間だけ時間制 (Fischer 20+2.5 秒・8 thread)
- 固定 nodes では FT の幅が違う net どうしの NPS の差が消える。電竜戦のモデル (2304-15-64) と、その次の AdamW で学習した 1536 の net は、時間制 (Fischer 60+0.6 秒・4 thread、400 局) でも **+67 ±34** (AdamW の net から見た値) で、NPS は 2304 の方が **+8.2%** 高い
<!-- 出典: rshogi/20261202-b5-vs-2304-fisher/README.md -->

## 今のベストの構成

- 構造: LayerStacks 1536-16-64 (DenseConcat の head、FT は HalfKA_hm merged) + Threat 特徴を部分幅 512
- bucket: 両玉の段で分ける 16 bucket (`ownking:2/3/7+oppking:2/3/7`)。進行度の重みファイルを使わない
- 教師: DL水匠で評価値を付け直した教師 (入玉の行は fine-tune した DL水匠の値)
- 学習: Ranger・one-cycle、600 sb (約 2400 億局面、RTX 5090 で約 18.3 時間) + 4 つの条件 (下の節)
- 対局時: `FV_SCALE=14`。bucket は net のヘッダで決まるので `LS_BUCKET_MODE` などは渡さない
<!-- 出典: rshogi/nnue_ledger.md の「今のベスト」節、rshogi/20261120-bucket-3axes-engine/README.md (2 軸 16 bucket) -->

## 本体 (1 施策につき 1 節。並べ方は未定: 効果の大きい順か試した順か)

### 1. Threat 特徴を FT の一部の幅にだけ足す

- 条件: FT 1536・玉の段の 16 bucket・DL水匠で付け直した教師・200 sb。Threat なしの net (下の 3 の、張り付いた教師の値を外した net) に Threat を足す。部分幅 512 と全幅 (1536) の 2 つを学習した
- Threat なしとの比較: 部分幅 512 は固定 30 万 nodes で **nElo +90 ±22** (598 勝 366 敗 36 分、1,000 局)、60 秒 + 0.6 秒・4 thread で **nElo +40 ±24** (834 局)。全幅は固定 30 万 nodes で **nElo +102 ±22**、60 秒 + 0.6 秒・4 thread で **nElo −19 ±30** (500 局)
- 部分幅と全幅の直接対局: 固定 30 万 nodes で **nElo −9 ±22** (区別できない)、60 秒 + 0.6 秒・4 thread で部分幅が **nElo +61 ±22**
- NPS: 部分幅は全幅の **1.18 倍** (時間制の対局中、4 thread × 8 並列)。学習の速さは RTX 5090 で部分幅 3.32M pos/s・全幅 2.79M pos/s
- FT 2304 + Threat 512 / 768 もスクリーニングした。TODO: 結果を本文に入れるか決める (user)
<!-- 出典: rshogi/20261121-threat-design-space/README.md の「Threat の比較学習」節 (2026-11-22〜23)。
     対局ログの置き場と集計し直した値は同じ doc の「対局ログの置き場」(2026-12-17)。
     部分幅 vs capdrop の時間制は ws の分を 334 局で止めた 834 局の値。全幅 vs capdrop の時間制は ms-a2 の 500 局だけ (ws は 44 局で停止)
     2304 のスクリーニング = rshogi/20261123-ls2304-threat-screening/README.md -->

### 2. DenseConcat の head

- 中身: SplitSkip は FT の次の層の出力 16 のうち 1 つを skip connection にして活性化を通さない (表記は 1536-15-64)。DenseConcat は skip connection 専用の出力をなくし、16 出力すべてを活性化して出力層に渡す (表記は 1536-16-64)。skip connection は、最後の 2 出力の活性化前の差として残る
<!-- 出典: rshogi crates/rshogi-core/src/nnue/dense_concat.rs の propagate_from_l1 (skip = fc0[14] - fc0[15] を出力に足す)、docs/nnue-supported-architectures の DenseConcat 節 -->
- 条件: 1536 + Threat 512・200 sb。SplitSkip の head と DenseConcat の head を比べた (trainer は tatara `b13a632`)
- 固定 30 万 nodes で **nElo +20 ±22** (501 勝 446 敗 53 分、1,000 局)、秒読み 1000ms で **+7 ±22** (464 勝 444 敗 92 分、1,000 局)。どちらも区間は 0 をまたぐ
- NPS は +2% 前後。学習 loss はどの sb でも 2.3〜2.6% 低い
<!-- 出典: rshogi/20261126-densecat-1536t512/README.md の「結果: カード A」「カード B」「まとめ」「NPS」節。表記の数え方 (中央の数は shortcut を除いた fc_0 の活性化出力の数) は rshogi docs/build.md -->

### 3. bucket を玉の段で分ける・張り付いた教師の値を落とす

- 条件: FT 1536・DL水匠で付け直した教師・200 sb、固定 30 万 nodes。基準は同じ教師で学習した進行度 8 bucket の net
- 両玉の段の 4×4 = 16 bucket (`ownking:2/3/7+oppking:2/3/7`) は進行度 8 bucket に一般 **+12 ±11** (4,000 局)、入玉 +11 ±15 (2,000 局)
- 3×3 = 9 bucket (`ownking:2/3+oppking:2/3`) は一般 +2 ±11・入玉 −9 ±15。4×4 と 3×3 の直接対局は **−9 ±11** (4×4 から見た値) で区別できない
- 進行度の重みファイル (`progress.bin`) を使わず、盤面だけで決まる (決定的な bucket)
- 決定的なものに変えた理由は 2 つ
  - アプリで配布するときに、進行度の重みファイルを一緒に配布するのが気になった (主な理由)
  - 実験を重ねるうちに、進行度の重みを使わなくても精度が出る条件が見つかった
- どの bucket がよいかは、手元の教師データの分布や学習のレシピに合わせて各自で微調整するのがよい、くらいの位置づけ
- 教師の値が上限 4144 に張り付いた局面 (教師の約 17.5%) を損失から外す (`--score-drop-abs 4144`): 4×4 bucket の net に **+8 ±11** (4,000 局)。以後はこの 2 つを入れた net を基準にした
<!-- 出典: rshogi/20261118-board-count-buckets/README.md の 9-2・9-3・9-5、
     rshogi/20261119-1536-screening/plan.md (T2 を基準にした owner の決定 2026-11-19)、
     rshogi/20261119-1536-screening/capdrop/README.md -->

### 4. optimizer と学習率の予定

- Stockfish の optimizer の組 (AdamW・one-cycle 最大 4e-4、約 6400 億局面、約 45 時間) で 600 sb 学習した net が、電竜戦のモデルに **+64 ±22**
- Ranger・one-cycle で 600 sb 学習した net は、AdamW の net と互角 (**−6 ±22**、Ranger の net から見た値)。学習の局面は AdamW の net の約 4 割
<!-- 出典: rshogi/20261128-b5-sf-optimizer/README.md、rshogi/20261130-b1-ranger-onecycle/README.md -->

### 5. nnue-pytorch から取り込んだ条件を 200 sb で 1 本ずつ試す

- 採った 4 本: 駒の FT の重みを i8 に収める (**+4.7 ±22**)、Threat の重みを i8 に収める (**+15 ±22**)、王手の局面を除く (**+20 ±22**)、FT の倍率 255 と sb 10 からの QAT (**+4 ±15**)
- 採らなかった条件も数字ごと書く: FT の QAT 刻み 1/127 (−13 ±22)、勝負の決まった局面を 3 割だけ残す (−6 ±15)、評価値と勝敗が食い違う局面を間引く (−11 ±15)、FT の初期値の幅を駒と Threat で別に決める (−0.2 ±15)
- 4 本をまとめて入れると、Ranger・one-cycle の 200 sb の net より **+25 ±22**。600 sb にして、Ranger・one-cycle の 600 sb の net に **+19.7 ±22** (501 勝 446 敗 53 分)
- 採る線は試す前に決めた (事前登録)
<!-- 出典: rshogi/20261209-screening-chain/README.md の「結果の一覧」「積み上げた合計」「600 sb」節 -->

## 5 月 → 第7回世界将棋AI電竜戦の主な変更 (図の前半)

- 学習器を bullet-shogi から tatara へ移行 (6 月)。その後の半年弱、tatara の高速化と学習オプションの追加を重ねた
- tatara の高速化は [tatara の記事](https://note.com/ramu_shogi_dev/n/n44fa570ac214) に書いた (bullet-shogi の **2 倍以上**、2026-07 時点)
<!-- 出典: rshogi-notes notes/20260712-new-nnue-train-tool-tatara.md の冒頭。公開 URL は shogi-dev-first-year.md の「過去記事」のリンク -->
- 教師の入れ替え: 入玉の行に探索値 → 約 488 億局面に拡大 → DL水匠で評価値を付け直し
- 構造: 1536-15-32 → 1536-15-64 → 2304-15-64 (L2 32 → 64、FT 1536 → 2304)、QAT
- 詳しい内訳は過去の記事に任せる (user: 前半をどこまで書くか)

## まとめ (持ち帰れるレシピ)

- 構成と学習条件の一覧 (コードブロックで)
- TODO: 公開する起動引数の範囲を決める (user)

## おわりに

（user: 次にやること・感想）
