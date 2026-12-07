# best-soccer-game-20261207-1600-entry

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Butss20/best-soccer-game-20261207-1600-entry/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Butss20/best-soccer-game-20261207-1600-entry/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Golden Boot Derby** — an original 2D top-down soccer game that plays
offline in a desktop browser from its own static files. Two teams of five —
the Golden Strikers in gold and the Azure Rovers in azure — play a two-minute
derby on a fully marked pitch, in front of a crowd that bounces and roars
when the ball crosses the line.

You control the ringed Striker (the game hands you the one nearest the ball):
move with WASD or the arrow keys, pass with Space or a click, shoot with J
or Shift-click, and sprint with Shift — sprinting drains stamina, so shape
the move instead of chasing the ball. Teammates hold their shape and offer
lanes, opponents press in pairs, and both goalkeepers track the ball and
rush out when it comes close. Passes travel to a leading receiver, shots
rise and drop, and the match ends at full time with the result and a
restart. Sounds — whistle, kick, crowd cheer — are synthesized live with
WebAudio; there are no audio files and no network requests anywhere.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `index.html`. The
game is plain HTML, CSS and ES modules under `game/` — no build step, no
dependencies.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` (Node 22+, stdlib only).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page that loads the game.
- `game/src/config.js` — pitch, teams, match length and tuning.
- `game/src/world.js` — teams, ball physics, goals, possession, clock.
- `game/src/input.js` — keyboard and mouse.
- `game/src/ai.js` — teammate shape, opponent pressing, goalkeepers.
- `game/src/shots.js` — passing, shooting and stamina.
- `game/src/render.js` — stands, crowd, pitch, goals, players, ball.
- `game/src/audio.js` — synthesized whistle, kick and crowd cheer.
- `game/src/ui.js` — scoreboard, clock, title, goal and full-time screens.
- `game/src/main.js` — the loop and the match states.
- `screenshots/` — four real renders of the game running in Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1q9chnpq&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
