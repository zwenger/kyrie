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
- Never use: a veiled weeping woman, a mother and child, a crucified man, crosses, crescents, halos, a sacred heart, swords through the chest, rosaries, wings, a pope's or a nun's clothes. If a player can name the real figure, it is wrong.

## Miracles

Every figure is one sentence: somebody prayed for something, and the flame granted it too literally. That sentence is the whole picture. If the card needs a list of props to be interesting, it has no idea yet.

- Almoner: he prayed that nobody would go hungry, and his belly became a bread oven.
- Seller of Wicks: he prayed never to lose what he earned, and his gold grew into him. He can no longer walk, so his debtors carry him.
- Anchorite: he prayed for silence, and his cell grew out of his back. He carries it like a tower.
- Priestess: she swore to keep the flame, and it lives in her mouth. She never speaks. The light shows through her cheeks.
- Rogue: she stole the faces of the dead and can no longer find her own.
- Mage: he asked to read everything, and his eyes moved to the pages of his book.
- Crusader: he failed to guard a door, and it grew from his arm as a shield.

## Rules


1. **Beauty first, horror second.** At first sight it is a splendid object, place or figure. The horror is in the detail: what holds it up, what it is made of, what it is doing. Rooms show architecture or an object, not a lone body.
2. **Readable at 150 px wide.** The silhouette alone tells the room apart.
3. **Palette.** The subject: soot `#120d10`, dark carved wood, tarnished gold `#c9a14a`, bone `#d8c9a8`, dried blood `#8e1b1b`. Behind it, a real place with depth in few pale, hazy colours: dusty rose and apricot dusk, or verdigris teal, or cold violet. Never an empty black background. Enemies may add one colour: sick green for poison, violet for curses, cold blue for spirits.
4. **Faith deforms the body.** Every picture has one impossible, literal punishment, treated as ornament: bodies as columns, faces in the carving, hands as candlesticks. In rooms it is small and discovered late. In enemies and bosses it is the figure itself, dressed in rich cloth and gold. Little blood.
5. **One idea, richly made.** One figure or object and at most three props, but worked like an altarpiece: embroidery, carving, worn gilding, old skin. Bare and flat is as wrong as cluttered. Figures are still, solemn and in pain, facing the viewer or in strict profile. They never smirk, threaten or pose. Wax appears only when it is part of the idea. No hooded face in shadow, no glowing eyes, no hanging clutter, no gore as a joke.
6. **Three planes and one light.** A hazy place in one or two hues, the subject, and an almost black foreground. The light comes from the miracle itself, and the rest of the figure falls into cold shadow.
7. **The bottom fifth is dark and empty.** The game prints the name there.
8. No text, letters, frames, borders, interface or signatures.

Format: portrait 5:7, painted at 200x280 real pixels, scaled 4x without smoothing to 800x1120.

## Base prompt

Put the subject after it.

> 16-bit pixel art in the manner of a solemn, lavish 2D side-scrolling game, crisp visible square pixels, clean pixel clusters, hard-edged shadows, about 40 colours, no smooth gradients. Portrait 5:7, frontal view at eye level. One monumental subject that fills most of the frame, still, solemn and suffering, like a polychrome wooden Baroque figure carried in a procession, worked in rich detail: gold embroidery, carved and worn gilding, glazed tiles, old weathered skin. Dramatic light comes only from the subject itself, warm against cold teal and violet shadows. Behind it, a hazy Andalusian Baroque place with real depth in one or two pale hues, and an almost black foreground. Beautiful at first sight, disturbing when looked at closely. The religion is invented and worships an unseen flame: no Virgin Mary, no Christ, no crosses, no crescents, no halo, no angels, no recognisable real saint or symbol. No scattered candles, no hood hiding the face, no glowing eyes, no grin, no hanging objects, at most three props. The bottom fifth is dark, empty ground. No text, no letters, no border, no frame, no interface. Original design, not a character or object from any existing game. Subject:

## Subjects

`npm run art` writes the full prompts to `PROMPTS.md`, ready to paste. `npm run art -- --make 5` paints the next five missing images with the Antigravity CLI and adds them to the game.

### Rooms

