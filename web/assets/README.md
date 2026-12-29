# Assets

`manifest.json` maps ids to files in this folder. An id without a file keeps its text-only look, so art can arrive one piece at a time.

```json
{ "images": { "armory": "armory.webp" } }
```

- `npm run art` draws the images; see `art/STYLE.md`.
- Scenes of the campaign: `scene_` and the chapter, such as `scene_2_1`; 1920x1080, no text, with the lower third dark.
- The end of the final boss: `death_*`, the layers of his death, and `altar_*`, the windows of the altarpiece. See `art/STYLE.md`.
- Other images: portrait 5:7, about 500x700, no text.
- Rooms: `armory`, `bat_cave`, `corridor`, `goblins`, `mushroom_cave`, `burrowers`, `cursed_guards`, `spikes`, `hunter`, `hermit`, `merchant`, `treasure`, `crow`, `shelter`, `shrine`, `pendulums`, `bonfire`, `trapped_treasure`, `maze`, `tomb`, `room_back`, `room_back_wide`, `exit`, `exit_wide`, `rewards`, `stances`.
- Bosses: `spider_queen`, `ghoul`, `cursed_dragon`, `kings_guard`, `og_remains`, `og_remains_open` (his second part).
- Enemies: `giant_spider`, `goblin_warrior`, `undead_crossbowman`, `royal_guard`, `mutant_fly`, `burrowing_worm`, `dire_wolf`, `ancestor_spirit`, `giant_rat`, `skeleton_soldier`, `lesser_wyrm`, `cursed_guard`, `spirit`, `ghost`, `shade`, `wraith`.
- Characters: `priestess`, `rogue`, `mage`, `crusader`.
