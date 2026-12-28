# Art direction

Kyrie looks like the still scenes of a lost 16-bit devotional game: hand-placed pixels, lit like a Spanish Baroque painting. Blasphemous is the reference for mood and technique, never for content.

## What to take from the references

| Reference | Take | Leave |
| --- | --- | --- |
| Blasphemous still scenes | Large flat pixel clusters, few colours per material, one figure on black | Its hero and tall thorn-crowned helmet, bosses, names, logo, interface |
| Zurbarán, Ribera | One hard light, black ground, heavy cloth, old skin | Smooth oil blending |
| Goya, *A Procession of Flagellants* | Crowds as grotesque masses, faces half lost | Daylight |
| Seville's Holy Week | Embroidered velvet, silver sunburst halos, wax, carnations, wooden figures with glass tears | Real brotherhoods, emblems and named images |

## Rules

1. **One subject, one light.** The light is a candle, a window or a halo inside the scene. Everything else sinks into black.
2. **Readable at 150 px wide.** The silhouette alone tells the room apart.
3. **Palette.** Soot `#120d10`, stone `#3a3338`, verdigris steel `#4d6b66`, bone `#d8c9a8`, dried blood `#8e1b1b`, tarnished gold `#c9a14a`. Bright red only as a small accent. Only the paintings of enemies may add one colour: sick green for poison, violet for curses, cold blue for spirits.
4. **Sorrow before gore.** Wax, tears, thorns and rust carry the pain. No open wounds as the subject.
5. **Kyrie's own sign is melted wax.** Something in every picture is sealed, drowned or joined by candle wax. Enemies wear it like skin, holy things weep it.
6. **The bottom fifth is dark and empty.** The game prints the name there.
7. No text, letters, frames, borders, interface or signatures.

Format: portrait 5:7, painted at 200x280 real pixels, scaled 4x without smoothing to 800x1120.

## Base prompt

Put the subject after it.

> 16-bit pixel art illustration in the manner of a 1990s adventure game still scene, crisp square pixels, visible pixel clusters, no anti-aliasing, no gradients, about 32 colours. Portrait 5:7. Spanish Baroque tenebrism: one hard warm light, near-black background, heavy folds, austere and sorrowful. Palette of soot black, cold grey stone, verdigris steel, bone, dried-blood crimson and tarnished gold. Melted candle wax is present as a recurring motif. One clear subject with a strong silhouette, seen close. The bottom fifth is dark and empty. No text, no letters, no border, no frame, no interface. Original design, not a character from any existing game. Subject:

## Subjects

### Rooms

| Id | Name | Subject |
| --- | --- | --- |
| `shrine` | Altar of Sorrows | **Test image.** a wooden sorrowing woman in a black velvet mantle, glass tears, a silver sunburst halo of thin rays, on a tarnished gold altar flooded by hundreds of melted candles |
| `armory` | Armoury of the Fallen | swords and a halberd hung as offerings on a crypt wall, wax seals on their blades |
| `bat_cave` | Vaulted Belfry | a cracked bronze bell in the dark, bats hanging from its rim, cobwebs like lace |
| `corridor` | Processional Way | an endless vaulted corridor lined with candle bearers whose faces are hidden, one of them missing |
| `goblins` | Heretic Host | three crooked figures in torn penitent cloth raising stolen processional crosses as weapons |
| `mushroom_cave` | Weeping Undercroft | pale mushrooms growing out of kneeling stone saints, dripping |
| `burrowers` | Vermin of the Crypt | an eyeless worm with a ring of teeth breaking through a tomb floor |
| `cursed_guards` | Unhallowed Watch | a skeleton in rusted armour and a torn velvet cape, violet light inside the ribs |
| `spikes` | Bed of Thorns | iron thorns rising from a prayer bench, a rosary caught on one |
| `hunter` | The Almoner | a hooded man behind a table with bread, cured meat and one violet flask, his eyes in shadow |
| `hermit` | The Anchorite | an ancient hermit walled into a cell, only the face and one hand in the opening, a small pot on the fire |
| `merchant` | Seller of Indulgences | a smiling friar with too many rings offering sealed scrolls and red flasks |
| `treasure` | Gilded Ossuary | an open golden chest where coins and small bones are mixed |
| `trapped_treasure` | Weeping Reliquary | a closed golden reliquary shaped like a head, wax tears running from its eyes, teeth along the lid |
| `crow` | The Black Votary | a crow in a tiny embroidered mantle on a skull, holding a gold coin |
| `shelter` | Pilgrim's Rest | a torn crimson tent between tombs, a staff, a scallop shell, a dying candle |
| `pendulums` | Swinging Censers | huge silver censers with blade edges swinging through thick smoke |
| `bonfire` | Votive Flame | a fire burning in a stone font, wax hands offered around it |
| `maze` | Cloister Without End | a cloister whose arches repeat into the dark, one lit lantern far away |
| `tomb` | Sealed Sepulchre | a stone lid pushed aside, one gloved hand on the edge, red wax seals broken |
| `room_back` | | a closed church door covered in ex-votos, seen from the front, symmetrical |
| `exit` | | a spiral stair going down into black water, one candle on the first step |