| Id | Name | Subject |
| --- | --- | --- |
| `shrine` | Altar of Tallow | a tall free-standing altar like a miniature tower of stacked gilded balconies and tiny arched windows with light inside. On top burns a colossal half-melted candle, and centuries of its wax have flowed down over the balconies. Looked at closely, the columns of every balcony are thin carved penitents with bowed heads, some of them half swallowed by the wax and still reaching out. At the front, two large worn bronze hands are cupped to receive coins, with a row of small flames around them. It stands alone on a cracked tiled terrace at dusk, above the hazy towers of a sunken city, under a dusty rose and apricot sky. |
| `armory` | Armoury of the Fallen | a monumental carved wooden weapon cabinet with gilded doors open, holding swords, a shield and a great halberd like offerings. Looked at closely, every weapon is held by a real grey hand growing out of the wood. Hall with tall lattice windows, pale verdigris teal light. |
| `bat_cave` | Vaulted Belfry | a huge ornate bronze bell hanging in an open belfry of scalloped arches, pale bats clinging under the rim. Looked at closely, the clapper is a bound bald penitent hanging upside down, and wax drips from his fingers. Behind, a sea of clouds at dusty rose sunset. |
| `corridor` | Processional Way | a grand vaulted gallery seen along its length, with patterned tiles and iron lamps. Looked at closely, the pillars are living penitents turned to stone who hold the vault on their necks, and one niche is empty with its chains open. Apricot light at the far end. |
| `goblins` | Heretic Host | three crooked grey goblins in stolen embroidered processional robes far too large for them, carrying a stolen gilded litter with a snuffed lamp on it, brandishing long candle poles as spears. Looked at closely, their hoods are stitched from faces. A narrow whitewashed street at violet dusk. |
| `mushroom_cave` | Weeping Undercroft | a flooded underground cistern with rows of scalloped arches, giant pale mushrooms with gold-edged caps growing like chandeliers. Looked at closely, each stalk grows from the back of a kneeling petrified penitent. Glowing verdigris teal mist and still water. |
| `burrowers` | Vermin of the Crypt | a magnificent tiled floor of a burial hall burst open by an enormous pale worm with a ring of human teeth, broken glazed tiles flying. Looked at closely, old gold rings and hands show between the folds of its skin. Dusty ochre light through high windows. |
| `cursed_guards` | Unhallowed Watch | a tall skeleton guard in ornate tarnished parade armour and a torn velvet cape, standing in a gilded sentry niche with a halberd. Looked at closely, a violet flame burns inside the ribs and the armour is riveted to the bones. Pale violet courtyard behind. |
| `spikes` | Bed of Thorns | a splendid canopied bed of carved wood and gold thread curtains in an empty chamber. Looked at closely, the mattress is a field of long iron thorns with a peaceful wax-pale sleeper resting on their points. Soft rose morning light from a lattice window. |
| `hunter` | The Almoner | a gigantic starved old man enthroned on a worn gilded chair covered in glazed tiles, his head bowed under a tall stiff headdress of folded white linen, his eyes closed in pain. He wears a heavy crimson skirt embroidered in gold, falling in deep folds. His ribs stand out, and his whole belly has turned into an old brick bread oven: the skin is stretched and scorched black where it meets the bricks, and the fire inside is the only light, glowing up on his ribs and chin. With long burned fingers he lifts a loaf out of his own body. At his feet, small dark figures of the hungry kneel in a row with raised hands, seen from behind as silhouettes. Behind him, the arches of a ruined hospice in pale rose and teal mist. |
| `hermit` | The Anchorite | an ornate little stone tower with one barred window from which an ancient hermit looks out, a small pot steaming on the sill. Looked at closely, his beard, skin and the stones have grown together, and roots of flesh hold the tower up. Misty teal hills at dawn. |
| `merchant` | Seller of Wicks | a fat smiling merchant in rich brocade, seated in a gilded carriage that opens into shelves of red flasks, rings and rolled wicks. Looked at closely, the wicks are being pulled from his own fingertips. An arcade with hanging lamps, warm rose haze. |
| `treasure` | Gilded Ossuary | a splendid golden chest on a tiled dais, open and overflowing with coins and jewels under a carved baldachin. Looked at closely, the chest is built from ribs and its handles are small gilded hands. A pale teal treasury with columns. |
| `trapped_treasure` | Weeping Reliquary | a splendid golden chest shaped like a sleeping face, on a tiled dais under a carved baldachin. Looked at closely, wax tears run from the closed eyelids and long teeth show along the lid. A cold violet treasury with columns. |
| `crow` | The Black Votary | a large black crow in a tiny embroidered velvet cape, perched on an ornate wrought iron lamp post, a gold coin in its beak. Looked at closely, the lamp holds a skull with a candle burning inside, and the crow's eyes are human. Rooftops at apricot dusk. |
| `shelter` | Pilgrim's Rest | a richly embroidered crimson travelling tent pitched among old tombs, warm light inside, an empty bowl and a carved staff at the entrance. Looked at closely, the tent is stitched from skins and its poles are long bones. Quiet blue-teal evening, first stars. |
| `pendulums` | Swinging Braziers | three enormous ornate silver braziers with razor-sharp blade edges swinging on chains across a tall nave, trailing smoke. Looked at closely, a curled figure burns peacefully inside each cage. Pale gold light in thick haze. |
| `bonfire` | Votive Flame | a monumental carved stone fountain in a tiled courtyard, with fire instead of water rising from its basins. Looked at closely, the basins are held up by rows of wax hands whose fingertips burn. Deep teal night, orange trees in fruit. |
| `maze` | Cloister Without End | an endless garden of scalloped arches, stairs and balconies repeating in impossible directions, one tiny figure with a lantern far away. Looked at closely, the arches are enormous ribs. Pale rose fog. |
| `tomb` | Sealed Sepulchre | a magnificent carved sarcophagus on lion feet with its heavy lid pushed aside, red wax seals broken, dried flowers around it. Looked at closely, many thin pale arms are holding the lid open from inside, one of them cupping a small flame. A cold teal crypt with light from above. |
| `room_back` |  | a pair of tall closed doors of dark wood and tarnished gold, seen from the front and perfectly symmetrical, covered with carved panels, iron studs and one round wax seal in the centre. Looked at closely, the panels are rows of sleeping faces and folded hands. Dark violet wall around it. |
| `exit` |  | an ornate spiral staircase descending into a round shaft, gilded railing, one candle on the first step. Looked at closely, the shaft is a throat and the balusters are teeth. Verdigris teal light rising from below. |

