# Kyrie foundation
Objective: a faithful, browser-only replica of Mini Rogue's mechanics with its own dark liturgical theme.
Delivery: `ask-on-risk`. Public at https://github.com/zwenger/kyrie, played at https://zwenger.github.io/kyrie/. Engine: Blood 0.0.25 (pinned). Tests: `npm run test:engine`, `npm run build && npm run test:e2e`.

## Specs
- S1: "hacer una réplica del juego MiniROG, exactamente con sus mecánicas".
- S2: "que preferentemente se pueda desplegar en GitHub Pages sin un back-end".
- S3: "me gustaría hacerlo en el nuevo lenguaje de programación para agentes, Blood". The rules live in Blood; HTML, CSS and a thin JS shell do the rest.
- S4: "Por ahora programemos todo pensando que van a existir assets, los que vamos a generar con otra IA." Code asks for assets by id. Theme: "a lo blasphemous".
- S5: one or two people play with the "telephone cellular as a controller" and see the board on "una pantalla grande que está in otro dispositivo".
- S6: "El juego además tiene que poder ser jugable desde un dispositivo", with the mouse and no phone.
- S7: "solo quiero saber si se usa". Usage and errors only, no personal data. Waits for the user's own PostHog project.
- S8: the agent can "correr y jugar partidas para probarlos" and has "la mayor visibilidad possible de los logs".

## Tasks
- [x] T1 (S2, S3, S5, S6, S8) Technical spike: a die rolled in Blood, from the mouse or a phone. Inline.
- [x] T2 (S1, S3, S8) Rules engine with tests: turn, movement, skill checks, combat, effects, potions, delving. Inline.
- [x] T3 (S1) Card data, read from the user's photos of the physical cards. Inline.
- [x] T4 (S8) Command-line player: step through a game, or run many automatic games looking for stuck or impossible states.
- [x] T5 (S4, S6) Single-device game with the asset manifest. The saved game survives a reload.
- [x] T6 (S5) Co-op for two heroes, one per phone, or both with the mouse. The table keeps its invite and seats after a reload. Inline.
- [x] T7 (S7) Analytics: anonymous usage and errors in PostHog EU, cookieless. Add the floor reached and the game result with T2 and T5. Inline.
- [x] T8 (S2) GitHub Pages deployment with `npm run deploy`. Inline.
- [ ] T9 (S4) Art direction in `art/STYLE.md`, a test image (`shrine`) and then every asset. The style is written; the test image is pending.

