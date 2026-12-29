# Card art

Every card is drawn in code, in `art/draw`. `npm run art` draws them all and adds them to the game; `npm run art -- ghost` draws one. It needs Python 3 and Chrome.

## Rules

1. Keep the original card's name and subject. A crusader is a crusader, a worm is a worm. Someone who knows the game recognises every card.
2. Make a new drawing. Never copy the pose, layout or details of the original one.
3. Use flat shapes with no outlines. The left half is in light, the right half in shade.
4. Put one large subject in the centre, on a dark background of one colour, with a soft glow and light grain.
5. Leave the bottom fifth dark for the text.
6. Give each card one strange detail of its own, and do not repeat it on another card.
7. Fire and wax belong to the heroes. No monster uses them, except the final boss, whose fire is violet. A place uses fire only when the original card has it.
8. Show no crosses, crescents, Virgin Mary or other real religious images.

## Strange details in use

| Card | Detail |
| --- | --- |
| `crusader` | candles melted on the helm, fire for eyes |
| `priestess` | a flame over her open hand |
| `rogue` | the only candle that is out |
| `mage` | three flames: frost, fire and poison |
| `giant_spider` | a red skull on its back |
| `goblin_warrior` | a stolen crown, too big for it |
| `undead_crossbowman` | still carries the bolts that killed him |
| `royal_guard` | a gold mask with a fixed smile |
| `mutant_fly` | human teeth |
| `burrowing_worm` | an eye in its throat |
| `dire_wolf` | four eyes and a broken chain |
| `ancestor_spirit` | the night sky instead of a face |
| `giant_rat` | three tails tied in a knot |
| `skeleton_soldier` | a poppy grows from one eye |
| `lesser_wyrm` | open eyes along the hood |
| `cursed_guard` | holds its own helm; moths leave the collar |
| `spirit` | a sewn mouth, a patch and a button |
| `ghost` | a jaw that never closes |
| `shade` | eyes all over its body |
| `wraith` | a broken porcelain mask |
| `spider_queen` | a crown of fangs |
| `ghoul` | a second mouth in its belly |
| `cursed_dragon` | bare ribs with a violet light inside |
| `kings_guard` | swords left in its back |
| `og_remains` | a gem beats inside open ribs; violet fire, because he curses |
| `og_remains_open` | he opens his own chest; green venom, because he poisons |
| `armory` | the shield is split by a blow |
| `crow` | none: a plain crow |
| `bat_cave` | the big bat sleeps with one eye open |
| `spikes` | one boot, still standing |
| `pendulums` | a torn red scarf on the blade |
| `maze` | a red thread goes in, and it is cut |
| `treasure` | a black cat asleep on the gold |
| `trapped_treasure` | offers a coin on its tongue |
| `rewards` | the crown comes with its skull |
| `merchant` | four arms |
| `hunter` | the eyes of the wolf pelt are open |
| `hermit` | he looks out of his own crystal ball |
| `bonfire` | small spirits warm their hands |
| `corridor` | somebody waits at the far end |
| `mushroom_cave` | somebody lives in the tall one |
| `shelter` | the shadow inside has antlers |
| `shrine` | the ram's skull on the wall still looks at you |
| `tomb` | fingers under the lid, a rat in the skull |
| `exit` | every footprint goes down |
| `dungeon` | a pair of shoes left on the last step |
| `tower` | a rope of knotted sheets that was not long enough |

## The printed deck

The 32 cards in the original box, and the drawing each one uses. The back is `room_back`, and `exit` marks the way down; neither copies a printed card.

| Type | Drawings |
| --- | --- |
| Heroes (4) | `priestess`, `rogue`, `mage`, `crusader` |
| Bosses (5) | `spider_queen`, `ghoul`, `cursed_dragon`, `og_remains`, `kings_guard` |
| Monster (3) | `goblin_warrior`, `burrowing_worm`, `skeleton_soldier` |
| Ghost, with Rewards on its other side (1) | `ghost`, `rewards` |
| Trap (4) | `bat_cave`, `spikes`, `pendulums`, `maze` |
| Treasure (2) | `treasure`, `trapped_treasure` |
| Armory and Crow (2) | `armory`, `crow` |
| Merchant and Hunter (2) | `merchant`, `hunter` |
| Corridor, Damp Cave, Shelter, Altar and Tomb (5) | `corridor`, `mushroom_cave`, `shelter`, `shrine`, `tomb` |
| Hermit and Bonfire (2) | `hermit`, `bonfire` |
| Combat Stances, twice (2) | `stances` |

Each monster card and the ghost list four enemies, one per floor. The other 12 enemy drawings are not cards: they are portraits, shown only in the fight.


