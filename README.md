# emberfall-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tululo12/emberfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tululo12/emberfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Emberfall Duel** — a sky-harbor card duel for desktop browsers. Chain
cards of the same suit to light the Ember Chain (+2, +4, +6 power…), break
through shields (or pierce them), freeze the rival's hand, and draft a new
card into your deck after every duel won. Three rivals stand between you
and the Lantern Queen: Pip the Ferryman, Captain Vesk, and the Queen
herself. Twenty cards across five suits — Ember, Tide, Grove, Storm, Sun —
each with a readable cost, power and rule. Play with mouse or keyboard
(1–7 to play a card, E to end turn).

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

The hand-in program copies `game/` and `screenshots/` to the output
directory and writes the judge dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
