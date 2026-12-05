# -*- coding: utf-8 -*-
"""The twenty MorphTees designs: source art, solar colorway, marker palette, copy.

The marker list is the palette the artwork itself is coloured with, ordered from
the colours that carry the drawing to the accents.
"""

# src, crop (or None), name, themeKey, theme label, solar inks, marker inks, badge, blurb
DESIGNS = [
    ("5",  None, "Lionheart Crusader", "Fantasy", "FANTASY & KNIGHTS",
     ["violet","magenta","pink","blue"], ['gold', 'orange', 'red', 'sky', 'blue', 'leaf'], "Solar Kit",
     "A young knight with a cross shield beside a crowned winged lion, mountains and a castle behind them."),
    ("17", None, "Dragonwatch Knight", "Fantasy", "FANTASY & KNIGHTS",
     ["orange","red","magenta","violet"], ['red', 'orange', 'gold', 'green', 'teal', 'violet'], "Solar Kit",
     "A knight raises a crystal sword while a wolf guards his side and a dragon roars above the falls."),
    ("17", (0.55,0.00,1.00,0.45), "Dragon Flame Crest", "Fantasy", "FANTASY & KNIGHTS",
     ["red","orange","yellow"], ['red', 'scarlet', 'orange', 'gold', 'yellow', 'red', 'scarlet'], "Premium",
     "A close-up dragon crest: scaled wings, a long neck and an open roar filling the whole chest panel."),
    ("5",  (0.52,0.28,0.95,0.71), "Winged Lion Crest", "Fantasy", "FANTASY & KNIGHTS",
     ["yellow","orange","magenta"], ['gold', 'orange', 'sand', 'brown', 'yellow', 'red'], "Premium",
     "A crowned lion with spread feathered wings, drawn large so every strand of the mane can be colored."),
    ("6",  None, "Sky Lion Mecha", "Robots", "ROBOTS & MECHA",
     ["blue","violet","magenta"], ['blue', 'sky', 'teal', 'violet', 'slate', 'grey'], "Solar Kit",
     "A rider on a winged mechanical lion above floating islands, planets and a castle in the clouds."),
    ("18", None, "Mecha Wolf Patrol", "Robots", "ROBOTS & MECHA",
     ["green","blue","violet"], ['teal', 'sky', 'blue', 'green', 'slate', 'grey'], "Solar Kit",
     "An armoured hero and a robot wolf on a ridge, with a domed city and waterfalls behind them."),
    ("11", (0.40,0.20,0.80,0.60), "Robo Rex Roar", "Robots", "ROBOTS & MECHA",
     ["green","yellow","orange"], ['green', 'leaf', 'gold', 'orange', 'slate', 'grey'], "Premium",
     "A plated robot T-Rex head mid-roar, built from bolts, panels and gears for bold block coloring."),
    ("16", None, "Moonbase Buddies", "Space", "SPACE & ASTRONAUTS",
     ["blue","violet","pink"], ['sky', 'blue', 'violet', 'grey', 'slate', 'pink'], "Solar Kit",
     "An astronaut and a robot dog waving from a crater ridge, with a shuttle and a domed base beyond."),
    ("11", None, "Cosmic Rex Rider", "Space", "SPACE & ASTRONAUTS",
     ["magenta","violet","blue"], ['violet', 'pink', 'blue', 'teal', 'gold', 'sky'], "Solar Kit",
     "An astronaut rides a robot dinosaur across a crystal planet while comets streak past the rings."),
    ("14", None, "Nebula Dune Racer", "Space", "SPACE & ASTRONAUTS",
     ["pink","magenta","violet"], ['pink', 'violet', 'blue', 'sky', 'gold', 'teal'], "Classic",
     "A buggy and its goggled dog co-pilot tear along a sky track past moons and a floating city."),
    ("7",  None, "Turbo Street Racer", "Cars", "CARS & RACING",
     ["red","orange","yellow"], ['red', 'scarlet', 'orange', 'gold', 'slate', 'grey'], "Classic",
     "A low racing car sweeping under the chequered arch, grandstand and skyline on the far straight."),
    ("12", None, "Dino Ranch Roundup", "Dinosaurs", "DINOSAURS",
     ["green","yellow","orange"], ['green', 'leaf', 'gold', 'sand', 'brown', 'orange'], "Classic",
     "A young rancher swings a lasso from the back of a saddled dinosaur, with a herd and a volcano behind."),
    ("10", None, "Sundown Lasso", "Western", "WESTERN",
     ["orange","red","magenta"], ['orange', 'gold', 'brown', 'sand', 'red', 'teal'], "Classic",
     "A rider rears his horse outside the saloon at sundown, a steam train crossing the canyon behind."),
    ("19", None, "Prairie Trail Cowgirl", "Western", "WESTERN",
     ["pink","magenta","orange"], ['pink', 'orange', 'gold', 'brown', 'sand', 'teal'], "Solar Kit",
     "A cowgirl gallops the desert trail with her dog running alongside, cacti and buttes all around."),
    ("8",  None, "Treasure Cove Captain", "Pirates", "PIRATES",
     ["blue","green","yellow"], ['blue', 'teal', 'gold', 'red', 'sand', 'brown'], "Solar Kit",
     "A pirate captain stands over an open chest with a parrot, a patched pup and a ship in the bay."),
    ("15", None, "Spyglass Island", "Pirates", "PIRATES",
     ["orange","pink","violet"], ['orange', 'gold', 'teal', 'blue', 'brown', 'red'], "Classic",
     "A lookout raises a spyglass at sunset while a parrot perches and the crew's ship waits offshore."),
    ("20", None, "Mermaid Lagoon", "Ocean", "OCEAN & MARINE LIFE",
     ["blue","green","violet"], ['teal', 'sky', 'green', 'pink', 'violet', 'gold'], "Solar Kit",
     "A mermaid greets a leaping dolphin above a coral garden, a sea turtle and a sunken palace."),
    ("13", None, "Rescue Squad Hero", "Rescue", "RESCUE & HEROES",
     ["red","orange","yellow"], ['red', 'scarlet', 'gold', 'slate', 'grey', 'blue'], "Classic",
     "A firefighter and a rescue dog signal the crew as the engine and a water-dropping helicopter arrive."),
    ("9",  None, "Wolf Song Ranger", "Wildlife", "WILDLIFE",
     ["violet","blue","green"], ['brown', 'sand', 'teal', 'green', 'violet', 'slate'], "Solar Kit",
     "A young ranger draws a bow beside a wolf companion, an eagle overhead and a waterfall beyond."),
    ("9",  (0.42,0.38,0.88,0.84), "Wolf Spirit Crest", "Wildlife", "WILDLIFE",
     ["blue","violet","magenta"], ['sky', 'blue', 'violet', 'teal', 'slate', 'grey'], "Premium",
     "A wolf head drawn close and large, every tuft of fur outlined as its own area to color."),
]

PRICE = {"Solar Kit": "$69.99", "Classic": "$59.99", "Premium": "$79.99"}


# Where each character's face is, as a fraction of its drawing. Marked by hand:
# no rule tells a face from any other rounded shape, so the shape under this point
# is the one that takes the skin tone. Designs with no human face are absent.
import io as _io, json as _json, os as _os
FACES = _json.load(_io.open(_os.path.join(_os.path.dirname(__file__), 'faces.json'),
                            encoding='utf-8'))
SKIN = 'sand'