### Bosses

| Id | Name | Subject |
| --- | --- | --- |
| `spider_queen` | Weaver of Shrouds | a gigantic spider with a richly brocaded, jewelled abdomen, and the upper body of a bald eyeless seamstress with eight elegant thin arms embroidering a gold shroud. Looked at closely, the thread comes out of her own skin and the brocade is made of wrapped penitents. Green venom on the needle. A theatre of webs like lace, pale green haze. |
| `ghoul` | Devourer of Relics | an immense obese ghoul in a stained banquet robe, seated at a long table of golden caskets, devouring one of them. Looked at closely, a second mouth across his belly is chewing small bones and candles. A ruined banquet hall, sickly apricot light. |
| `cursed_dragon` | The Snuffed Wyrm | a huge wingless skeletal dragon coiled around a broken bell tower, wrapped in chains, gilded armour plates and torn banners. Looked at closely, hundreds of dead candles are melted along its spine and violet fire leaks between its ribs. Violet storm sky over a city. |
| `kings_guard` | Warden of the Throne | a giant in magnificent black and gold ceremonial armour with a tall crest like a tower, resting on an enormous axe before a palace gate. Looked at closely, the axe has grown into his arm and two red points burn inside the helm. A pale rose palace behind. |
| `og_remains` | The Incorrupt King | a colossal dead king seated on a throne as tall as a palace front, robed in gold brocade, under a carved canopy. Looked at closely, the crown grows out of his skull, a red gem beats in his open chest like a furnace, and the throne is a mass of servants melted together by wax. Crimson and gold haze. |

### Enemies

