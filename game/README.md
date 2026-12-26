# Off Leash

A 3D survival game about a man, his Australian shepherd, and what everybody left behind. It runs in a web browser. There is nothing to install.

Five years ago the power went out and never came back. Nobody knows why. There are no zombies and no monsters. There is a valley, an old highway full of dead cars, a few people who are still around, and the two of you.

"Off Leash" is a working name. The last table on this page says where to change it.

## How to start it

Open the `game` folder and double-click `index.html`. Chrome, Edge, Firefox or Safari will all do. It works without the internet.

The first load takes a few seconds while the game builds the valley. Click the picture once so the mouse can turn the view. Press Esc to pause and get the mouse back.

## Two ways to play

**The story** has eight chapters, told as tapes he recorded.

| Tape | What happens |
| --- | --- |
| 1. Pup | Somebody leaves a box on the porch. You pick his name, coat and eyes. |
| 2. First Flock | Sheep to find, a gas station to search, and three men to stay away from. |
| 3. The Toll | Men with rifles, and nowhere to go but north. |
| 4. Left Behind | You play as the dog, alone, on the wrong side of the river. |
| 5. Find Him | You play as the man. Get warm, get moving, and follow his voice. |
| 6. What's Left | Fish, snares, wolves, and one very long storm. |
| 7. Take Them Back | Steal the key, open the pen, and run for the river. |
| 8. One Night | Ten years later. An empty box, a cold night, and small tracks. |

**Just survive** has no story. You start with nearly nothing and an old school bus. Every day gets a little harder. See how many days you two last.

## Staying alive

- You both have health, warmth, food and water. The two photos in the corner show how you are doing.
- **Water:** river water makes you sick until you boil it. Rain in a barrel is clean.
- **Things:** search the cars, the gas station and the camps. Cloth, tape, cord and scrap fix nearly anything.
- **Food:** hunt rabbits with the dog, set snares, fish, pick berries, and open old cans. You both eat from the same pack.
- **Home:** the bus has four things to fix: the windows, a stove, a bed and the radio.
- **Weather:** a year goes around in Just survive. There is rain, thunder, heat, snow and ice, and each one wants something else from you.
- **People:** three men hold the highway bridge and want to be paid. Somebody runs a swap box at the gas station. Somebody is on the radio once a day.
- **Fire** is the big one. Find wood before dark, and enough of it to last the night.
- Holding him close warms you both up.
- **He never dies.** He can get hurt, scared or lost, and then it is on you to help him.
- He has moods of his own. The more he trusts you, the better he listens.
- **Watch him.** He cannot talk, but he tells you things. Ears up and dead still: he heard something. Low to the ground with his ears back: he is scared, so stay close and hold him. Shivering: he is cold. Licking his lips, nudging you or giving you a paw: you are carrying food, and he knows it. Leaning on your leg, or rolling over for a belly rub: he trusts you.

## Controls

| Keyboard and mouse | As the man |
| --- | --- |
| W A S D, or arrow keys | Walk |
| Mouse | Look around |
| Shift | Run |
| Space | Jump |
| E | Do what it says on the tape |
| B | Your pack: eat, drink, make things |
| F | Whistle, and he comes back |
| 1, or click | Go there, or go get that rabbit |
| 2 | Bring the sheep |
| 3, or right click | Stay |
| G | Pet him, or hold him close |
| H | Take me home |
| C | Get low. Thick brush hides you |
| Q | Be the dog, and back again |

| Keyboard and mouse | As the dog |
| --- | --- |
| F, or click | Bark |
| R, or hold right click | Smell |
| Space | Jump |
| Shift | Run hard |
| C | Get low and creep |

A game controller works, and so does a phone or tablet. The buttons shown on the screen change to match what you are holding. The same list is in the game under How to play.

## Good to know

- **It saves by itself**, in the browser you play in. Clearing that browser's data erases the save. If you play it on claude.ai, it also keeps a copy with your account, so you can go on from another device.
- **If it runs slowly**, open Settings and set Picture to Fast. On "You decide" the game lowers the picture by itself when it falls behind.
- **Wolves can be switched off** in Settings.
- **You can start any chapter** from The tapes on the title screen.

## The style guide

Open `style-guide.html` in a browser. It shows how every screen in the game looks and why: what each thing is made of, the colors, the letters, how things move, and what not to do. Read it before you add or change a screen.

## If you want to change something

Everything is plain text files. Change one, save it, and reload the page.

| To change | Look in |
| --- | --- |
| The words and the story | `js/chapters-1.js`, `js/chapters-2.js`, `js/chapters-3.js` |
| How fast you get cold, hungry and thirsty | `js/needs.js` |
| What you can hunt and burn | `js/wild.js` |
| What is in the cars, and the notes people left | `js/scavenge.js` |
| What you can make, and what it costs | `js/camp.js` |
| The four things to fix in the bus | `js/bus.js` |
| The swap box, the radio and the men on the bridge | `js/others.js` |
| How the days get harder in Just survive | `js/survive.js` |
| Coats, eye colors and the shape of the dog | `js/dogbody.js`, `js/eyes.js` |
| How the dog thinks and listens | `js/dog.js` |
| The dog's face, moods and small habits | `js/emotes.js` |
| Menus and the title | `js/menu.js`, `js/hud.js`, `game.css` |
| The pictures in the menus, and the shapes of the cars | `art/` |
| The name of the game | `index.html` (three times), `js/menu.js`, and the sign on the title screen (see `art/README.md`) |

Every file starts with a line or two saying what it does.

## What it is made of

The valley, the people, the animals, the sounds and the music are all made by the code in this folder. The menu pictures and the cars were made in Blender, a free 3D program, with the scripts in `art/`. Two things come from other people, and both are free to use:

- [three.js](https://threejs.org), which draws the 3D picture. License in `vendor/three-LICENSE.txt`.
- The handwriting (Sedgwick Ave) and the road sign letters (Overpass). Licenses in `fonts/`.
