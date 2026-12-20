---
title: "將棋軟體專案一覽"
date: 2026-12-21
description: "了解對弈、搜尋和訓練工具如何協作。"
---

## 對弈與觀戰

在瀏覽器中開啟[拉姆將棋](https://ramu-shogi.sh11235.com/)即可下將棋。[軟體關係圖](/zh-TW/shogi/)展示了引擎、對弈伺服器和其他軟體的關係。

## 引擎與訓練工具

[rshogi](https://github.com/SH11235/rshogi) 是以 Rust 撰寫的將棋引擎。它會搜尋局面，並使用 NNUE 進行評估。[tatara](https://github.com/SH11235/tatara) 用於訓練評估網路，訓練結果可在 [nnue-lab](https://nnue-lab.sh11235.com/t/sh11235) 查看。