### Bosses

| Id | Name | Subject |
| --- | --- | --- |
| `spider_queen` | Our Lady of Webs | a mourning lady whose mantle opens into spider legs, webs for lace, green tears |
| `ghoul` | Devourer of Relics | a swollen monk eating a reliquary, small bones in his beard |
| `cursed_dragon` | The Excommunicate Wyrm | a wingless dragon wrapped in chains and torn papal ribbons, violet fire in the throat |
| `kings_guard` | Warden of the Throne | a giant in processional armour, his axe chained to his wrist, two red points inside the helm |
| `og_remains` | The Incorrupt King | a dead king enthroned under a canopy, crown fused to the skull with wax, a red gem beating in the chest |

### Enemies

| Id | Name | Subject |
| --- | --- | --- |
| `giant_spider` | Shroud Spinner | a spider weaving a burial shroud around a candlestick |
| `goblin_warrior` | Heretic Flagellant | a hunched goblin with a stolen hood and a knotted scourge |
| `undead_crossbowman` | Risen Arbalist | a corpse with a crossbow made from an altar piece, green tipped bolt |
| `royal_guard` | Throne Halberdier | a tall guard in tarnished armour, poison dripping from the halberd |
| `mutant_fly` | Corpse Fly | a fly as big as a dog on a funeral wreath |
| `burrowing_worm` | Grave Worm | a pale worm rising through broken tiles |
| `dire_wolf` | Penance Hound | a starved wolf wearing a spiked penitent's belt |
| `ancestor_spirit` | Forgotten Abbot | a translucent abbot, blue, the face worn smooth |
| `giant_rat` | Crypt Rat | a huge rat with candle stubs melted on its back |
| `skeleton_soldier` | Bone Sexton | a skeleton with a grave shovel and a ring of keys |
| `lesser_wyrm` | Lesser Wyrm | a thin serpent coiled round a paschal candle, violet eyes |
| `cursed_guard` | Accursed Sentinel | empty armour kneeling, violet smoke for a head |
| `spirit` | Restless Soul | a faint blue child holding a candle that gives no light |
| `ghost` | Wailing Novice | a novice nun, mouth open too wide, blue |
| `shade` | Blinded Confessor | a priest behind a confessional screen, cloth over the eyes |
| `wraith` | Hollow Saint | a wooden saint statue walking, hollow, a cold light inside |

### Characters

| Id | Name | Subject |
| --- | --- | --- |
| `priestess` | Priestess | a stern woman with a mace, a crimson mantle and a sunburst comb in her hair |
| `rogue` | Rogue | a hooded woman, thin dagger, stolen gold ex-votos sewn inside her cape |
| `mage` | Mage | an old man with a wax-covered staff, the hands stained black, a wide hat |
| `crusader` | Crusader | a knight in a plain closed helm, a dented shield with a burned cross |
