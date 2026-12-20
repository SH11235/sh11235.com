---
title: "A map of the shogi projects"
date: 2026-12-21
description: "How the tools for play, search and training fit together."
---

## Play and spectate

Play in the browser with [Ramu Shogi](https://ramu-shogi.sh11235.com/). The [software map](/en/shogi/) shows how the engine, game server and other pieces fit together.

## The engine and its training tools

[rshogi](https://github.com/SH11235/rshogi) is a shogi engine written in Rust. It searches positions and evaluates them with NNUE. [tatara](https://github.com/SH11235/tatara) trains the evaluation network; training results are available on [nnue-lab](https://nnue-lab.sh11235.com/t/sh11235).
