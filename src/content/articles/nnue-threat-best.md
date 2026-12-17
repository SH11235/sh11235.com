---
title: 将棋 NNUE の今のベスト（Threat 特徴つき LayerStacks）の構成と学習条件
date: 2026-12-17
description: 自作将棋エンジン rshogi の評価関数で、今いちばん強い Threat 特徴つき LayerStacks の構成と学習条件、2026 年 5 月からのレートの伸び
ogImage: /images/nnue-threat-best-og.png
draft: true
---
> 下書きの骨子です。数値は出典の文書から転記しており、各出典は HTML コメントに記しています。
> 公開前の必須条件: 本文を書き終えた後の再レビュー、TODO の解消、公開する起動引数の範囲の決定、出典の HTML コメントの削除 (ページのソースに残り、内部の名称やパスが見えるため)。

![2026 年 5 月の LayerStacks から現在のベストまでのレートの推移](./images/nnue-rating-progress-2026-f34d06fa.png)

現在の暫定ベストモデル (Threat 特徴付きの LayerStacks、1536 + Threat 512) は、2026 年 5 月の LayerStacks ([bullet-shogi](https://github.com/SH11235/bullet-shogi) で学習した 1536-15-32) から **+196.0 nElo** 伸びています。そのうち第7回世界将棋AI電竜戦のモデル (2304-15-64) までが **+106.5**、電竜戦のモデルから現在のベストまでが **+89.5** です。

以下、対局の結果は nElo (正規化 Elo) で示し、± は 95% 信頼区間です。

<!-- 出典: 5 月 → gated50b@1200 +83.9 ±15.2 (直接対決、固定 300k) = experiments/tatara/20260830-g50b1200-vs-v100-general-n300k.md
     gated50b@1200 → QAT 8bucket@1200 +1 ±15 (general、固定 300k) = rshogi/nnue_ledger.md の QAT 8bucket 節
     QAT 8bucket@1200 → x1@1200 −2 ±7 (general、10,000 局、固定 300k) = rshogi/20261102-dl-teacher-x1-milestone-eval/README.md カード 5
     x1@1200 → 2304@1200 +23.6 ±17.6 (Fischer 20+2.5 秒・8 thread、NPS 補正、750 pair で停止) = rshogi/20261105-ft2304-x1-1200-sprt/README.md
     2304@1200 → AdamW 600 +64.0 ±21.5 (生データで集計し直した値 +64.03) (固定 300k、1000 局) = rshogi/20261128-b5-sf-optimizer/README.md
     AdamW 600 → Ranger 600 +5.8 ±21.5 (生データで +5.75) (Ranger 600 から見た値、485-469-46) = rshogi/20261130-b1-ranger-onecycle/README.md「対局の結果 (12-04 18:02 完了)」
     Ranger 600 → RS-633 600 +19.7 ±22 (固定 300k、1000 局) = rshogi/20261209-screening-chain/README.md の 600 sb 節
     合計: 83.9+1−2 = 82.9 → +23.6 = 106.5 → +64.0 = 170.5 → +5.8 = 176.3 → +19.7 = 196.0 (+1 と −2 は小数が残っていないため整数のまま)
     ± は各対局の 95% 区間の二乗和の平方根 (対局どうしは独立と仮定): 2304@1200 まで ±29 (28.54)、RS-633 600 まで ±47 (47.15) -->

## Threat 特徴と PSQT: Stockfish の仕組みをそのまま持ち込んだ結果 (2026 年 4〜7 月)

Threat 特徴と PSQT は、どちらも Stockfish の NNUE で採用されている仕組みです。Threat 特徴は盤上の駒同士の利きの関係を NNUE の入力に加えるもので、PSQT は駒の位置ごとの値を出力に直接足す項です。

4 月から bullet-shogi と [tatara](https://github.com/SH11235/tatara) を使い、この 2 つを将棋に持ち込んで試しました。暫定の結論は「将棋にはそのまま持ち込めない」というものでした。Threat は深さを固定すると強いものの、NPS が大きく落ちて秒読みでは負けます。PSQT は精度が上がりませんでした。

<!-- nElo の小数は 2026-12-18 に対局の生データ (ms-a2 ~/perf/rshogi/runs/selfplay、ws development\rshogi\runs\selfplay、sh11235 ~/development/rshogi/runs/selfplay の pair-*.jsonl) を analyze_selfplay --sprt で集計し直した値。
     大駒から歩への利きの除外は note の −22 ±13 と異なり −23.5 ±12.8 (2,854 局、同じ run)。駒の FT の i8 は note の +4.7 と異なり +4.85。
     全幅の秒読み 1000ms (−57・−60・−45) は生データが ws の WSL にあり未集計のため整数のまま -->

### Threat を FT の全幅に入れると、秒読みで負ける

LayerStacks の FT の入力として、駒の特徴 (HalfKA_hm、73,305 次元) と Threat の特徴 (216,720 次元) を連結しました。Threat は FT の全幅に入ります。

Stockfish は Threat を導入した際、FT を 3072 から 1024 に縮めています。それに倣い、FT を 1536 から 768 まで縮めて試しました。いずれも 400 sb 学習し、当時のベストモデル (Threat なしの LayerStacks、FT 1536) と対局させています。

<!-- 出典: Stockfish commit 8e5392d7 (2025-11-11、SFNNv10 with Threat Inputs) で TransformedFeatureDimensionsBig 3072 → 1024。
     rshogi-notes rshogi/20260826-stockfish-knowledge-survey/threat-inputs-deep-dive.md §3 (threat 入力は入力層に容量を移すので L1 3072→1024 に縮めて成立) -->

表の値は Threat 側から見たものです。

| FT 幅 | 深さ 15 固定 | 秒読み 1000ms | NPS (相手比) |
|---|---|---|---|
| 768 | **+17.8 ±9.9** (4,702 局) | **−57 ±34** (400 局) | 0.687 |
| 1024 | **+32.7 ±13.9** (2,392 局) | **−60 ±34** (400 局) | 0.631 |
| 1536 | **+42.2 ±15.9** (1,830 局) | **−45 ±34** (399 局) | 0.554 |

深さを固定すると、どの幅でも Threat 付きが勝ちました。一方、秒読みではどの幅でも負けています。NPS が相手の 0.55〜0.69 倍まで落ち、深さ固定での優位を打ち消してしまうためです。

同じ FT 1024 で Threat の有無だけを変えると、深さ 15 固定で **+75.9 ±21.1** (1,045 局) でしたが、NPS は Threat なしの **0.553 倍**でした。学習速度も、GPU や FT の幅の違う計測で、Threat なしの 0.42〜0.46 倍に落ちます。

<!-- 出典: experiments/tatara/2026-07-05-threat-width-longrun.md §5「d15 等深さ SPRT vs ftfact-400」「byoyomi 1000ms」表 (FV_SCALE=28、1 thread/Hash256、ply32)、
     experiments/tatara/2026-06-23-threat-profile-reduction-nps-sweep.md「純 threat 軸」(d15、threat 視点 +75.86 ±21.08、333,205 / 602,405 = 0.553)、
     rshogi/20260703-threat-padding-measurement/README.md (学習 pos/s 比 3080 Ti 0.451 / 5090 0.420)、2026-07-05 doc §6 (1536 で 1.74M / 3.79M ≈ 0.46)、
     次元数 = tatara/20260619-threat-feature-set/decision.md。4 月の bullet-shogi の結果 = rshogi/20260912-oss-document-records/nnue-threat-retrospective.md。秒読みで負けた理由 = 2026-07-05 doc §5 (等深さの得が NPS の実時間ハンデに食われる)。
     注意: 当時の対局は FV_SCALE=28 で、後に誤りと訂正されている (rshogi/nnue_ledger.md)。記事では触れない (owner 2026-12-17) -->

### Threat の特徴の種類を間引いても、NPS は戻らない

NPS を取り戻すために、まず Threat の特徴の種類を間引く方法を試しました。これも Stockfish の NNUE で使われている手法です。Stockfish の Threat 特徴は、駒の種類の組み合わせの一部 (玉からの利き、玉への利きなど) を特徴に含めず、同じ種類の駒が互いに利いている場合は 1 つの特徴にまとめています。将棋でも同様に間引いて試した結果、いずれも採用できませんでした。

<!-- 出典: Stockfish src/nnue/features/full_threats.h の map (値が -1 の組み合わせは特徴にしない。攻め側が玉の行、受け側が玉の列はすべて -1)、
     full_threats.cpp init_threat_luts の semi_excluded (同じ種類の駒の組み合わせは片方の向きだけ特徴にする)。確認した commit d911805c (2026-11-25)。
     rshogi-notes threat-inputs-deep-dive.md (対称ペアは from<to 規則で 1 特徴に畳む) -->

値はいずれも、削る前のモデル (全部入り) と比べたものです。

| 削り方 | 元のモデル | 推論時に有効な特徴の数 | NPS | 全部入りとの対局 | 対局の条件 |
|---|---|---|---|---|---|
| 同じ種類の駒同士の組み合わせを除く | FT 1024 | −5.0% | +1.4% | +5.3 (互角) | 深さ 15 固定 |
| さらに大駒から歩への利きを除く | FT 1024 | −17.6% | +4.7% | **−23.5** | 深さ 15 固定 |
| 敵味方をまたぐ組み合わせだけを残す (次元 −56%) | FT 768・512 | 未計測 | +9〜13% | **−28〜−45** | 深さ 10 固定 |

NPS を左右するのは Threat の次元数 (テーブルの大きさ) ではなく、推論時に有効な特徴の数と、利きの列挙にかかる処理です。推論では有効な特徴 1 つにつき FT の重みを 1 行ずつ足し引きするため、処理量は有効な特徴の数に比例して増えます。種類を間引いても有効な特徴はあまり減らず、減らすと精度が落ちます。

それでも Threat は深さ固定では明らかに強いので、精度を落とさずに NPS を取り戻せれば採用できる見込みがありました。

<!-- 出典: experiments/tatara/2026-06-23-threat-profile-reduction-nps-sweep.md「Phase 1 結論」表 (active edge 27.79 / 26.40 / 22.89)。NPS の全部入り比 = 0.561 / 0.553 = 1.014、0.579 / 0.553 = 1.047)、
     experiments/tatara/2026-06-25-threat-nps-no-recovery-findings.md (NPS の ~40% が profile 非依存の列挙)、
     rshogi/20261121-threat-design-space/README.md「過去の削減の結果 (2026-04…)」(削り方 10: NPS +9〜13%、depth 10 で −28〜−45 Elo。NPS は立っている特徴の数で決まる) -->

### PSQT は精度が上がらない

400 sb 学習したモデル同士の対局を 2 回行い、1 回目は **−3.3 ±15.2** (2,000 局)、学習器を tatara に替えて同じ条件で学習し直した 2 回目は秒読み 1000ms で **−24.8 ±24.7** (759 局で中断) でした。学習の収束は速くなるものの最終的な棋力は上がらず、NPS が約 2% 落ちるため採用しませんでした。再実験はしていません。

<!-- 出典: experiments/bullet-shogi/20260512-v101_...md「自己対局結果」(v101 視点、持ち時間の記載なし)、
     experiments/tatara/20260523-layerstack-1536x16x32-psqt-material-400sb.md「SPRT」(psqt-material 視点)、
     experiments/bullet-shogi/20260517-summary.md v101 節 (最適化後の NPS 差 −1.93%) -->

## Threat を FT の一部の幅にだけ足す (2026 年 11 月)

11 月は、NPS を取り戻すために 2 つの取り組みを進めました。1 つは、削る対象を特徴の種類から FT の幅に変えることです。駒の FT は 1536 の幅のまま、Threat の特徴は FT の一部の幅 (部分幅) にだけ足します。もう 1 つは、rshogi のエンジン側で Threat の推論を高速化することです。この節の NPS 計測と対局は、いずれも高速化後のエンジンで行っています。

<!-- 出典: rshogi の Threat の推論の高速化 = #1425・#1429・#1430・#1431 (2026-11-08)、#1538・#1560 (11-17)、#1612・#1613・#1616 (〜11-21)。
     部分幅の net の読み込み = #1583 (11-19)。下の表の結果は 2026-11-23 時点 (rshogi/20261121-threat-design-space/README.md) -->

部分幅 512 では、ノード数固定で全幅と差のない精度を保ったまま、NPS が全幅の 1.18 倍になりました。60 秒 + 0.6 秒では全幅に対して **+60.8 ±21.5** です。

学習はいずれも 200 sb で、2304 の 3 構成を除き、両玉の段による 16 bucket を使っています。対局は 30 万ノード固定 (1 スレッド) と、60 秒 + 0.6 秒のフィッシャールール (4 スレッド) で、原則 1,000 局です (局数が異なるものは併記)。

Threat なしの FT 1536 との比較 (左の構成から見た値):

| 構成 | 30 万ノード固定 | 60 秒 + 0.6 秒 | 持ち時間制の対局中の NPS (Threat なし比) |
|---|---|---|---|
| 1536 + Threat 512 | **+90.3 ±21.5** | **+39.8 ±23.6** (834 局) | 0.79 |
| 1536 + Threat 全幅 (1536) | **+101.6 ±21.5** | **−19.2 ±30.5** (500 局) | 0.65 |

1536 + Threat 512 との比較 (左の構成から見た値):

| 構成 | 30 万ノード固定 | 60 秒 + 0.6 秒 | NPS (1536 + Threat 512 比) |
|---|---|---|---|
| 1536 + Threat 全幅 (1536) | +9.3 ±21.5 | **−60.8 ±21.5** | 0.85 |
| 1536 + Threat 768 | +5.4 ±21.5 | −15.3 ±21.5 | 0.96 |
| 1536 + Threat 256 | −9.0 ±21.5 | −7.1 ±21.5 | 1.04 |
| 1024 + Threat 512 | **−46.6 ±21.5** | 未計測 | — |
| 2304 + Threat 512 | +12.8 ±21.5 | **−54.5 ±31.8** (458 局) | 0.88 |
| 2304 + Threat 768 | **+35.1 ±21.5** | 未計測 | 0.88 |
| 2304 (Threat なし) | **−71.9 ±21.5** | **−42.3 ±21.5** | 1.10 |

60 秒 + 0.6 秒で、1536 + Threat 512 を誤差の範囲を超えて上回った構成はありません。

2304 の 3 行は 1536 と学習条件が異なります (電竜戦モデルの学習条件、進行度 8 bucket)。2304 (Threat なし) は、大会で使ったモデルそのものではなく、その学習 (1200 sb) の 200 sb 時点のモデルです。

FT をさらに広げた 6144 + Threat 3072 も試しました。どちらもヘッドを後述の DenseConcat にして比べたところ、1536 + Threat 512 に対して 30 万ノード固定で −22.4 ±30.5 (500 局)、NPS は 0.46 倍でした。

<!-- 出典: 上の表 = rshogi/20261121-threat-design-space/README.md「結果 (2026-11-23 06:16 時点…)」(部分幅 vs capdrop・全幅 vs capdrop・部分幅 vs 全幅。全幅の行の値は 部分幅 vs 全幅 の符号を反転)、
     NPS: 部分幅 0.79 (ms-a2)、全幅 0.65 (ms-a2、1.13M / 1.73M)、部分幅 / 全幅 = 2.44M / 2.06M = 1.18 → 全幅は 0.85。
     下の表 = rshogi/20261123-ls2304-threat-screening/README.md「結果」(A-t1536w768 / B-t1536w768、t256、1024、2304 t512・t768・plain)。
     2304 (Threat なし) = 大会の net の学習 run の 200 sb 時点の checkpoint (rshogi/20261123-ls2304-threat-screening/README.md「素の基準」。学習率は 1 sb ごとに 0.995 倍なので 200 sb だけ学習した run と同じ推移)。
     1024 の時間制 (−95 ±23) は最適化経路に乗らない engine で測ったため原文で撤回 → 未計測扱い。2304 + 512 の時間制は owner 判断で 458 局で停止。2304 + 768 の時間制は owner 判断で省略。
     2304 のレシピの損失から外す閾値は S3 で 32000、bignnue doc で 4144 と食い違う (未解決)。
     6144: rshogi/20261126-bignnue-screening/README.md「結果: 6144・Threat 3072…」 -->

## Threat に関係なく活かせる知見

### FT の次の層の出力をすべて活性化する (DenseConcat)

1536-15-64 と表記するモデルでは、FT の次の層の出力のうち 1 つを skip connection 専用にしており、その出力は活性化しません。tatara では、この構造を SplitSkip と呼んでいます。

これを、skip connection 専用の出力をなくし、すべての出力を活性化して使う構造 (1536-16-64) に変えました。最近の Stockfish と同じ形です。tatara では、この構造を DenseConcat と呼んでいます。

<!-- 出典: rshogi crates/rshogi-core/src/nnue/dense_concat.rs の propagate_from_l1 (skip = fc0[14] - fc0[15] を出力に足す)、docs/nnue-supported-architectures の DenseConcat 節。
     Stockfish と同じ形 = Stockfish e33bb26e (2026-07-03、SFNNv15) 以降の nnue_architecture.h (fc_0 の全出力を活性化し、skip_0 = fc_0_out[N-2] - fc_0_out[N-1] を出力に足す)。
     それより前は fc_0 の末尾 1 出力を skip 専用にしていた。層の大きさと量子化のシフト量は異なる (別エージェントで照合済み) -->

1536 + Threat 512 を 200 sb 学習し、SplitSkip と DenseConcat を比べました。検証局面での accuracy (モデルの出力の符号と実際の勝敗が一致した割合。引き分けは除く) はほぼ同じ (sb 128 で 0.7263 と 0.7269) で、NPS は DenseConcat の方が 2% 前後高かったため、DenseConcat を採用しました。対局でも、30 万ノード固定で **+20.2 ±21.5**、秒読み 1000ms で **+7.2 ±21.5** (どちらも 1,000 局) と、DenseConcat が負け越す結果は出ていません。

<!-- 出典: rshogi/20261126-densecat-1536t512/README.md の「結果: カード A」「カード B」「まとめ」「NPS」節。表記の数え方 (中央の数は shortcut を除いた fc_0 の活性化出力の数) は rshogi docs/build.md -->

### bucket の分け方

bucket の分け方は、進行度の重みを使う方法ではなく、盤面だけで一意に決まる方法に変えました (現在は両玉の段で分ける 16 bucket)。理由は 2 つあります。主な理由は、アプリで配布するときに、進行度の重みファイルも同梱することになる点が気になったことです。もう 1 つは、実験を重ねるうちに、進行度の重みを使わなくても精度が出る条件が見つかったことです。

tatara では、bucket の分け方を起動オプション (`--bucket-mode spec --bucket-spec`) で自由に指定できます。書き方は [tatara のドキュメント](https://github.com/SH11235/tatara/blob/7c24115e25fe0834dc9c9172ef2cfca8c2df32b0/docs/training-quickstart.ja.md#L119) にあります。

どの分け方がよいかは、手元の教師データの分布や学習条件によって変わるので、各々で微調整されるとよいと思います。

<!-- 出典: rshogi/20261118-board-count-buckets/README.md の 9-2・9-3・9-5 (進行度 8 bucket に一般 +12 ±11、4,000 局) -->

### 教師データの評価値を付け直すときは、評価値だけのファイルを持つ

教師データの評価値を別のモデルで付け直すとき、局面ごと書き出すと、同じ局面の教師データを重複して持つことになります。rshogi で評価値を付け直すツール `rescore_psv` では、`--out-scores` を付けると、付け直した評価値だけを別のファイル (1 局面 2 バイト、元の教師データと同じ順) に書き出せます。使い方は [rescore_psv のドキュメント](https://github.com/SH11235/rshogi/blob/d3d51139b4b8acd1b65ffe7a9bc45222e056b5f3/crates/tools/docs/rescore_psv.md#L378) にあります。tatara では、学習時に `--score-override` でこのファイルを指定すると、元の教師データの評価値を上書きして使えます。PSV は 1 局面 40 バイトなので、付け直しを 1 回増やしても、容量の増加は元の教師データの 5% で済みます。

<!-- 出典: rshogi crates/tools/docs/rescore_psv.md「評価値だけを書き出す」(--out-scores、d3d5113 で確認)、
     tatara docs/training-quickstart.ja.md「教師 pool のリスコア (score sidecar)」(--rescore-input / --rescore-output で little-endian i16 の <入力名>.scores.i16 を入力順に 1 record 1 score)、
     「score sidecar(--score-override)はレコード数で対応づける」。tatara 484a5a29 で確認。PSV 40 B/局面。
     owner の教師は第二ラベルを PSV の中に持つ dual-label PSV (--dual-label-psv gated) で、まとめのひな形からは外した (owner 2026-12-18) -->

### nnue-pytorch から取り込んだ条件を 200 sb で 1 つずつ試す

nnue-pytorch の学習条件から候補を選び、200 sb で 1 つずつ試しました。条件を 1 つ追加するたびに、追加前のモデルと 30 万ノード固定で対局させています。括弧内は、条件を追加した側から見た nElo と局数です。

採用した条件のうち、次の 2 つを紹介します。

- 駒の FT の重みを i8 に収める (**+4.9 ±21.5**、1,000 局)。重みが i8 に収まっていると、rshogi は駒の FT を int8 で保持して加算するため、NPS も上がります (1 スレッドで +4.8%)
- Threat の重みを i8 に収める (**+14.9 ±21.5**、1,000 局)

採用しなかった条件も載せておきます。

- 勝負の決まった局面を 3 割だけ残す (−5.6 ±15.2、2,000 局)
- 評価値と勝敗が食い違う局面を間引く (−10.8 ±15.2、2,000 局)
- FT の初期値の幅を駒と Threat で個別に設定する (−0.2 ±15.2、2,000 局)

<!-- FT の i8 の NPS = rshogi PR #1780 (2026-12-09、Zen 5・1 thread・search_only_ab、駒 FT が ±127 に収まる 1536 net で NPS +4.81%)。
     DenseConcat の accuracy = rshogi/20261126-densecat-1536t512/README.md「学習中の loss・accuracy」(floodgate 851,968 局面、sb 128 で 0.7263 → 0.7269。記録は sb 128 まで) -->
<!-- 出典: rshogi/20261209-screening-chain/README.md の「結果の一覧」「積み上げた合計」「600 sb」節 -->

### optimizer の選び方と学習率のスケジュール

それまでの学習では、optimizer に Ranger を使い、学習率を最初から最大値にして、1 sb ごとに一定の割合で少しずつ下げていました。

11 月に、当時の Stockfish の学習設定 ([vondele/nettest の threats.yaml](https://github.com/vondele/nettest/blob/3d0c03966d196f14765a2086899f076ff74d250b/threats.yaml#L83)) と同じ組み合わせを試しました。optimizer は AdamW で、学習率のスケジュールは one-cycle です。one-cycle では、学習率を最大値の 1/25 から始め、学習の最初の数% (下の表の 2 つでは 3〜5%) で最大値まで上げます。その後は、学習の終わりに向けて、最大値の 1/1000 以下まで下げていきます。

比較のために、optimizer は Ranger のまま、学習率のスケジュールだけを one-cycle に変えたモデルも学習しました。バッチサイズと 1 sb あたりのバッチ数は、普段設定している値 (65,536 × 6,104) のままにしました。どちらも学習量は 600 sb です。

| | AdamW (Stockfish の組み合わせ) | Ranger |
|---|---|---|
| 学習率 | one-cycle、最大 4e-4 | one-cycle、最大 8.75e-4 |
| バッチサイズ × 1 sb あたりのバッチ数 | 131,072 × 8,192 (最後の 40 sb は 65,536 × 16,384) | 65,536 × 6,104 |
| 1 sb あたりの局面数 | 約 10.7 億 | 約 4.0 億 |
| 600 sb の合計局面数 | 約 6400 億 | 約 2400 億 |
| 学習速度 (RTX 5090) | 4.16M 局面/秒 | 3.61M 局面/秒 |
| 1 sb あたりの学習時間 | 約 258 秒 | 約 111 秒 |
| 合計学習時間 | 約 45 時間 | 約 18.5 時間 |

2 つのモデルを 30 万ノード固定で対局させたところ、互角でした (**+5.8 ±21.5**、Ranger のモデルから見た値、1,000 局)。

AdamW の学習は Stockfish の設定に合わせて 1 sb あたりの局面数を多くしたため、同じ 600 sb で Ranger の 2.7 倍の局面を学習し、学習時間は 2.4 倍かかりました。Ranger の方は局面数が 4 割でも対局で互角だったため、現在のベストモデルも Ranger と one-cycle で学習しています。

なお、Stockfish の学習設定では、12 月に学習率のスケジュールが one-cycle から WSD (warmup-stable-decay) に変わっています ([12 月 13 日時点の threats.yaml](https://github.com/vondele/nettest/blob/9720c33a7a29c93a68f7bfaf80c7a00dd6308731/threats.yaml#L177))。最初の 5% で最大値まで上げたあとそのまま維持し、最後の 45% で下げる形です。


tatara では optimizer に RAdam (Ranger から Lookahead を除いた optimizer) も選べますが、学習速度を含めて Ranger と大差ありません。7 月に当時の構成 (1536-16-32、400 sb) で比べたところ、対局結果は **+1.7 ±15.2** (RAdam のモデルから見た値、2,000 局) で、学習速度もほぼ同じでした。

<!-- 出典: rshogi-notes experiments/tatara/20260716_optimizer_single_axis.md「optimizer の実体」「SPRT」(固定 300k nodes、1000 pair)、pos/s は同 doc の sweep の表 -->

第7回電竜戦で優勝した水匠は、学習器を tatara に切り替え、RAdam による短い学習で有望な構成を探し、構成を決めたあとは SGD + momentum で長く学習したと、作者のたややんさんが[動画](https://www.youtube.com/watch?v=YmtEuiGueZY)で話しています (同じ構成で前回大会のモデルに対して R +50)。

<!-- one-cycle の形: AdamW = warmup 5%、開始は最大の 1/25、最後は開始の 1/1000 (20261128-b5-sf-optimizer「条件」)。Ranger = 開始は最大の 1/25、最初の 20 sb (3.3%) で最大、600 sb で最大の 1/1000 まで cosine (20261130-b1-ranger-onecycle「条件」)。
     <!-- それまでの学習 = Ranger、学習率 8.75e-4 から sb ごとに 0.995 倍 (20261128-b5-sf-optimizer の「学習率の予定の比較」、20261130-b1-ranger-onecycle「ranger のまま学習率を one-cycle にした」)。
     出典: rshogi/20261128-b5-sf-optimizer/README.md「条件」「経過」(1 sb = 2^30 局面、QAT の前後 4.15〜4.16M pos/s)、
     rshogi/20261130-b1-ranger-onecycle/README.md「経過」(1 sb = 4 億局面、3.61M pos/s)「対局の結果 (12-04 18:02 完了)」。
     水匠の optimizer = owner から共有された動画のスライド「水匠の工夫① 評価関数」(学習手法の変更 1〜3、前回と同一アーキテクチャで R +50) -->

## まとめ

現在のベストモデルに採用した変更のうち、代表的なものは次の 3 つです。

- 部分幅の Threat の導入 (1536-15-64 に Threat 512 を足す)
- DenseConcat (1536-15-64 → 1536-16-64)
- FT の i8 化 (駒と Threat の重みを i8 に収める)

以下は、学習で使った [tatara](https://github.com/SH11235/tatara) の起動オプションのひな形です。
学習率のスケジュールは one-cycle で書いていますが、何が最適かはまだ確定していません。

```bash
args=(
  --data /path/to/teacher.psv --feature-set halfka-hm-merged
  --output /path/to/run_dir --net-id my-net
  --batches-per-superbatch 6104 --superbatches 600       # 600 sb (1 sb は 65,536 × 6,104 局面。6,104 は tatara の既定値)
  layerstack --layerstack-head dense-concat              # DenseConcat
  --ft-out 1536 --l1 16 --l2 64                          # 1536-16-64
  --bucket-mode spec --bucket-spec 'ownking:4/7+oppking:4/7'  # bucket の分け方 (例は KingRank9 と同じ分け方。お好みで)
  --threat-profile full --threat-width 512               # Threat の重みは FT の 1536 列のうち 512 列にだけ持たせる (部分幅)
  --batch-size 65536 --optimizer ranger                  # optimizer は Ranger
  --lr 8.75e-4 --lr-schedule one-cycle                   # 学習率は one-cycle、最大 8.75e-4 (教師データやバッチに合わせて調整)
  --lr-warmup-pct 0.0333333333                           # 最初の 3.3% (20 sb) で最大まで上げる
  --lr-div-factor 25 --lr-final-div-factor 40            # 開始は最大の 1/25、最後は最大の 1/1000
  --lr-total-steps 3662400                               # 更新回数の合計 (600 × 6,104)
  --wdl 0.0                                              # 勝敗を混ぜず、教師の評価値をそのまま学ぶ (知識蒸留)
  --win-rate-model                                       # 評価値を勝率に直して損失を比べる。指定しない場合より少し強く、エンジンの FV_SCALE は 24 が最適になる
  --qat dense
  --all-optim                                            # 精度を少し落として学習を速くする (FP16 と TF32)
  --ft-weight-clamp-i8 --ft-weight-decay 0.02            # 駒の FT の重みを i8 に収める (重みを小さく保つ weight decay と組で使う)
  --threat-weight-clamp-i8                               # Threat の重みを i8 に収める
  --test-data /path/to/validation.psv                    # 検証データ (例: 山岡さんが公開している floodgate の上位の棋譜の局面)
)
nnue-train "${args[@]}"
```


<!-- 出典: rshogi/20261209-screening-chain/launch_p600-rs633.json の command (tatara 8258380)。
     除いたもの: --skip-in-check、--ft-qa 255 --ft-weight-qat --ft-weight-qat-start-sb 10 (owner が意図的に伏せる)、--score-drop-abs 4144 (owner が伏せる)、
     マシン固有の --threads 16 --save-rate 20 --keep-checkpoints 3、パス。
     owner の指示で外したもの (2026-12-18): --ft-piece-lr-mult 0.25 --threat-lr-mult 0.5 (記事で扱わない)、--wrm-* の 5 つ、--init-* の 5 つ、--norm-loss --norm-loss-factor 1e-4 -->

## おわりに

素の LayerStacks のまま開発している方は、Threat 特徴を導入することで大きな棋力の向上が見込めます。

この記事の内容もまだ暫定の結論で、次のように実験する価値のあることが多く残っています。

- FT の大きさと、足す Threat 特徴の幅をどうするか
- Stockfish の NNUE の構造の進化のように、必要な特徴だけを残して削る
- それに合わせた探索部の改善

WCSC37 (第37回世界コンピュータ将棋選手権) までに、多くのチームがレーティングを少なくとも 100 くらい上げられる情報にはなったのではないでしょうか。

個人的には、電竜戦の前に PC の故障で教師データを失っていなければ、Threat 特徴のモデルが大会に間に合っていたはずで、それが悔やまれます。