| Id | Name | Subject |
| --- | --- | --- |
| `giant_spider` | Shroud Spinner | a pale giant spider with a patterned porcelain-like shell weaving a lace shroud around a tall candlestick. Looked at closely, its legs end in human fingers. A dusty carved alcove, teal light. |
| `goblin_warrior` | Heretic Flagellant | a hunched grey goblin in a tattered embroidered hood, swinging a gilded scourge. Looked at closely, the knots of the scourge are teeth and his own back is striped with old scars. A whitewashed alley, violet dusk. |
| `undead_crossbowman` | Risen Arbalist | a gaunt undead archer in a rotten velvet doublet, aiming a huge ornate gilded crossbow with a green dripping bolt. Looked at closely, the bow is made of his own ribs. A battlement in greenish mist. |
| `royal_guard` | Throne Halberdier | a tall guard in elegant tarnished gold armour and a long cape, holding a halberd that drips green poison. Looked at closely, there is no head, only a green flame above the collar. A pale palace corridor with columns. |
| `mutant_fly` | Corpse Fly | a fly as big as a dog, with a shell like gilded enamel and stained-glass wings, on a wreath of rotting flowers. Looked at closely, a small weeping human face sits between its eyes. Hazy ochre light. |
| `burrowing_worm` | Grave Worm | a long pale worm rising through a floor of glazed tiles, its segments ringed with gold like bracelets. Looked at closely, each segment is a ring of clasped hands. A dusty rose crypt. |
| `dire_wolf` | Penance Hound | a tall starved wolf with a gilded spiked collar and a torn processional cloth on its back. Looked at closely, the spikes point inwards and candles are melted along its spine. A cold blue street in fog. |
| `ancestor_spirit` | Forgotten Elder | a tall translucent blue elder in layered ceremonial robes that dissolve into smoke, holding an unlit candle pole. Looked at closely, the face is worn smooth like an old coin. A pale moonlit cloister. |
| `giant_rat` | Crypt Rat | a huge rat carrying a heap of burning candles and stolen gold trinkets on its back like a travelling shrine. Looked at closely, smaller rats are fused into its flank by the wax. A drain with teal water and arches. |
| `skeleton_soldier` | Bone Sexton | a skeleton gravedigger in a wide hat and a long ragged coat, leaning on an ornate shovel, a big ring of keys at his belt. Looked at closely, the keys are finger bones. A terraced cemetery at apricot dusk. |
| `lesser_wyrm` | Lesser Wyrm | a slender serpent with gold-edged scales coiled around a tall lit candelabrum. Looked at closely, its tongue is a violet flame and small hands show under the scales. Violet haze and dark drapery. |
| `cursed_guard` | Accursed Sentinel | a kneeling suit of splendid empty armour with violet smoke where the head should be, both gauntlets on a great sword. Looked at closely, a small beating heart lies inside the open breastplate. A ruined violet hall. |
| `spirit` | Restless Soul | a faint cold blue bald figure in a long trailing tunic, holding a candle whose flame falls downwards. Looked at closely, it has no mouth and the tunic is unravelling into wicks. A pale stairway in mist. |
| `ghost` | Wailing Novice | a floating cold blue novice in a long rippling robe of smoke, shaven head, arms open. Looked at closely, the jaw opens down to the chest and a dead candle stands in the throat. A dark dormitory with rows of beds, moonlight. |
| `shade` | Blinded Watcher | a very tall thin shade in a high-collared embroidered coat, raising both long hands. Looked at closely, a strip of cloth is nailed over the eyes and open eyes look out from the palms. A pale blue-violet library. |
| `wraith` | Hollow Candle | a walking wax effigy in gilded festival robes, beautiful and calm. Looked at closely, the front has broken away and it is hollow, with a cold blue flame inside, and the face is sliding off. Snowy courtyard, pale teal light. |

### Characters

| Id | Name | Subject |
| --- | --- | --- |
| `priestess` | Priestess | a stern shaven-headed woman in a splendid crimson and gold embroidered mantle, holding an ornate iron mace, a small flame hovering over her open palm. Looked at closely, that hand is made of wax and a lit wick is braided into her scalp. Full figure, before a rose dusk city. |
| `rogue` | Rogue | a lean hooded woman in a patched velvet cape lined with stolen gold trinkets, a thin dagger in hand, one foot on a balcony rail. Looked at closely, her mask is a wax cast of someone else's face. Full figure, rooftops at violet dusk. |
| `mage` | Mage | an old man in a very wide ornate hat with small candles burning along its brim, layered dark robes, one hand raised. Looked at closely, his arm is burned black and each fingertip holds a tiny flame, red, blue and green. Full figure, a teal observatory behind. |
| `crusader` | Crusader | a knight in dented ornate armour with a tall plain helm shaped like a candle snuffer, a great shield with a burned handprint, a short sword. Looked at closely, the visor is sealed shut with wax and a small light burns behind it. Full figure, a pale apricot battlefield of banners. |
