# Rootmates

A cozy houseplant care game. You start with one golden pothos, feel its soil each day, water it only
when it needs it, and slowly fill a sunroom with plants that grow, droop, bloom and complain.

## Play it

Double click `index.html`. It opens in your browser and there is nothing to install.

On a web server, put the whole `rootmates` folder anywhere and visit it.

## Before real players see it

Open `js/game.js` and change `G.TESTING = true` to `false`. That hides the "Sleep until tomorrow"
button, which lets you skip a day while trying things out.

## Where things are

| File | What it holds |
| --- | --- |
| `js/data.js` | Plants, prices, pots, room items, awards and quiz questions. Start here to change or add things. |
| `js/sim.js` | The plant care rules: drying soil, root rot, growth, pests, streaks and levels. |
| `js/art-plants.js` | Drawings of leaves, pots, faces, bugs, jars and Professor Loam. |
| `js/art-room.js` | Drawings of the room, window, shelves and decorations. |
| `js/scene.js` | Movement: swaying, drooping, unfurling and the tool animations. |
| `js/sheets.js` | The wooden signs: plant card, shop, plant book, today's list. |
| `js/game.js` | What happens when you tap things, plus the tutorial. |
| `js/fx.js`, `js/sound.js`, `js/icons.js` | Sparkles and drops, sound effects, tool pictures. |
| `js/save.js` | Saving. |

## How plant care works

- Every plant dries at its own speed. More light and bare clay pots make soil dry faster.
- Water when the soil is dry and it is a good soak. Water while it is still damp and the roots go
  without air. Do that a few times and they rot.
- One mistake is always forgiven.
- Plants never die for good. A badly neglected one falls back to its roots and regrows.
- Time nearly stops after two and a half days away, so a holiday does not wipe out a collection.
- A missed day uses up a rain check. With none left, the streak is cut in half instead of ending.

## Checking the rules still work

With [Node.js](https://nodejs.org) installed, run `npm test` in this folder. It plays through a month
with each plant and checks that good care works, and that overwatering and neglect both cause trouble.
