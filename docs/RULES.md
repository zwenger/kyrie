# Mini Rogue rules

The rules that Kyrie must follow, in our own words, so that nobody has to look for the rulebook again. The numbers of each card live in `engine/cards.blood`, checked against the user's cards in `e2e/cards.test.mjs`. Spanish names are the ones printed in the user's edition.

**State:** the base game, two heroes, combat stances, the Tower and the campaign are in the engine.

## Sources

| Source | What it is for |
| --- | --- |
| [Tranjis rulebook, Spanish, 2022](https://www.tranjisgames.com/shop/trg-064min-mini-rogue-1053/document/33) | The user's edition, 28 pages. The only one with Spanish names and the whole campaign (pages 25 to 28) |
| [Nuts! booklet, English, 2025](https://www.nutspublishing.com/eshop/doc/minirogue/MR_Base_Booklet_Rules_EN.pdf) | The newest wording, which the engine follows. It has no campaign |
| [Rules v3.4.7, English](https://nastol.io/storage/games/files/mini_rogue_3/931650/Mini-Rogue-Base-rules-v3.4.7-en.pdf) | The campaign in English |
| [FAQ v1.1, English](https://www.nutspublishing.com/eshop/doc/minirogue/FAQ_MINI_ROGUE_EN_V1_1_A5.pdf) and [Spanish](https://www.nutspublishing.com/eshop/doc/minirogue/FAQ_MINI_ROGUE_ESP_V1_1_A5.pdf) | Official answers |
| Photos of the user's cards and boards | Card values, the Tower board and the campaign sheet |

These are protected works and this repository is public. Do not commit the files, their pictures or the text of the campaign story.

## The game

- 4 floors, 10 areas. An area is a 3 x 3 grid: 8 rooms and the exit. The hero enters at the top left and moves only right or down.
- Win by defeating the final boss, in the last area. Lose at 0 HP. With two heroes, one death loses the game.
- Limits: 20 HP, 4 armor, 4 food, 10 gold, 23 XP, 2 different potions, 1 item. XP beyond the maximum becomes HP.
- Level 2 starts at 6 XP and level 3 at 18. The level is the number of character dice, and it can go down.
- A resource that must be lost and is missing costs 1 HP per unit.

| Difficulty | Food | HP | Gold |
| --- | --- | --- | --- |
| Hard | -1 | -1 | |
| Harder | -1 | -2 | |
| Roguelike | -1 | -2 | -3 |

### A turn

1. **Prepare** (not in the first area): shuffle all the rooms, deal 8 face down, reveal the first. If the area has a boss seal, reveal the boss at the exit.
2. **Explore:** resolve the room, reveal the rooms to the right and below, move to one, and repeat until the exit. Then fight the boss, if there is one.
3. **Delve**, also after a boss: eat 1 food, or lose 3 HP without any; refresh the skills; go to the next area.

The final boss waits at the bottom of the boss pile, under 3 of the other 4 at random.

### Skill check

Roll every die of the pool: character dice, dungeon die, and the poison and curse dice if they apply. A 5 or 6 on any character die is a success. The dungeon die says which result of the room applies.

### Combat

1. A combat skill may be used, before the roll.
2. Roll the pool and apply curse and poison.
3. A 1 is a miss and deals nothing. A 6 is a critical hit: it may be rolled again and added, as many times as it shows 6. A miss cancels all that the die had added.
4. A feat rolls one die again, even a miss, for 1 XP or 2 HP. One feat per die. Weapons give free feats.
5. One offensive potion may be used per attack.
6. If the enemy still stands, the dungeon die decides its attack: 1 misses, 2 to 5 deals its damage minus the armor, 6 ignores the armor. Its effects apply only if the hero lost HP, except Ignore armor.

The final boss is two separate combats. Extra damage, poison and frost do not pass to the second, and the attack of the first is not suffered when it falls.

### Effects

| Effect | What it does |
| --- | --- |
| Curse | Adds the curse die. On its symbol, every character die gets -1, rerolls included |
| Poison | Adds the poison die. On its symbol, lose 1 HP, even if the enemy falls |
| Blindness | Rooms are revealed only on entering |
| Ignore armor | The armor does not reduce the damage |
| Weaken | Lose 1 XP |
| Regeneration | The enemy recovers HP, up to its initial value |
| Fall | Go to the area right below on the board, on the next floor. The present room becomes the first of the new area, already resolved. The boss of the floor left behind is out. No food is eaten and the skills are not refreshed. On the last floor and in the Tower there is no fall, but its damage still applies |

A blessing or a holy potion cures curse, poison and blindness together.

### Potions

Fire deals 7. Frost stops the enemy's attack this turn. Poison deals 4 in each attack phase. Healing gives 6 HP. Holy cures every effect. Perception passes a skill check, rolling only the dungeon die, or cures blindness. The first three only in an attack; the others at any time, also for the other hero.

### Rooms

| Kind | How it is resolved |
| --- | --- |
| Trap | Skill check: reward or harm by the dungeon die |
| Tomb, and others with ±1 | Skill check. On success the dungeon die may move by 1, never from 6 to 1 |
| Bonfire and other choices | The skills are refreshed at a bonfire. One option must be taken |
| Merchant | Buy and sell freely, or nothing |
| Treasure | Always 1 gold, or more if a monster or trap was resolved in this area. A skill check gives the rest |
| Shrine | Only the dungeon die. 1 gold paid before the roll adds 1 |
| Armory and crow | Items: only one is carried |
| Rewards card | 2 gold, and the dungeon die gives two options to choose from |
| Ghost card | A fight like any other |

Results apply from left to right: with a ghost and gold, the ghost comes first. The Rogue's skipped room counts as resolved.

### Two heroes

- They may go through different rooms, but move at the same time. In the same room, the leader goes first. The leader changes in each area.
- Together, an enemy uses its second HP value, and attacks each hero after that hero's attack. Alone, the first value. Both get the reward.
- After resolving a room together they may trade gold, food, armor, potions and the item.
- If one falls, both do, after the other resolves its room. They eat, refresh and delve together.

### Combat stances (optional)

Aggressive, balanced and defensive. Each combat starts balanced, and each attack may move one step. The defensive one gives 1 armor and has no misses or critical hits: a miss counts as 1.

## The Tower (La Torre), T22

The other side of the dungeon board. The rulebook calls it a different and slightly easier game. The goal, the final boss and the other rules are the same. Only two things change:

1. **There are no falls.** The hero stays in the area, and still suffers the damage printed next to the fall.
2. **The areas are grouped in another way**, so the enemies grow at other moments.

| Floor | The Dungeon (La Mazmorra) | Boss | The Tower (La Torre) | Boss |
| --- | --- | --- | --- | --- |
| 1 | Las Cloacas: 1, 2 | 2 | El Pórtico: 1, 2, 3 | 3 |
| 2 | El Calabozo: 3, 4 | 4 | Peldaños Resbaladizos: 4, 5, 6 | 5 |
| 3 | Las Catacumbas: 5, 6, 7 | 7 | Ascenso Escarpado: 7, 8 | 8 |
| 4 | La Fortaleza Hundida: 8, 9, 10 | 10 | Alturas Vertiginosas: 9, 10 | 10 |

**Decision (user, 2026-12-28):** the boss of floor 2 is met in area 5, as printed on the board, although area 6 is the last of the floor. No rulebook explains it. Area 6 has no boss.

## The campaign (Modo Campaña), T23

For one hero only, and always in Roguelike difficulty. A story of chapters, each with its own setup. A death restarts the chapter, unless the chapter says otherwise. Talents, relics and progress points are never lost.

### Chapters

| Chapter | Setup | What comes next |
| --- | --- | --- |
| 1 | Only story. The king sends the hero for the blood | Rogue or Crusader: 2.1. Mage or Priestess: 2.2 |
| 2.1 | Dungeon. Start with the poison and curse dice | Defeat the boss of floor 2: 3.3. Killed by that boss: 3.1 |
| 2.2 | Tower. The Cursed Dragon is the second boss. Start with the poison die (see below) | Defeat the dragon: 3.3. Killed by the dragon: 3.2 |
| 3.1 | Tower, without the Cursed Dragon. Gain Pilgrim's Flesh | Defeat the boss of floor 3. Rogue: 4.1. Crusader: 4.2 |
| 3.2 | Tower from floor 2, without the Cursed Dragon | Defeat the boss of floor 3. Mage: 4.1. Priestess: 4.2 |
| 3.3 | Tower from floor 2, without the Cursed Dragon. Gain Bone of Ernazar | Defeat the boss of floor 3. Rogue or Mage: 4.1. Priestess or Crusader: 4.2 |
| 4.1 | Dungeon. HP is 12 with Pilgrim's Flesh, or 10 without. +1 XP with Bone of Ernazar. Gain Eye of Constantine | Defeat the final boss: 5 |
| 4.2 | Dungeon. +1 XP with Bone of Ernazar. Gain Eye of Constantine | Defeat the final boss: 5 |
| 5 | Only story, and a choice | Wear the blood: 6.1. Take it to the king: 6.2 |
| 6.1 | Ending: the hero becomes the new final boss | |
| 6.2 | Ending: the king becomes a cruel god and imprisons the hero | |

### Progress points (Puntos de Progreso)

Earned at every death and at every chapter completed: 1 for each floor completed (a death on floor 3 gives 2) and 1 for each level above the first. They can be saved.

### Talents

Permanent and passive. Level 1 costs 1 point, level 2 costs 2 and level 3 costs 4. Each one needs the previous one of its branch. At most 2 of the 3 trees, and only one branch in each.

| Tree | Level 1 | Branch: level 2 | Branch: level 3 |
| --- | --- | --- | --- |
| Exploration | Ágil 1: once per area, reveal 1 room | Ágil 2: once per area, reveal 2 rooms | Intuición: once per area, swap 2 adjacent rooms |
| | | Vista Perfecta: a treasure is found with a 4, 5 or 6 | Carisma: potions and armor cost 2 gold less |
| Survival | Resistencia: without food when delving, lose only 1 HP | Caza: when looking for food, get 2 | Buena Salud: when resting, recover 4 HP |
| | | Perspicacia: in rooms with ±1, apply ±2 | Moral: one feat in a room with a skill check |
| Combat | Decisión 1: once per combat, a feat for 1 HP | Decisión 2: twice per combat, a feat for 1 HP | Maestría con la Espada: a miss counts as 3 |
| | | Robusto 1: a 6 of the enemy ignores only 2 armor | Robusto 2: a 6 of the enemy does not ignore the armor |

### Relics

They do not count as items. At most 2.

| Relic | What it does |
| --- | --- |
| Hueso de Ernazar (Bone of Ernazar) | +1 XP for each enemy defeated, bosses included |
| Carne del Peregrino (Pilgrim's Flesh) | Ignore the first point of damage of the traps |
| Ojo de Constantino (Eye of Constantine) | Once per room with a skill check, roll the dungeon die again |

### Decisions where the rules are silent

- **Chapter 2.2, the die:** the Spanish rulebook adds the poison die and the English one the curse die. Kyrie follows the Spanish one, the user's edition.
- **Starting on floor 2:** the game starts in area 4 with nothing more. The first boss of the pile is gone, as if floor 1 were behind.
- **A chapter that ends on floor 2 or 3** ends with that boss, after its reward. Nobody falls from that floor.
- **Resting and looking for food** are the options "Descansar" and "Buscar comida" of the bonfire.
- **Perspicacia** moves the die by 1 or by 2. **Moral** and the Eye work once per room, and the Flesh on every trap.
- **Points of a death:** the floors below the present one, also in a chapter that starts on floor 2.
- **The story:** the original text is protected. Kyrie has its own, with the same turns, and with the final boss as Malaquías.

## Out of scope

The expansions, such as Depths of Damnation (lore cards, bandit, cursed relic, more heroes). The user has not asked for them.
