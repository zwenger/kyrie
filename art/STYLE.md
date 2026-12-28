# Art direction

Kyrie looks like a place in a lost 16-bit devotional game: ornate, beautiful and wrong when you look closer. Blasphemous is the reference for mood and technique, never for content.

## What to take from the references

| Reference | Take | Leave |
| --- | --- | --- |
| Blasphemous still scenes | Large flat pixel clusters, few colours per material, one figure on black | Its hero and tall thorn-crowned helmet, bosses, names, logo, interface |
| Zurbarán, Ribera | One hard light, black ground, heavy cloth, old skin | Smooth oil blending |
| Goya, *A Procession of Flagellants* | Crowds as grotesque masses, faces half lost | Daylight |
| Seville's Holy Week | The weight of the floats, embroidered velvet, wax, anonymous crowds | Its Virgins, Christs, halos, brotherhoods and emblems |

## The faith: the Vigil

Kyrie has its own religion. Its people pray to a flame that must never go out and that nobody has seen. The body is tallow, the soul is a wick, and to suffer is to burn for the others. The devout become candles, slowly. Those who refuse are the heretics.

- Its signs: a hand cupped round a flame, a wick rising from the spine or the crown of the head, wax seals over mouths and eyes, coins pressed into flesh as offerings.
- Its holy figures are anonymous penitents, bald, wrapped or faceless. They are never a mother, a saviour, a saint or an angel.
- Never use: a veiled weeping woman, a mother and child, a crucified man, crosses, halos, a sacred heart, swords through the chest, rosaries, wings, a pope's or a nun's clothes. If a player can name the real figure, it is wrong.

## Rules

1. **Beauty first, horror second.** At first sight it is a splendid object, place or figure. The horror is in the detail: what holds it up, what it is made of, what it is doing. Rooms show architecture or an object, not a lone body.
2. **Readable at 150 px wide.** The silhouette alone tells the room apart.
3. **Palette.** The subject: soot `#120d10`, dark carved wood, tarnished gold `#c9a14a`, bone `#d8c9a8`, dried blood `#8e1b1b`. Behind it, a real place with depth in few pale, hazy colours: dusty rose and apricot dusk, or verdigris teal, or cold violet. Never an empty black background. Enemies may add one colour: sick green for poison, violet for curses, cold blue for spirits.
4. **Faith deforms the body.** Every picture has one impossible, literal punishment, treated as ornament: bodies as columns, faces in the carving, hands as candlesticks. In rooms it is small and discovered late. In enemies and bosses it is the figure itself, dressed in rich cloth and gold. Little blood.
5. **Kyrie's own sign is melted wax.** Something in every picture is sealed, drowned or joined by candle wax. It behaves like flesh: skin melts into it and it bleeds.
6. **The bottom fifth is dark and empty.** The game prints the name there.
7. No text, letters, frames, borders, interface or signatures.

Format: portrait 5:7, painted at 200x280 real pixels, scaled 4x without smoothing to 800x1120.

## Base prompt

Put the subject after it.

> 16-bit pixel art in the manner of a lavish 1990s side-scrolling game, crisp square pixels, visible pixel clusters, no anti-aliasing, no smooth gradients, about 48 colours. Portrait 5:7, seen straight from the side at eye level like a game scene. Andalusian Baroque and Mudejar architecture, extremely ornate carving, wrought iron, glazed tiles, faded splendour. Melancholic and beautiful at first sight, disturbing when looked at closely: human bodies are part of the ornament. The subject is dark carved wood and tarnished gold with a strong silhouette, lit by warm candlelight, against a hazy pale background with depth in dusty rose, apricot and verdigris teal. Melted candle wax is a recurring motif. The religion is invented and worships an unseen flame: no Virgin Mary, no Christ, no crosses, no halo, no angels, no recognisable real saint or symbol. The bottom fifth is dark, empty ground. No text, no letters, no border, no frame, no interface. Original design, not a character or object from any existing game. Subject:

## Subjects

`npm run art` writes the full prompts to `PROMPTS.md`, ready to paste. `npm run art -- --make 5` paints the next five missing images with the Antigravity CLI and adds them to the game.

### Rooms

