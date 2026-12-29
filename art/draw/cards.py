"""python3 cards.py FOLDER writes one SVG per drawing and prints which ids use each one."""
import json, sys
from pathlib import Path
import boards, bosses, emblems, heroes, monsters, outcomes, rooms, scenes, victory

CARDS = {
    heroes: ['crusader', 'priestess', 'rogue', 'mage'],
    monsters: ['giant_spider', 'goblin_warrior', 'undead_crossbowman', 'royal_guard',
               'mutant_fly', 'burrowing_worm', 'dire_wolf', 'ancestor_spirit',
               'giant_rat', 'skeleton_soldier', 'lesser_wyrm', 'cursed_guard',
               'spirit', 'ghost', 'shade', 'wraith'],
    bosses: ['spider_queen', 'ghoul', 'cursed_dragon', 'kings_guard', 'og_remains', 'og_remains_open'],
    rooms: ['armory', 'crow', 'bat_cave', 'spikes', 'pendulums', 'maze',
            'treasure', 'trapped_treasure', 'rewards', 'merchant', 'hunter', 'hermit', 'bonfire',
            'corridor', 'mushroom_cave', 'shelter', 'shrine', 'tomb', 'stances', 'room_back', 'room_back_wide', 'exit', 'exit_wide'],
    outcomes: ['brambles', 'web', 'poison_spikes', 'pit', 'rats', 'acid_mist', 'burrow', 'catacombs',
               'rusty_dagger', 'long_sword', 'battle_axe', 'is_that_edible', 'rickety_planks', 'ambush',
               'hallucinogenic', 'chanterelle', 'porcini', 'violet_webcap', 'milk_cap', 'amanita',
               'warriors_shelter', 'mages_trap', 'place_of_prayer', 'rogues_trap', 'adventurers_ghost',
               'misfortune', 'evil_eye', 'guardian_spirit', 'black_heart', 'little_faith',
               'holy_potion', 'tomb_food', 'gold_pieces', 'manuscript', 'tomb_rats', 'tomb_ghost'],
    boards: ['dungeon', 'tower', 'dungeon_board', 'tower_board', 'hero_board', 'campaign_sheet'],
    scenes: ['scene_1', 'scene_2_1', 'scene_2_2', 'scene_3_1', 'scene_3_2', 'scene_3_3', 'scene_4_1', 'scene_4_2',
             'scene_5', 'scene_6_1', 'scene_6_2'],
    victory: ['death_violet', 'death_green', 'death_red', 'death_alive', 'death_dead', 'death_crown', 'death_gem', 'death_blood', 'death_hero', 'death_raised',
              'altar_wall', 'altar_ghoul', 'altar_spider_queen', 'altar_cursed_dragon', 'altar_kings_guard',
              'altar_priestess', 'altar_rogue', 'altar_mage', 'altar_crusader',
              'altar_mage_priestess', 'altar_mage_rogue', 'altar_priestess_rogue', 'altar_crusader_mage', 'altar_crusader_priestess', 'altar_crusader_rogue'],
    emblems: ['agile_1', 'agile_2', 'intuition', 'perfect_sight', 'charisma',
              'endurance', 'hunting', 'good_health', 'insight', 'morale',
              'resolve_1', 'resolve_2', 'sword_mastery', 'sturdy_1', 'sturdy_2',
              'ernazar_bone', 'pilgrim_flesh', 'constantine_eye', 'og_blood', 'progress',
              'skill_tribute', 'skill_prayer', 'skill_backstab', 'skill_evasion',
              'skill_spell', 'skill_clairvoyance', 'skill_stun', 'skill_shield'],
}
# The printed deck has four monster cards: these three rooms and the ghost.
ROOMS = {'goblins': 'goblin_warrior', 'burrowers': 'burrowing_worm', 'cursed_guards': 'skeleton_soldier'}

if __name__ == '__main__':
    folder = Path(sys.argv[1])
    names = [(module, name) for module, group in CARDS.items() for name in group]
    for module, name in names:
        (folder / f'{name}.svg').write_text(getattr(module, name)())
    print(json.dumps({**{name: name for _, name in names}, **ROOMS}))