The final boss is one card with two drawings: `og_remains` for his first part and `og_remains_open` for the second. Violet is the colour of the curse in the whole game, and green the one of poison.

## Boards and campaign

`art/draw/boards.py` draws the other printed parts, with the words of the Spanish edition: `dungeon_board` and `tower_board` (the two sides of the dungeon board), `hero_board` and `campaign_sheet`. The scenes `dungeon` and `tower` also exist on their own. The boards use the symbols in `web/src/icons.js`, so a symbol changes everywhere at once.

`art/draw/emblems.py` draws the 15 talents, the 3 relics, the blood of the final boss and the progress point as SVG files: a pale emblem on a notched tile, teal for exploration, orange for survival, red for combat and purple for relics. Each keeps the printed subject. `insight` has a full moon behind a cat, because of rule 8. It also draws the eight hero skills (`skill_*`), shown on the buttons of the hero panel.

On the Tower the boss seal of floor 2 is on area 5, as printed, although area 6 is the last one of the floor.

The game does not show the boards as printed. A screen needs no grid of numbers to move a cube on, so `web/src/status.js` turns them into live gauges: the ten areas in the header, the hero board as parchment with bars and symbols, and the enemy's bar. `dungeon` is the background of the start screen. The Tower and the campaign are drawn but cannot be played yet.

## The scenes of the campaign

`art/draw/scenes.py` draws one large scene for each page of the story, both endings included: `scene_1` to `scene_6_2`, 1920x1080. The table shows it over the whole screen with the story on top, and a phone shows it above the words.

- Draw the moment that the text tells, with one huge subject and the hero small in front of it.
- Keep the subject in the upper two thirds and in the middle. The words cover the lower third, a phone cuts the bottom and the sides, and the buttons of the table cover the top corners.
- The hero has a dark blue hood and no face, so the scene fits the four classes. Rules 2, 3, 6 and 8 apply here too. Fire is free, because the text sets it.

| Scene | Moment |
| --- | --- |
| `scene_1` | The king gives his order among candles |
| `scene_2_1` | The hero lies in the sewer, over the monster |
| `scene_2_2` | The Tower with thorns, in the swamp |
| `scene_3_1` | The old man points at the Tower |
| `scene_3_2` | The stake, with wings of fire |
| `scene_3_3` | The woman with the patch heals the hero |
| `scene_4_1` | The Eye opens |
| `scene_4_2` | The way out to the snow, with the voice behind |
| `scene_5` | The Blood is raised and Malaquías breaks |
| `scene_6_1` | Ending: the hero wears the Blood |
| `scene_6_2` | Ending: the king with the Blood and the Eye |

## The end of the final boss

`art/draw/victory.py` draws two things, in the frame of the scenes.

- **His death** (`death_*`): loose layers with nothing behind them. `web/src/death.js` moves them, cuts the body in pieces and paints the fires, the cracks and the dust. The hall is drawn three times, lit in violet, green and red.
- **The altarpiece** (`altar_*`): a wall with five windows of stained glass. `web/src/altar.js` puts each window in its place, so its positions are in both files. There is one middle window for each hero and for each couple, with the names in alphabetical order.

Glass is the only place where drawings have outlines: a line of lead around each piece. A golden die, seen from a corner, stands behind each head, because of rule 8. Files with a transparent background are webp.

## Die results

Ten cards name what the dungeon die turns up, such as Brambles, Web or Bats. Each name has a drawing in `art/draw/outcomes.py`, in the colour of its card, shown while the result is on the table. `OUTCOMES` in `web/src/words.js` links the die to the drawing. There are 41 results; five use the drawing of their card: `bat_cave`, `spikes`, `pendulums`, `maze` and `corridor`. Treasures and rewards have no named results.

## The printed frame

`web/src/card.js` prints the frame around each drawing, as on the original card: a wax seal with the kind of card, a torn banner with the title, the requirements to the right of the title, and a parchment table. `web/src/icons.js` holds the seals and icons. The card lies on its side, with the table to the right of the drawing, so that three rows fit a screen with readable text. The gold row is the current floor or the die just rolled. On narrow screens only the seal, the title and the drawing remain, and the words appear on demand.

The back and the way down have no table, so they also have a wide drawing, `room_back_wide` and `exit_wide`, that fills the whole card.

The banner covers the top 113 units of a drawing on the board, so nothing important goes there. In `hermit` and `bonfire` each band is level with its option in the table.

The player reads Spanish, with the titles printed in the Spanish edition. All of it is in `web/src/words.js`, `web/src/card.js`, `web/src/view.js` and the two HTML pages.