| Id | Name | Subject |
| --- | --- | --- |
| `shrine` | Altar of Tallow | a tall free-standing altar like a miniature tower of stacked gilded balconies and tiny arched windows with light inside. On top burns a colossal half-melted candle, and centuries of its wax have flowed down over the balconies. Looked at closely, the columns of every balcony are thin carved penitents with bowed heads, some of them half swallowed by the wax and still reaching out. At the front, two large worn bronze hands are cupped to receive coins, with a row of small flames around them. It stands alone on a cracked tiled terrace at dusk, above the hazy towers of a sunken city. |
| `armory` | Armoury of the Fallen | a wall of dead warriors fused together into a weapon rack, their ribs and open hands gripping rusted swords and a halberd, molten wax sealing blade to bone. One arm holds a sword out to the viewer. |
| `bat_cave` | Vaulted Belfry | a cracked bronze bell whose clapper is a hanged bald penitent bound in rope, pale bats with almost human faces clinging to the rim and drinking the wax that drips from the feet. |
| `corridor` | Processional Way | a narrow vaulted corridor held up by living penitents built into the pillars, skin turned to stone and tallow, each with one burning candle growing from the crown of the head. One pillar is empty and its chains hang open. |
| `goblins` | Heretic Host | three crooked grey goblins crowded together, wearing the stretched skins of penitents as hoods, raising snuffed candelabra as clubs, black smoke in their mouths, teeth filed. |
| `mushroom_cave` | Weeping Undercroft | a kneeling petrified penitent split open by clusters of pale mushrooms that grow from the eyes, mouth and chest, milky spores and wax dripping into a dark pool. |
| `burrowers` | Vermin of the Crypt | a huge eyeless flesh-coloured worm with rings of human teeth bursting through a tomb floor, half-digested hands and candle stubs in its throat. |
| `cursed_guards` | Unhallowed Watch | a skeleton in rusted armour with a torn velvet cape, a cold violet flame burning inside its open ribcage, its jaw wired shut, a second smaller skull growing from the shoulder. |
| `spikes` | Bed of Thorns | a stone bed of tall iron thorns with a wax-pale penitent lying calmly on it, pierced through in many places, a small flame rising from every wound. |
| `hunter` | The Almoner | a huge hooded trader behind a butcher's table, his own forearm half carved among bread and cured meat, one violet flask beside it, only a wide smile visible under the hood. |
| `hermit` | The Anchorite | an ancient hermit bricked into a wall cell for so long that beard, skin and stone have grown together, only the face and one long root-like arm reaching out of the gap, a small pot over a flame. |
| `merchant` | Seller of Wicks | a smiling fat merchant whose open coat shows rows of red flasks hanging from hooks in his own skin, braided wicks pulled out of his fingertips, too many gold rings. |
| `treasure` | Gilded Ossuary | an open golden chest shaped like a ribcage, coins and small bones mixed inside like organs, two gilded skeletal hands holding it open. |
| `trapped_treasure` | Weeping Reliquary | a closed golden chest shaped like a huge severed head, eyelids riveted shut, wax and blood weeping from them, the lid line full of long teeth and a tongue slipping out between them. |
| `crow` | The Black Votary | a large crow perched on a bald skull whose crown is a burning candle, the crow wearing a tiny embroidered hood, a gold coin in its beak and a human eye held in one claw. |
| `shelter` | Pilgrim's Rest | a small tent made of stitched crimson skins between tombs, warm light inside, a staff with a hand carved from bone at its tip, an empty bowl, a dying candle on a skull. |
| `pendulums` | Swinging Braziers | three enormous bladed iron braziers on chains swinging through smoke, each cage holding a curled burning penitent, blood on the blade edges. |
| `bonfire` | Votive Flame | a high fire burning in a stone font, a ring of severed wax hands standing upright around it with every fingertip alight, calm faces forming in the flames. |
| `maze` | Cloister Without End | a cloister whose arches repeat into the dark and are made of enormous ribs, the floor scratched by fingernails, a tiny faceless figure far away holding a lantern. |
| `tomb` | Sealed Sepulchre | a stone sarcophagus with its lid pushed aside, red wax seals broken, a tangle of too many pale arms growing out of the gap, one of them cupping a small flame. |
| `room_back` |  | a closed iron-bound door seen from the front, perfectly symmetrical, covered from edge to edge with nailed wax faces, hands and eyes, a single round wax seal in the centre. |
| `exit` |  | a spiral stair going down into black water inside an enormous stone throat, teeth along the rim, one candle on the first step. |

### Bosses

