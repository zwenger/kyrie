# Kyrie

Play it at https://zwenger.github.io/kyrie/

A browser-only dungeon crawl for one or two heroes, with the mouse or with phones as controllers, with the mechanics of the board game Mini Rogue and its own dark liturgical theme. The rules are written in [Blood](https://github.com/anomalyco/blood) and run as WebAssembly. There is no backend.

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the engine and the page into `dist/` |
| `npm run dev` | Serves `dist/` at http://localhost:4173/kyrie/ |
| `npm run test:engine` | Tests the rules |
| `npm run test:e2e` | Plays in a real Chrome, phones included |
| `npm run play -- --games 500` | Plays whole games without a browser and reports crashes, dead ends and results. Add `--pair` for two heroes and `--tower` for the other side of the board |
| `npm run play -- --seed 7 "start rogue normal"` | Prints the state after some commands |
| `npm run deploy` | Tests, builds and publishes to GitHub Pages |

- A game is its seed plus its commands, so any bug can be replayed. In the browser, `kyrie.gameLog()` returns both, `kyrie.log()` what happened, `kyrie.state()` the state and its legal `actions`, and `kyrie.play(action)` plays one.
- The `?` button or key opens the cheat sheet (`web/src/guide.js`): the game loop, the fight and every symbol. A test fails when a card shows a symbol it does not explain.
- `web/src/tutorial.js` is the playable tutorial: a real game with a fixed seed and the words for each step. A test fails when the engine no longer gives the throws that the words describe.
- `web/src/campaign.js` has the story of the campaign, its talents and its relics; `engine/campaign.blood` has the rules. The browser keeps the campaign apart from the ordinary game. Each chapter is a game of its own that starts with `campaign <class> <chapter> <points> <talents> <relics>`.
- `?seed=7` starts a repeatable game and leaves the saved one alone.
- All sound is written and played in code, only on the table: `web/src/score.js` holds the music of each mood and the background themes to choose from, `web/src/effects.js` the dice and the rooms, `web/src/synth.js` the instruments and `web/src/sound.js` the volumes and the clock. `kyrie.sound()` tells what is playing.
- Art is optional: see `web/assets/README.md`.
- `docs/RULES.md` has the rules of the original game, the Tower and the campaign included, and where they come from.
