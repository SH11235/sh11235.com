---
title: "将棋ソフトの全体像"
date: 2026-12-21
description: "対局・探索・学習の道具がどうつながるか。"
---

## 遊ぶ・観戦する

[ラム将棋](https://ramu-shogi.sh11235.com/) ではブラウザーから将棋を指せます。各ソフトが対局の中で何をしているかは「[RAMU の一手ができるまで](/shogi/)」で紹介しています。

## エンジンと学習

[rshogi](https://github.com/SH11235/rshogi) は Rust 製の将棋エンジンです。局面を探索し、NNUE を使って評価します。[tatara](https://github.com/SH11235/tatara) はその評価関数を学習する道具で、学習結果は [nnue-lab](https://nnue-lab.sh11235.com/t/sh11235) で見られます。