| Id | Name | Subject |
| --- | --- | --- |
| `spider_queen` | Weaver of Shrouds | a monstrous spider whose abdomen is a swollen mass of bound penitents, her upper body a bald eyeless figure with eight thin human arms sewing her own skin into a shroud, green venom dripping from the needle. |
| `ghoul` | Devourer of Relics | an obese hunched ghoul stuffing a golden box of bones into a mouth that splits his whole belly, small hands and candle stubs between the teeth, a second starving face on his neck. |
| `cursed_dragon` | The Snuffed Wyrm | a wingless skeletal dragon bound in chains, dead candles melted all along its spine, strips of written skin hanging from its horns, violet fire leaking from its throat and the gaps in its ribs. |
| `kings_guard` | Warden of the Throne | a giant in black and gold armour that has been nailed onto his flesh, his axe grown into the bones of his arm, two red points inside a helm shaped like a cage around a burning head. |
| `og_remains` | The Incorrupt King | a gigantic dead king fused to his throne by centuries of wax, the crown grown out of the bone of his skull, his chest an open furnace with a red gem beating inside, dozens of servants melted into the base of the throne. |

### Enemies

| Id | Name | Subject |
| --- | --- | --- |
| `giant_spider` | Shroud Spinner | a pale giant spider with human fingers instead of legs, wrapping a burning candle and a struggling hand in silk. |
| `goblin_warrior` | Heretic Flagellant | a hunched goblin with a stolen skin hood, whipping its own open back with a scourge knotted with teeth, grinning. |
| `undead_crossbowman` | Risen Arbalist | a rotten corpse whose ribs and tendons have become the crossbow it aims, a green dripping bolt resting on its own spine. |
| `royal_guard` | Throne Halberdier | a tall guard in tarnished armour with no head, a sickly green flame above the collar, both hands nailed to a halberd dripping poison. |
| `mutant_fly` | Corpse Fly | a fly as big as a dog with a weeping human face between its compound eyes, crouched on a wax-covered body. |
| `burrowing_worm` | Grave Worm | a pale worm rising through broken tiles, its segments made of rings of clasped hands, a single wick burning in its mouth. |
| `dire_wolf` | Penance Hound | a starved skinned wolf wearing a spiked iron belt that bites into its flesh, wax pouring from its jaws, candle stubs along its spine. |
| `ancestor_spirit` | Forgotten Elder | a translucent cold blue elder whose face has been worn smooth like river stone, a long beard made of smoke, an unlit wick rising from the open skull. |
| `giant_rat` | Crypt Rat | a huge mangy rat with burning candles melted into its back, a cluster of smaller rats fused to its flank by wax, tails knotted. |
| `skeleton_soldier` | Bone Sexton | a skeleton with a grave shovel made from a thigh and a shoulder blade, a ring of finger bones for keys, grave soil pouring from its eye sockets. |
| `lesser_wyrm` | Lesser Wyrm | a thin serpent coiled round a tall half-melted candle, its skin split to show another set of ribs, violet eyes and a violet flame for a tongue. |
| `cursed_guard` | Accursed Sentinel | kneeling empty armour with violet smoke for a head, a wet beating heart left alone inside the open breastplate, its gauntlets welded to a sword. |
| `spirit` | Restless Soul | a faint cold blue bald figure with no mouth, holding a candle that burns downwards, its body unravelling into threads of wick. |
| `ghost` | Wailing Novice | a cold blue ghost of a shaven novice whose jaw has opened down to the chest, a dead candle standing in the throat, long wrung hands. |
| `shade` | Blinded Watcher | a tall thin shade with a strip of cloth nailed over the eyes, many open eyes in the palms of its raised hands, each one bleeding wax. |
| `wraith` | Hollow Candle | a walking figure of cracked wax, hollow, its front broken away to show a cold blue flame where the organs should be, the face sliding off. |

### Characters

| Id | Name | Subject |
| --- | --- | --- |
| `priestess` | Priestess | a stern shaven-headed woman in a heavy crimson mantle, a burning wick braided into the skin of her scalp, one hand of living wax cupping a flame, the other holding a spiked iron mace. Seen from the waist up. |
| `rogue` | Rogue | a lean hooded woman with a thin dagger, her lower face covered by a mask made of a stolen wax face, gold coins and small stolen fingers sewn inside her open cape. Seen from the waist up. |
| `mage` | Mage | an old man in a wide ragged hat, his arms burned black to the elbow, fingertips alight with a small red, blue and green flame, an eye sealed by wax. Seen from the waist up. |
| `crusader` | Crusader | a knight in a plain closed iron helm sealed shut with wax, a dented shield bearing a burned handprint, blood running from the joints of the armour, a small flame visible through the visor. Seen from the waist up. |
