# Where the pictures come from

You do not need anything in here to play the game or to change its words and rules. It is only for making new menu pictures or new cars.

The tape, the cardboard, the Polaroids, the cassettes and everything in the pack are small 3D models. So are the cars. These scripts build them in Blender, a free 3D program, and save the result into the game. All of them sit on the same table under the same lamp, so anything new will match.

## Set it up once

```
pip install bpy numpy pillow opencv-python-headless scipy fonttools brotli
cd menus
npm install --prefix . @fontsource/overpass @fontsource/barlow-condensed @fontsource/saira-condensed
python3 fonts.py
```

## Make a menu picture

```
cd menus
QUICK=1 ./make.sh smallthings.py food     # a small rough one, to check an idea. Look in outq/
./make.sh smallthings.py food             # the real one. Look in out/
python3 into_game.py food                 # put it in the game
```

| Script | What it makes |
| --- | --- |
| `table.py` | The table, the lamp and the camera. All the others use it. |
| `strips.py` | Tape, the Polaroid, the hood of his truck |
| `letters.py` | Metal signs: words, cut edges, rust, bolts and wire |
| `title.py` | The park sign with the name of the game |
| `cardboard.py` | Cardboard, paper, the cassette, keys, small signs, ribbon |
| `bigthings.py` | The utility pole, the tape deck, gauges, bottle caps, the jar lid |
| `smallthings.py` | The watch, the pencil, marbles, and everything in the pack |
| `icebox.py` | The inside of the ice box where people swap things |

To change the name of the game, change the words in `title.py`, then make `logo` from it and put it in the game:

```
./make.sh title.py logo
python3 into_game.py logo
```

## Make a car

```
cd cars
./make.sh sedan wagon pickup boxtruck buckettruck bus
```

This builds the cars and writes all of them into `../../js/wrecks-data.js`. Always name all six, because the file is written new each time.
