"""python3 cards.py FOLDER writes one SVG per card and prints which card ids use each one."""
import json, sys
from pathlib import Path
import bosses, heroes, monsters, rooms

CARDS = {
    heroes: ['crusader', 'priestess', 'rogue', 'mage'],
    monsters: ['giant_spider', 'goblin_warrior', 'undead_crossbowman', 'royal_guard',
               'mutant_fly', 'burrowing_worm', 'dire_wolf', 'ancestor_spirit',
               'giant_rat', 'skeleton_soldier', 'lesser_wyrm', 'cursed_guard',
               'spirit', 'ghost', 'shade', 'wraith'],
    bosses: ['spider_queen', 'ghoul', 'cursed_dragon', 'kings_guard', 'og_remains'],
    rooms: ['armory', 'crow', 'bat_cave', 'spikes', 'pendulums', 'maze',
            'treasure', 'trapped_treasure', 'rewards', 'merchant', 'hunter', 'hermit', 'bonfire',
            'corridor', 'mushroom_cave', 'shelter', 'shrine', 'tomb', 'stances', 'room_back', 'exit'],
}
# The printed deck has four monster cards: these three rooms and the ghost.
ROOMS = {'goblins': 'goblin_warrior', 'burrowers': 'burrowing_worm', 'cursed_guards': 'skeleton_soldier'}

if __name__ == '__main__':
    folder = Path(sys.argv[1])
    names = [(module, name) for module, group in CARDS.items() for name in group]
    for module, name in names:
        (folder / f'{name}.svg').write_text(getattr(module, name)())
    print(json.dumps({**{name: name for _, name in names}, **ROOMS}))
