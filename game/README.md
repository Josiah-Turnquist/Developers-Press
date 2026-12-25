# Hard Winter

A 3D survival game about a man and his Australian shepherd. It runs in a web browser. There is nothing to install.

## How to start it

Open the `game` folder and double-click `index.html`. Chrome, Edge, Firefox or Safari will all do. It works without the internet.

The first load takes a few seconds while the game builds the valley. Click the picture once so the mouse can turn the view. Press Esc to pause and get the mouse back.

## Two ways to play

**The story** has eight chapters.

| Chapter | What happens |
| --- | --- |
| 1. Pup | Somebody leaves a box on the porch. You pick his name, coat and eyes. |
| 2. First Flock | You learn to herd sheep together before the snow comes. |
| 3. Run | Men with rifles, and nowhere to go but north. |
| 4. Left Behind | You play as the dog, alone, on the wrong side of the river. |
| 5. Find Him | You play as the man. Get warm, get moving, and follow his voice. |
| 6. Hard Winter | Fish, snares, wolves, and one very long storm. |
| 7. Take Them Back | Steal the key, open the pen, and run for the river. |
| 8. One Night | Ten years later. An empty box, a cold night, and small tracks. |

**Survive** has no story. It is the two of you in an open valley, and every day gets harder. See how many days you last.

## Staying alive

- You both have health, warmth and food. The rings around the two portraits show how you are doing.
- Fire is the big one. Find wood before dark, and enough of it to last the night.
- Hunt rabbits with the dog, set snares, fish through the ice, and pick berries while there are any.
- You both eat from the same pack. A meal is always split in two.
- Holding him close warms you both up.
- He never dies. He can get hurt, scared or lost, and then it is on you to help him.
- He has moods of his own. The more he trusts you, the better he listens.

## Controls

| Keyboard and mouse | As the man |
| --- | --- |
| W A S D, or arrow keys | Walk |
| Mouse | Look around |
| Shift | Run |
| Space | Jump |
| E | Do what it says on the screen |
| B | Your pack: eat, make a fire, make things |
| F | Whistle, and he comes back |
| 1, or click | Go there, or go get that rabbit |
| 2 | Bring the sheep |
| 3, or right click | Stay |
| G | Pet him, or hold him close |
| H | Take me home |
| C | Get low |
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
- **If it runs slowly**, open Settings and set Picture to Fast. On Automatic the game lowers the picture by itself when it falls behind.
- **Wolves can be switched off** in Settings.
- **You can start any chapter** from Chapters on the title screen.

## If you want to change something

Everything is plain text files. Change one, save it, and reload the page.

| To change | Look in |
| --- | --- |
| The words and the story | `js/chapters-1.js`, `js/chapters-2.js`, `js/chapters-3.js` |
| How fast you get cold and hungry | `js/needs.js` |
| What you can hunt, make and burn | `js/wild.js` |
| How the days get harder in Survive | `js/survive.js` |
| Coats, eye colors and the shape of the dog | `js/dogbody.js`, `js/eyes.js` |
| How the dog thinks and listens | `js/dog.js` |
| Menus and the title | `js/menu.js`, `game.css` |
| The name of the game | `index.html` (twice), `js/menu.js` |

Every file starts with a line or two saying what it does.

## What it is made of

The valley, the people, the animals, the sounds and the music are all made by the code in this folder. Two things come from other people, and both are free to use:

- [three.js](https://threejs.org), which draws the 3D picture. License in `vendor/three-LICENSE.txt`.
- The handwriting (Sedgwick Ave) and the road sign letters (Overpass). Licenses in `fonts/`.