## Log
- L1 2026-12-28, original request: "Mirá, la idea de este repositorio de Kirie es hacer una réplica del juego MiniROG, exactamente con sus mecánicas. Que preferentemente se pueda desplegar en GitHub Pages sin un back-end. Veamos posibilidades de eso. Además, me gustaría hacerlo en el nuevo lenguaje de programación para agentes, Blood."
- Decision: a game is its seed plus its command list, and state is always replayed from them. Saves, bug reports and tests share that format.
- Decision: the table runs the engine and owns the game. Phones send commands and show state (Trystero, WebRTC).
- Decision: SIMD is off in the WebAssembly build so older TV browsers can load it.
- Decision: original art, text and name. Mini Rogue's are protected.
- Evidence T1: 5 engine tests and 3 browser tests pass. The phone test passed 7 of 7 runs, connecting in about 1 s, with all browsers on one computer. Not tested: real phones, a TV, separate networks.
- Known gaps from T1: reloading the table loses the game and its invite (T5, T6). Phones need HTTPS, so a real phone cannot use the local server.
- Decision T7: events are `game_started`, `phone_connected`, `game_left` and errors with the seed and commands. Invites are always removed. Local games send nothing without `?telemetry`, and automated or local runs carry `environment: test`.
- Evidence T7: 3 more browser tests pass with PostHog's answers simulated. The user confirmed that PostHog stores `game_started`, `game_left` and exceptions as cookieless events. One `game_left` from a quickly closed browser was not visible yet.
- Reference T2: the publisher's booklet (`MR_Base_Booklet_Rules_EN.pdf`) and FAQ v1.1 from nutspublishing.com. Curse and poison dice show their symbol on 4 to 6. On the dungeon mat a fall leads 1→3→5→8, 2→4→6→9 and 7→10.
- Assumptions T2, not stated in the rules: Weaken at 0 XP costs 1 HP, like any missing resource. A feat cannot be paid with the hero's last 2 HP. A fall at the exit, where there is no room card, deals a whole new area.
- Progress T2: hero, combat, skill check and dungeon rules are done, but no game command uses them yet. Left: the turn loop, resolving rooms, character skills, items and the final boss's two phases. The turn loop waits for the shape of the cards (T3).
- Evidence T2: 39 engine tests and 6 browser tests pass. Six deliberate rule errors were each caught by a test. The native review assessment is high risk and that review has not been run.
- 2026-12-28, user, with photos of every card: "ahi tenes todas las cartas que tengo, el tesoro que esta solo en una foto es el reverso del fantasma". 20 rooms, 5 bosses, 4 characters, the ghost and rewards card, and 2 combat stance cards.
- Decision: the engine lists every legal command in `actions` and accepts nothing else. Buttons, phones and automatic players all use that list.
- Assumptions T2, not stated in the rules: a fall during a fight ends it without a reward. After a fall, a trap or monster under the hero still counts for treasures. A room swapped by the crow lands face up unless the hero is blind. The crusader's shield cannot pass the limit of 4 armor, and it absorbs the first point of armor lost. Backstab always doubles the best die. The mage's spell does not use up the attack's one potion.
- Combat stances are an optional checkbox. The Tower side of the mat is not included.
- Evidence T2 to T5: 67 engine tests, 2 card tests and 8 browser tests pass. Card values were transcribed twice from the photos and match. 2000 automatic games ended without a crash or a dead end; a simple automatic player won 56 of them. They found one crash, between two areas with the crow in hand, now fixed and tested.
- Not tested: real phones, a TV, separate networks, a human playing a whole game.
- 2026-12-28, user: "si zwenger es mio, te autorizo a publicar ahi." Only the game branch (as `main`) and the built page (`gh-pages`) are pushed.
- 2026-12-28, user: "dale, arranca con el cooperativo y tambien en paralelo vamos viendo el arte, quiero que generes una imagen de prueba con cursor que creo que tiene acceso a nano banana. Acordate que la tematica tiene que ser tipo blaspheomus. Las cartas y los stats van a ser los mismos, a lo sumo les cambiamos un poco el nombre y el arte. fijate bien referencias de blasphemous y definamos el estilo".
- Assumptions T6, not stated in the rules: a prayer can go to the other hero, and the crusader's shield covers both. A potion from the other hero works at once and at any time. A rogue who evades leaves a shared monster to the other hero at its first HP value. The two trade once more after a boss, before delving. If both fall, the leader's room becomes the start. The leader does not change after a fall, only through the exit.
- Decision T6: with two phones each one plays only its own hero, and the first one picks first. A single phone, like the mouse, plays both. The invite lives in `sessionStorage`, so it lasts as long as the tab.
- Evidence T6: 78 engine tests, 2 card tests and 9 browser tests pass, with a table reload while two phones play. 6000 automatic games for two ended without a crash or a dead end. 400 random solo games gave the same 20059 states as the engine before this change.
- T9: Cursor's free quota is used up, so no test image exists yet.
- T9: Antigravity CLI (`agy -p`, signed in by the user with a personal account) generates the images from the subscription's weekly quota, about 2 or 3% each. Cursor is not needed.
- 2026-12-28, user, on the first altar: "creo que esta buena la imagen, pero es muy como "biblica accuarate" fijate que blasphemous no es tan explicito o "normal" como que su percepcion de la religion es mucho mas gore o explicita." Rule 4 of `art/STYLE.md` now asks for devotional body horror. The new altar waits for the user's opinion.
- 2026-12-28, user, on the second altar: "esta cerca, pero siento que la imagen sigue haciendo demasiada referencia a la virgen maria, en blasphemous nunca te enteras que existen esas divinidades clasicas". `art/STYLE.md` now defines an invented faith, the Vigil, and bans real Christian figures and symbols. Still to align with it: the subjects table, names such as "Our Lady of Webs", and the cross the game shows on cards without art.
- T9: a failed `agy` image (HTTP 503, no capacity) also uses about 2% of the weekly quota, so failures are not retried at once.
- 2026-12-28, user: "sigamos como vamos nomas. Generamos las imagenes que podemos y dejamos los prompts listos para el resto". Only the user's personal account is used for images.
- T9: all 47 subjects follow the Vigil, and `art/PROMPTS.md` holds the full prompts. `npm run art -- --make N` paints the next missing ones. Eight cards lost their Christian names, and a flame replaces the cross on cards without art. 11 browser and card tests pass.
- T9: `shrine` and `bat_cave` are done. `agy` has a separate weekly quota for images that `agy usage` does not show, about four images. It comes back on 2027-01-04 around 17:00. Pictures made in the Gemini web page are added with `npm run art -- --only <id> --from <file>`.
- 2026-12-28, user, with a screenshot of an altar in Blasphemous 2: "todavia le falta. fijate como es un altar del blasphemous". Rooms are now ornate architecture in a place with depth and colour, with the horror hidden in the detail, instead of bodies on black. The base prompt and `shrine` changed. The other subjects wait until a new altar is approved, and the two finished pictures will be replaced.
- T9: the user made the new `shrine` in the Gemini web page from the new prompt, and it is in the game locally. The other 46 prompts follow the same direction. Two corrections from that picture: no crescents, which it put on the domes, and a larger subject.
- 2026-12-28, user, on a `hunter` made from the prompt: "bastante choto". It was a generic fantasy merchant: hood, grin, many props, fine texture everywhere. The guide now asks for one miracle per figure, restraint and three flat planes. `hunter` is rewritten. The seven miracles in `art/STYLE.md` are a proposal, and the other prompts are rewritten only after the user approves the ideas.
- T9: the user's second `hunter`, with one miracle and flat planes, reads at once but is too bare and evenly lit. The base prompt now joins the single idea with the richness of the tower altar, lit from the miracle itself. Neither `hunter` picture is in the game.
- 2026-12-28, user, on the third `hunter`: "sinceramente no se entiende que es un limosnero... no se como explicartelo pero mira mas imagenes del blasuphemous, esta imagen es fea... en cambio en el blasphemous son como incomodas de ver pero siguen siendo esteticas". After studying 28 official screenshots, the guide is rewritten around scenes, shadow, grace and hiding. `hunter` is now The Kneeling Table. The other subjects still follow older rules.
- 2026-12-28, user, on The Kneeling Table: "esta mas cerca pero la hizo culona jaja y es muy extranio, no podemos simplemente decirle en el prompt algo como "hace x,y,z con el estilo de blasphemous" en vez de tratar de describirlo ?". The base prompt now names the game and stays short, and still asks for original designs. If it works, every subject becomes one sentence.
- 2026-12-28, user, on the short "in the style of Blasphemous" prompt: "a gemini le cuesta una locura generar algo que no parezca slop... hagamos una prueba de algo mas simple, volvamos a probar una carta con el estilo mas cercano al simple del juego original". Test: `hunter` drawn in code as flat SVG, with no image generator. Few flat shapes, a light and a dark half, one dark hue, one quiet wrong detail (the head is a candle). It waits for the user's opinion and is not in the game. Source: `~/kyrie-art/flat/draw.py`.
- 2026-12-28, user, on the flat SVG `hunter`: "a ver me agrada esa, pero quiero revisar una mas antes de confirmarte dibujar a todas. vamos con el altar". Second test: `shrine` as a wax hand whose fingers are the candles, one of them out. A first try, a weeping wax face, was dropped because it looked like the Virgin Mary. It waits for approval and is not in the game. Source: `~/kyrie-art/flat/altar.py`.
- 2026-12-28, user, on the altar and hunter tests: "por que nos alejamos tanto de las cartas base del juego original ? tipo el cruzado puede llamarse igual pero dibujamos nosotros al cruzado un poco distinto... me explico? la carta del gusano puede seguir siendo un gusano pero con nuestra impronta". Rule from now on: every card keeps the original name and the original subject, in a new drawing of our own; the Vigil (wax, flames) is only an accent. The names in `words.js` are the originals again; 11 browser tests pass. New tests: `crusader` and the `burrowers` worm, in `~/kyrie-art/flat/two.py`, waiting for approval. `art/STYLE.md` and `art/PROMPTS.md` still hold the older direction.
- 2026-12-28, user, on the crusader and the worm: "ahi me va gustando mas. hagamos el resto de heroes primero asi los veo". The four heroes are drawn (`~/kyrie-art/flat/heroes.py`, crusader in `two.py`). Each has one background colour and one flame tied to a skill. They wait for approval and are not in the game.
