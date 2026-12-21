---
title: (参照用) 将棋ソフト開発 2026 年の振り返り
date: 2026-12-22
description: 振り返り記事の材料。本番の記事は shogi-dev-2026-retrospective で書く
draft: true
---

<!-- 参照用の下書き。正本は rshogi-notes/notes/20261222-shogi-dev-2026-retrospective.md (出典のコメントつき)。公開しない。 -->

<!--
たたき台: 2026 年の振り返り・自己紹介の記事。掲載先は sh11235.com /articles/ を想定 (要確認)
元: owner が Gemini に口頭で話した文字起こし (https://gemini.google.com/app/701caefc5bc2f9c1) と Gemini の清書。
本文の感想・温度感は owner の発言から取り、Claude は足していない。事実と数字は notes の過去記事で裏取りした。
動画の台本は別ファイル: 20261222-shogi-dev-2026-retrospective-video-script.md

== 発言と記録の食い違いの扱い (owner 2026-12-22: 記録の値に直す) ==
1. WCSC36 の順位: 発言「確か 5 位」→ 決勝リーグ 6 位 (notes/20260512-wcsc36.md)。
2. tatara の速さ: 3 つの学習器で同じ学習をした計測 (2026-07-14、RTX 3080 Ti、HalfKP 256x2-32-32、160 億局面) で、
   tatara 52 分 (--all-optim)・bullet-shogi 2 時間 24 分・nnue-pytorch 14 時間 34 分 = 約 16.7 倍
   (notes/20260716-tatara-public-data-standard-recipe.md、experiments/trainer-accuracy-baseline/20260714-halfkp256-standard-accuracy.md)。
   その後の tatara の HalfKP の伸びは v0.6.0 の backend の差し替えの +5.9% (v0.8.x の高速化は LayerStack 向け) なので、今は約 17〜18 倍の見込み。
   本文は 7 月の計測値 (約 17 倍) と、+5.9% を掛けた今の見込み (約 18 倍) で書いた。
   LayerStack は 2026-12-22 に sh11235 の RTX 3080 Ti で実測 (rshogi-notes tatara/20261222-layerstack-speed-vs-nnue-pytorch/findings.md、nnue-pytorch は nodchip fork の 2026-05-01 の版)。
3. RTX 5090: 発言「9〜10 月に購入」→ 6 月には tatara の高速化で使っていた
   (experiments/tatara/2026-06-20-threat-full-screening-alloptim-5090.md、tatara の記事 7/14 にも 5090 の速度)。購入日そのものは未確認。
4. bullet-shogi の速さ: 発言「3 倍、丸 1 日が 8 時間」→ tatara の記事の「nnue-pytorch より 2 倍程度 (環境や学習ターゲットによる)」。
5. PC の故障: 10/19 に停止 → 修理 → 10/23 に戻ったら HDD が無い → 再修理 → 10/29 に戻る、HDD は復旧不可。PCIe x4 は 12/04 の
   マザーボード交換まで (rshogi/20261023-*、rshogi/20261029-ws-gpu-pcie-x4-after-repair、notes/20261029-seagate-24tb-hdd-replacement.md)。
   owner: 修理は 3〜4 往復。「最後の 1 週間」は使わない。
6. vast.ai: 発言「延べ 100 台以上、同時 30 台くらい、数十万円」→ 監査ログで延べ 202 台・同時最大 65 台 (10/24〜11/15)。
   費用は Gmail の領収書 (前払いのチャージ) 30 通で計 $1,440 ($100×6、$200×1、$30×20、$25・$10・$5 各 1)、約 22 万円。
   9 月の SPSA でも vast を使っている (rshogi/20260908-vast-ai-spsa-production-tune) が、監査ログ・領収書とも 10/24 より前は無い。
7. Threat の記事: 発言「先月」→ 2026-12-17 公開。NPS: Threat なしの FT 1536 の 0.79 倍。電竜戦のモデルと同じ構成 (2304、Threat なし、
   200 sb の途中のモデル) は 1536 + Threat 512 の 1.10 倍なので、逆に見ると 1/1.10 ≈ 0.91 倍 (owner の記憶は 0.85〜0.87)。
8. FinnyTable で 4 月半ばに逆転: 「4 月半ば」の出典なし → WCSC36 の記事の「進行度ファイルを学習で作る構成で HalfKX 系より強くなった」で書き、
   X のポスト (2026-08-11、2087147275290337756) の「Stockfish の施策のうち Finny Tables が一番効いた」を添えた。
9. 「上位陣はほとんどやねうら王か技巧」: 「技巧」は文字起こしの誤りで、「やねうら王か dlshogi」で確定 (owner)。

== 追加候補 (owner が入れるか決める) ==
- ミニ PC: MINISFORUM MS-A2 (Ryzen 9 9955HX) を 2026-11-09 に購入。定跡・SPSA・対局評価の常駐用 (rshogi/20261109-home-cpu-node-purchase/decision.md)。
  公開済みの記事 (電竜戦・Threat・1 年) には出てこない。

== 文字起こしの読み替え (Gemini の補正の誤りを含む) ==
Node-Tipp / nodotips → nodchip さん、非水 → 氷彗、DL推論 / DL推奨 → DL水匠 (Gemini は「DL将棋」と読み替えていた)、
DL将棋 → dlshogi、MuZero → bullet、Cazenove / 双条 → 奏乗、ファニテーブル → Finny Tables、KataGo / Tatar / Tatatara → tatara、
バーストAI → vast.ai、R将棋 → rshogi、ブース → BOOTH、スレット → Threat、ぬえ → NNUE、
CUDA Oxides / キューダオキサイド → cuda-oxide (NVlabs。CUDA のラッパーではなく、Rust を PTX にコンパイルする rustc のバックエンド)
-->

<!-- TODO: タイトル案。検索性のため「将棋」を入れる。 -->

1 年ちょっと、個人で将棋 AI を開発しています。
年末なので、自己紹介を兼ねて今年やってきたことをまとめます。

- 将棋エンジン [rshogi](https://github.com/SH11235/rshogi) を Rust でゼロから自作
- WCSC36 (第36回世界コンピュータ将棋選手権) に「奏乗」チームの一員として参加し、**決勝リーグ 6 位**
- NNUE の学習器 [tatara](https://github.com/SH11235/tatara) を自作し、nnue-pytorch と比べて HalfKP で **約 18 倍**、LayerStack で **約 5〜8 倍** の速さに
- 第7回世界将棋AI電竜戦に「ラム将棋」で初参加し、**決勝リーグ 3 位**
- Threat 特徴つきの NNUE で、電竜戦のモデルから **+99.8 nElo**

## きっかけはアプリ作り

最初に興味を持ったのは将棋 AI ではなくアプリ作りで、Wasm でブラウザでもサクサク動く将棋アプリを作るぞ、というのが始まりでした。
駒を動かせるアプリができると指す相手が欲しくなり、対戦 AI としての将棋エンジンを作り始めました。
TypeScript の将棋ロジックから Rust のエンジンに移り、一度捨てて作り直した話は [rshogi 開発記 1](https://note.com/ramu_shogi_dev/n/n537cc1f86f55) に書きました。
アプリは 2026 年 1 月に [ラム将棋](https://note.com/ramu_shogi_dev/n/n561d42f4a5e4) として公開しています。

<!-- owner の発言 (2026-12-22) の動機に、開発記 1 (notes/20260503-make-and-remake.md) の経緯を足した。文言は owner が直す。 -->

![将棋 AI まわりのリポジトリの年表](./images/shogi-repos-timeline-2026-1f773f37.png)

rshogi のリポジトリは、そこから次のように変わってきました。

- 2025 年 5 月: リポジトリを作成。最初は Web アプリやデスクトップアプリのパッケージから
- 2025 年 7 月: Wasm の詰み探索、探索部、NNUE の評価を実装
- 2026 年 1 月: 教師データの加工や対局評価のツール群 (`crates/tools`) を追加
- 2026 年 4 月: CSA の対局サーバー
- 2026 年 5 月: v1.0.0 をリリース
- 2026 年 11 月: DL 系のエンジン
- 今: ツールは **95 個**、リリースは v1.16.0

<!-- 出典: rshogi の git log (初めの commit 2025-05-10、2025-06-16 に web/desktop/discord-bot などのパッケージ、2025-07-03 WASM の詰み探索、
     2025-07-13 探索部、2025-07-14 NNUE、crates/tools 2026-01-27、crates/rshogi-csa-server 2026-04-19、v1.0.0 タグ 2026-05-24、
     crates/rshogi-dl 2026-11-16)。ツールの数は crates/tools/src/bin の 1 ファイルの bin 89 個と、ディレクトリの bin 6 個 (2026-12-22 時点)。
     「1 年ちょっと」はリポジトリ作成から数えると 1 年 7 か月。冒頭の「1 年ちょっと」をどこから数えるか owner が決める。 -->

## 将棋エンジンをゼロから Rust で作る

評価関数 (AI) を作る前に、まずは将棋エンジンの探索部を作る必要がありました。
アルファベータ探索で、枝刈りをしながら効率的に指し手を決める部分です。

あとから知ったのですが、大会に出ている開発者の多くは、オープンソースの [やねうら王](https://github.com/yaneurao/YaneuraOu) を少しカスタマイズして出ているようで、上位陣もほとんどがやねうら王か [dlshogi](https://github.com/TadaoYamaoka/DeepLearningShogi) をベースにしていました。
そのまま使うのも選択肢だったと思いますが、最初はそういうことも知らず、自作で作るぞと決めていました。

言語は、勉強も兼ねて好きだった Rust にしました。
パフォーマンスも出るでしょうし、Wasm にビルドすればブラウザでも動かせます。
ブラウザで極限までパフォーマンスを求められるアプリを作るというのは、Rust と Wasm の面白いテーマじゃないかと思って始めました。

なかなか難航しましたが、やねうら王というお手本があったおかげで、ある程度の完成度のエンジンを作れました。
マルチスレッドの探索や置換表が正しく動くところまでのバグ取りは、特に難しいところでした。
やねうら王の探索木に近づけていった過程は [rshogi 開発記 2](https://note.com/ramu_shogi_dev/n/n76cdd71d0d6f) に書いています。

## 評価関数づくりと、実験速度の壁

エンジンができたら次は評価関数です。
開発の初めは、やねうら王のリポジトリで公開されている水匠5 を使ってデバッグや開発をしていました。

自分でも作ってみたいと思って最初に見たのが [nodchip さんのブログ](https://nodchip.hatenablog.com/) です。
ほぼ毎日読みながら、この実験をやってみよう、という試行錯誤をしていました。
ただ、学習に時間がかかるのと、教師データの用意が難しく、水匠5 を超えるどころか、まともに強い評価関数を作ることにも苦戦していました。

当時の標準は、Stockfish の公式学習ツール [nnue-pytorch](https://github.com/official-stockfish/nnue-pytorch) を nodchip さんが将棋向けに fork したものでした。
自分の GPU では 1 回の学習に数日かかり、実験速度がネックでした。
他にいい学習ツールがないか調べていて、チェスで比較的最近使われている [bullet](https://github.com/jw1912/bullet) を見つけました。
学習機のコアはそのまま使い、将棋用の特徴量と PSV 形式のデータローダを足す形で fork したのが [bullet-shogi](https://github.com/SH11235/bullet-shogi) です。

bullet は NNUE 専用に振り切った設計で、環境や学習ターゲットによりますが nnue-pytorch より 2 倍程度速く、実験が進むようになりました。

bullet-shogi は nodchip さんにも使っていただき、やねうらおさんによるフォーク [BulletOu](https://github.com/yaneurao/BulletOu) にもなりました。

## 奏乗チームと WCSC36

エンジンの作業が一段落した 2026 年 2 月、[ペンギンクミマヌさんのメンバー募集](https://note.com/shogikumimanu/n/n665bfe731a03) を見かけて、「奏乗 (そうじょう)」チームに入れてもらいました。
開発者のコミュニティに参加してみるのもいいかもしれない、と思ったのがきっかけです。
ちょうど WCSC36 に向けて仕上げをしているところで、開発者の登録は終わっていたので名前は出ていませんが、裏でいろいろやっていました。

- NNUE の学習はみなさん nnue-pytorch を使っていたので、bullet-shogi なら速いですよと紹介しつつ、DL水匠 で評価値を付け直した教師データ (知識蒸留) で NNUE の実験をしていました
- チームとはいえ、個人で持ってきた成果を発表し合う場だったので、実験結果をアップロードして全員で共有できる管理画面 **nnue-lab** を作りました
- 評価や教師データの加工に使うソフトが人によってまちまちだったので、必要なツールをパフォーマンスとクオリティを保ちつつ Rust で全部作りました ([ツール整備の記事](https://note.com/ramu_shogi_dev/n/n94323f1e7954))

当時、nodchip さんのブログで、トップ AI の[氷彗](https://saihyou.hatenadiary.jp/) が採用している NNUE のアーキテクチャ LayerStack の研究が公開され始めていました。
これを参考に、bullet-shogi で LayerStack を学習できるようにし、rshogi でも LayerStack が動くようにしていました。
最初は LayerStack を入れても従来の HalfKP・HalfKA 系の方が強かったのですが、nodchip さんがやっていた、進行度のファイルを別に学習で作ってバケット選択に使う構成を試したところ、HalfKX 系より強いモデルが作れるようになりました。
チームの大会用エンジン (やねうら王ベース) にも、この構成を実装しました。
チームでは 2026 年 4 月までの Stockfish の施策を将棋に持ち込み、効果があったものだけを採用していて、その中でいちばん効いたのは Finny Tables でした。
<!-- 出典: X のポスト https://x.com/ramu_shogi/status/2087147275290337756 (2026-08-11) -->

WCSC36 には LayerStack のモデルで臨み、結果は **決勝リーグ 6 位** でした (大会の感想は [WCSC36 の感想](https://note.com/ramu_shogi_dev/n/n6b294199a7db) に書きました)。
<!-- WCSC36 の感想 (2026-05-12) の要点で、この記事に入れていないもの: チームを抜けた理由として「4 月から本業が忙しくなった」とも書いている。
     燃え尽き (今回の発言) と合わせて書くかは owner。 -->

これで一旦、将棋 AI は満足かな、燃え尽きたかな、と思いながら、奏乗チームからはフェードアウトしました。

## cuda-oxide と自作の学習器 tatara

手元に残った実験をゆるゆるやって、この辺で終わるのかなと思っていた 2026 年 5 月、NVIDIA から [cuda-oxide](https://github.com/NVlabs/cuda-oxide) が公開されました。
Rust のソースコードを GPU のカーネルにコンパイルするもので、Rust で CUDA が書けます。

それまでは bullet や PyTorch といったチェスのトレーナーの表層だけをカスタマイズして使っていましたが、Rust で書けるなら自分でもある程度コードレビューできるのでは、と思って学習器を作り始めました。
目標は、WCSC36 で使った LayerStack と、従来の HalfKP・HalfKA などのアーキテクチャを学習できることです。

この頃には Claude Code も Codex もとても賢くなっていて、人間がいろいろ指摘しないと欲しいものは作れないものの、数日で LayerStack や HalfKX 系が一通り学習できるようになり、1 週間ほどで bullet-shogi 相当のモデルを tatara で学習できるようになりました。

<!-- 引用するポスト: 公開 https://x.com/ramu_shogi/status/2057949520714207260 (2026-05-23「bullet-shogi 比較で最大 2.1 倍速」)、
     1,000 万 pos/s 突破 https://x.com/ramu_shogi/status/2073008700483391654 (2026-07-03)。どちらを埋め込むかは owner。 -->

自前のリポジトリなので、コア部分も大胆にカスタマイズできます (するしかない)。
将棋エンジンでも SIMD を書いたり、ヒープの確保をなるべくしないようにしたりと、計測しては最適化する、をやってきました。
CUDA の知見は無いものの、要は計測してボトルネックを潰していく作業なので、コーディングエージェントの力を借りながらひたすら最適化を続けました。
実験が安定してきたところで GPU の部分は CUDA C++ で書き直し、今は cuda-oxide はデフォルトでは使っていません。

- 7 月の公開時点で、bullet-shogi の **2 倍以上** の速さ。HalfKP 256x2-32-32 で、RTX 3080 Ti なら **毎秒 1,000 万局面**、RTX 5090 なら **毎秒 1,340 万局面** ([tatara の記事](https://note.com/ramu_shogi_dev/n/n44fa570ac214))
- 7 月に、同じ GPU (RTX 3080 Ti) と同じデータで HalfKP 256x2-32-32 を 160 億局面学習して比べると、tatara **52 分**、bullet-shogi **2 時間 24 分**、nnue-pytorch **14 時間 34 分** で、nnue-pytorch の約 **17 倍** の速さでした ([tatara 標準レシピと学習結果](https://note.com/ramu_shogi_dev/n/ndb0d9f2f2187))。その後の tatara の高速化 (この構成では +5.9%) を掛けると、今は約 **18 倍** の見込みです
- 今主に使っている LayerStack (HalfKA_hm 1536x16x32、進行度 8 バケット) では、12 月に同じ GPU で測ると、nnue-pytorch は毎秒 **28.8 万局面**、tatara (--all-optim) は同じ batch 16,384 で **152 万局面** (約 **5.3 倍**)、tatara で普段使う batch 65,536 で **219 万局面** (約 **7.6 倍**) でした

学習の条件は [tatara 標準レシピと学習結果](https://note.com/ramu_shogi_dev/n/ndb0d9f2f2187)、教師データの加工の影響は [教師データの前処理の影響](https://note.com/ramu_shogi_dev/n/nb96e4014ee01) にまとめています。

LayerStack のような大きいモデルの学習が現実的な時間で終わるようになり、新しく将棋 AI 開発に入ってくる方の障壁はだいぶ下がったのではないかと思います。
第7回電竜戦では、決勝リーグの 10 チームのうち、ラム将棋を含めて **5 チーム** が参加者一覧の「使っているライブラリ」の欄に tatara を挙げていました。
<!-- 出典: notes/20261115-denryusen7.md「学習器 tatara」(参加者一覧 2026/11/15 22:53 更新版、お紅さん狸・水匠・NagiNagisa・Cyfamate・ラム将棋)。 -->

一度は燃え尽きたのですが、cuda-oxide が出たことで学習器を作り直すという火が付き、チューニングにハマり、LayerStack でどういう学習条件なら強くなるかという知見も溜まって、再燃しました。
実験をたくさん回すにはどうしてもグラフィックボードが必要なので、6 月 20 日に RTX 5090 を買い、tatara の高速化で活躍しました。
<!-- 出典: X のポスト https://x.com/ramu_shogi/status/2068029504396878009 (2026-06-20「ついに買っちゃった」。6/3 のポストで 5090 を検討) -->

少し古い世代の GPU (RTX 3080 Ti) と最新世代の GPU の両方があると、それぞれで出てくるボトルネックが違うので、全部ではないものの、ある程度汎用的に高速化できるようになりました。

## PC の故障と、第7回電竜戦

10 月、その PC が壊れました。
10 月 19 日に GPU が熱で止まり、修理に出しました。
戻ってきたら 24TB の HDD が無く、メーカーから戻ってきた回答は「壊れていて復旧できない」でした。
学習の条件を検討するには教師データの質が重要なので、教師データもいろいろ作って実験していたのですが、写しを取っていなかった教師データが無くなりました。
その後も冷却や接続の不具合で、修理は 3〜4 往復しました。
失った時間が多くて、辛かったです。
<!-- 出典: rshogi/20261023-ws-gpu-overheat-after-repair/README.md、rshogi/20261023-d-drive-loss-teacher-inventory/README.md、
     notes/20261029-seagate-24tb-hdd-replacement.md。PCIe が x4 で繋がっていたのは 12/04 のマザーボード交換まで。 -->

11 月には第7回電竜戦があり、初めて出るのか、出ないのか、と思いながら過ごしていて、半ば断念しようと思っていました。
それでも、修理から戻ってきた PC と、[vast.ai](https://vast.ai/) で借りた機械で、学習を回し、教師データを作り直しました。
10 月 24 日から大会の 11 月 15 日までに、vast.ai で借りた機械は延べ **202 台**、同時に借りていた台数はいちばん多いときで **65 台** でした。
チャージした額は **$1,440** (約 22 万円) です。

<!-- 出典: vast.ai の監査ログ (https://cloud.vast.ai/audit-logs/、2026-12-22 に API /api/v1/audit_logs/ で全 465 件を取得)。
     インスタンスの作成 (api.ask_PUT) 202 件・削除 (api.instance_DELETE) 202 件で、作成した 202 件の ID はすべて削除の ID と一致。
     作成はすべて 10/24〜11/15 (10 月 58 台、11 月 144 台)。同時の台数は作成 +1・削除 −1 を時刻順に足した最大で、11/14 22:12 JST に 65 台
     (日ごとの最大: 11/02〜11/11 は 4〜12 台、11/12 17、11/13 18、11/14 65、11/15 60)。
     金額は Gmail の Stripe の領収書 (Vast.ai Inc. receipt) 30 通の合計、1 ドル 150 円で換算。owner の記憶は「延べ 100 台以上、同時 30 台、数十万円」。
     このアカウントの監査ログは 10/24 から。9 月の SPSA (rshogi/20260908-vast-ai-spsa-production-tune) の分は含まれていない。 -->

そして大会で実は大事なのが定跡です。
定跡が要ることには気づいていたのですが、あまり意識しないようにしていました。
定跡は強い評価関数を作ってひたすら回すしかなく、その間に人間が介入できません。
実験をやりたいのに定跡の計算に CPU を使っていたらソフトウェア開発ができなくなるので、あまり気が乗っていませんでした。
しかし定跡をやらないといけないということで、お金と時間をかけて、教師データの復旧と付け焼き刃の定跡作りをしました。

本当に準備が間に合っていない状態で出ましたが、結果は次のとおりでした ([電竜戦の記事](https://sh11235.com/articles/denryusen7/))。

- 予選: **8 勝 5 敗 1 分**、8 位で決勝リーグへ
- 決勝リーグ: **10 勝 8 敗、3 位**

<!-- 出典: notes/20261115-denryusen7.md「結果」。URL は sh11235.com のファイル名 (公開済みの shogi-dev-first-year と同じ付け方)。 -->

エンジンは rshogi、学習器は tatara、評価関数は LayerStacks (HalfKA_hm、2304-15-64) で、CSA の通信部や評価ツールも含めて全部自作で臨みました。

## 大会の後: Threat 特徴つきの NNUE

大会が終わっても熱は下がらず、RTX 5090 もあってホットな状態が続いています。
12 月に、Threat 特徴つきの LayerStacks が今のベストだという記事を書きました ([Threat の記事](https://sh11235.com/articles/nnue-threat-layerstacks-2026-12/))。

Threat 特徴は Stockfish の NNUE で採用されている、盤上の駒同士の利きの関係を入力に加える仕組みです。
4 月から試していましたが、将棋にそのまま持ち込むと NPS が大きく落ちて、戦いになりませんでした。

- FT 1536 の全幅に Threat を入れると、NPS は相手の **0.554 倍**。深さ 15 固定では **+42.2 ±15.9 nElo** 勝つのに、秒読み 1000ms では **−45 ±34 nElo**
- 駒の FT は 1536 のまま、Threat は FT の一部の幅 (512) にだけ足すと、持ち時間制の対局中の NPS は Threat なしの **0.79 倍**。電竜戦のモデルと同じ構成 (FT 2304、Threat なし) と比べると約 **0.91 倍**
- 電竜戦のモデルは FT を 1536 から 2304 に広げる方向でしたが、FT は 1536 のまま Threat を載せる方が強い結果になりました
- この構成 (1536 + Threat 512) を 600 sb 学習したモデルは、電竜戦のモデル (2304) に対して **+99.8 ±21.5 nElo** (60 秒 + 0.6 秒のフィッシャールール、4 スレッド、1,000 局)

<!-- 出典: sh11235.com src/content/articles/nnue-threat-layerstacks-2026-12.md (2026-12-17)。
     0.91 倍は記事の表「2304 (Threat なし) の NPS が 1536 + Threat 512 の 1.10 倍」の逆数 (2304 は 200 sb の途中のモデル)。
     発言の「depth 9 で強いと分かっていた」は記事では「深さ 15 固定」。 -->

まだまだ実験しないといけないことはありますが、今の NNUE のベストの形もある程度見えてきました。

## DL 系のエンジン

NNUE 系を強くするには、知識蒸留に使う教師データを良くする必要があり、今いちばん使われているのは DL水匠 だと思います。
もっと良い教師データを作るには、もっと良い DL 系のモデルが要るということで、大会の後に DL 系にも着手しました。
従来の dlshogi でも使われている CNN と、話題になっているフル Transformer の 2 つのアーキテクチャを動かせるエンジンを作りました。

- CNN と探索部: dlshogi と同じモデル (DL水匠) を使い、RTX 5090・4 スレッド・秒読み 2 秒で 48 局対局して、互角以上の結果で、NPS も dlshogi より高い状態になりました
- まだマルチ GPU には対応していないのと、DL 系の対局の条件や大会に向けたチューニングはノウハウが無いので、これから学んでいくところです
- フル Transformer: 推論速度が DL水匠 と同じかそれ以上なら教師データの生成にも十分使えると考え、その速度が出る幅と層の数を決めて学習を回しています

<!-- 出典: rshogi/20261208-dl-engine-compare/findings.md (ws の RTX 5090、同じモデル DL水匠、ponder なし。2 回目 TreeMemoryMB=0 で互角以上・NPS も上)。
     局数・勝敗を数字で書くなら同 findings の 2 回目の表から取る。 -->

DL 系も NNUE 系も GPU を使うので、計算資源がいくらあっても足りません。
RTX 5090 が 100 台欲しいです。
この半年くらいは、家のブレーカーを何回も落としながら実験をしてきました。

## この 1 年で揃ったもの

将棋 AI 開発のスターターセットが一通り揃ったかなと思います。

- 将棋エンジン [rshogi](https://github.com/SH11235/rshogi): 公開されている中では、今の NNUE 系で最も強いと思っているアーキテクチャに対応しています
- rshogi のツール群: 知識蒸留、対局、教師データの前処理など、[95 個](https://github.com/SH11235/rshogi/tree/main/crates/tools)
- 学習器 [tatara](https://github.com/SH11235/tatara)
- 実験管理 [nnue-lab](https://nnue-lab.sh11235.com/): 一般公開していて、誰でも実験を登録・管理できます
- Web アプリ [ラム将棋](https://ramu-shogi.sh11235.com/): ブラウザで動く将棋の研究・解析アプリ (今の様子は別に紹介します)
- 開発ボード ラムデスク: 開発のチケット、作業している AI のセッション、定跡を読む機械をまとめて扱う自分用の道具です (別の記事で紹介します)

<!-- 出典: ramu-desk の git log。定跡の台の部分 (book-fleet) は 2026-11-16 (電竜戦の翌日) から、チケットのボードは 2026-12-01 に mysettings で始めて 12-06 に移した。2026-12-22 時点で 1,192 コミット、リポジトリは非公開。
     TODO (公開前): 別記事を書いたらリンクを貼る。 -->
<!-- TODO (公開前): ここにスクショ。ラム将棋は代表的な機能を 1〜2 枚 (解析の画面と対局の画面など)。
     ラムデスクは 1 枚。共有ボードの URL (Tailscale のホスト名) とチケット番号 (RS-…) が写らない範囲を選ぶか、ぼかす。 -->

<!-- 追加候補 (発言に無い成果。入れるかは owner):
     - Floodgate で瞬間レート 1 位 (notes/20260814-shogi-dev-one-year.md、X のポスト 2074244687691759627)
     - 自作の CSA 対局サーバー (Cloudflare Workers) とセルフ Floodgate (notes/note-rshogi-6-csa-server-rust-floodgate.md、1 年の記事「ラム将棋 / nnue-lab」)
     - nnue-lab の MCP 対応 (https://sh11235.com/articles/nnue-lab-developer-api/)
     - 全体像の記事 (https://sh11235.com/articles/shogi-project-map/、2026-12-21) へのリンク
-->

今の道具がどうつながっているかは [将棋ソフトの全体像](https://sh11235.com/articles/shogi-project-map/)、8 月時点の振り返りは [将棋ソフト開発 1 年](https://sh11235.com/articles/shogi-dev-first-year/) にあります。

来年は NNUE 系も DL 系も、もっと本格的に頑張っていきたいです。

## 応援のお願い

[GitHub Sponsors](https://github.com/sponsors/SH11235) での支援や、[BOOTH](https://sh11235.booth.pm/) で販売しているモデルの購入をしていただけると励みになります。
GitHub Sponsors の月 $10 の段では、公開を渋っていた実験の詳細を支援者向けに公開していきます。

- 実験の詳細や教師データの作り方などのメモは、支援者限定のリポジトリに Markdown で置きます
- 実験の結果は [nnue-lab](https://nnue-lab.sh11235.com/) で見られます。GitHub でログインすると、支援者向けの実験を閲覧できます
- いま動いている Threat 特徴の実験なども、結果が出たら追加していきます

<!-- 出典: nnue-lab の GitHub Sponsors の閲覧権限 (#266・#267、2026-12-18) とログイン画面の入口 (#283、2026-12-21)。
     TODO (公開前): 支援者のアカウントで nnue-lab にログインし、支援者向けの実験が見えることを確かめる。 -->

<!-- 出典: design/ramu-shogi/20261218-github-sponsors-setup/README.md ($4 = README に名前、$10 = 限定リポジトリ ramu-shogi/tatara-recipes)。
     中身の分け方は owner 2026-12-22: メモは限定リポジトリ、実験データは nnue-lab に experiment.json を上げて可視化。
     BOOTH: 電竜戦の評価関数・エンジン (RAMU DR7) と、Threat の 600 sb モデル。 -->

<!-- owner が書く: 締めの挨拶 -->
