# Assets

`manifest.json` maps ids to files in this folder. An id without a file keeps its text-only look, so art can arrive one piece at a time.

```json
{ "images": { "armory": "armory.webp" }, "sounds": { "music": "chant.mp3" } }
```

- `npm run art` draws the images; see `art/STYLE.md`.
- Images: portrait 5:7, about 500x700, no text.
- Rooms: `armory`, `bat_cave`, `corridor`, `goblins`, `mushroom_cave`, `burrowers`, `cursed_guards`, `spikes`, `hunter`, `hermit`, `merchant`, `treasure`, `crow`, `shelter`, `shrine`, `pendulums`, `bonfire`, `trapped_treasure`, `maze`, `tomb`, `room_back`, `room_back_wide`, `exit`, `exit_wide`, `rewards`, `stances`.
- Bosses: `spider_queen`, `ghoul`, `cursed_dragon`, `kings_guard`, `og_remains`.
- Enemies: `giant_spider`, `goblin_warrior`, `undead_crossbowman`, `royal_guard`, `mutant_fly`, `burrowing_worm`, `dire_wolf`, `ancestor_spirit`, `giant_rat`, `skeleton_soldier`, `lesser_wyrm`, `cursed_guard`, `spirit`, `ghost`, `shade`, `wraith`.
- Characters: `priestess`, `rogue`, `mage`, `crusader`.
- Sounds: `music` loops during a game.
