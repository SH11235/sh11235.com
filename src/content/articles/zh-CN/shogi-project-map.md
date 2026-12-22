---
title: "将棋软件项目一览"
date: 2026-12-21
description: "了解对弈、搜索和训练工具如何协作。"
---

## 对弈与观战

在浏览器中打开[拉姆将棋](https://ramu-shogi.sh11235.com/)即可下将棋。《[RAMU 的一手是怎么来的](/zh-CN/shogi/)》介绍了各个软件在对局中的作用。

## 引擎与训练工具

[rshogi](https://github.com/SH11235/rshogi) 是用 Rust 编写的将棋引擎。它会搜索局面，并使用 NNUE 进行评估。[tatara](https://github.com/SH11235/tatara) 用于训练评估网络，训练结果可在 [nnue-lab](https://nnue-lab.sh11235.com/t/sh11235) 查看。
