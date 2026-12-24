/* All the facts the game runs on: plants, pots, room items, awards and quiz questions.
   To tune the game or add a plant, this is usually the only file you need to edit. */
(function (G) {
  'use strict';

  /* How to read a plant's care numbers. Soil moisture runs from 0 (bone dry) to 100 (dripping).
     thirst  how much moisture it uses in a day in medium light
     dry     at or below this it is ready for water
     crit    at or below this it is suffering
     wet     above this the roots are short of air
     soak    where a full watering leaves the soil
     wetTol  hours the roots can sit wet before rot starts
     dryTol  hours it can sit bone dry before it loses health
     light   how well it grows in low, medium and bright light (1 is best)
     rate    new leaves a day when everything is right
     max     most leaves it carries,  mature  leaves grown before it counts as grown up
     hunger  plant food used in a day while growing
     pest    chance of a pest turning up on any day */
  G.SPECIES = {
    pothos: {
      name: 'Golden Pothos', latin: 'Epipremnum aureum', habit: 'trail', level: 1, price: 40,
      thirst: 30, dry: 40, crit: 12, wet: 70, soak: 95, wetTol: 34, dryTol: 30,
      light: [0.6, 1, 0.95], rate: 1.1, max: 16, mature: 9, hunger: 9, pest: 0.03, likes: 'gnats',
      leaf: { kind: 'heart', len: 40, wid: 35, base: '#6fbf3a', dark: '#4a9a2c', light: '#a5dd57', vein: '#8fd04b', splash: '#f4e27a', pattern: 'streak', amount: 0.3 },
      face: { eye: 'round', brow: 'none', mouth: 'grin' }, names: ['Goldie', 'Noodle', 'Wiggles', 'Fettuccine'],
      line: 'Happy to be here. Happy to be anywhere, really.',
      care: { water: 'When the top half of the soil is dry.', light: 'Medium to bright, but not direct sun. Copes with low light.', soil: 'Any loose houseplant mix.', tip: 'Long bare vines mean it wants more light or a trim.' },
      prop: 'Snip just below a node (the little bump where a leaf meets the stem). Roots grow from the node, not from the leaf.',
      fact: 'In the wild its leaves can grow longer than your arm. Indoors they stay small unless it has something to climb.'
    },
    snake: {
      name: 'Snake Plant', latin: 'Dracaena trifasciata', habit: 'sword', level: 2, price: 60,
      thirst: 14, dry: 18, crit: 2, wet: 55, soak: 80, wetTol: 62, dryTol: 120,
      light: [0.55, 0.9, 1], rate: 0.55, max: 9, mature: 6, hunger: 4, pest: 0.01, likes: 'mealy',
      leaf: { kind: 'sword', len: 118, wid: 19, base: '#5b9a4e', dark: '#39703c', light: '#8cc46a', vein: '#2f6238', splash: '#f2d648', pattern: 'bands', amount: 1 },
      face: { eye: 'narrow', brow: 'flat', mouth: 'line' }, names: ['Sarge', 'Stilts', 'Mr. Pointy', 'Blade'],
      line: 'I need very little. Please respect that.',
      care: { water: 'Only when the soil is dry all the way down.', light: 'Bright is best. Puts up with a dim corner.', soil: 'Gritty, fast draining mix.', tip: 'Far more snake plants die from too much water than too little.' },
      prop: 'Split a clump at the roots, or root a piece of leaf. Pieces of a yellow edged leaf usually grow back plain green.',
      fact: 'It opens its pores at night instead of by day, which saves water in dry places.'
    },
    pilea: {
      name: 'Chinese Money Plant', latin: 'Pilea peperomioides', habit: 'stalk', level: 2, price: 80,
      thirst: 27, dry: 38, crit: 12, wet: 70, soak: 95, wetTol: 34, dryTol: 30,
      light: [0.4, 0.9, 1], rate: 1.1, max: 14, mature: 9, hunger: 8, pest: 0.03, likes: 'mealy',
      stem: 62, spread: 1.45, tilt: 0.3,
      leaf: { kind: 'coin', len: 36, wid: 36, base: '#58b368', dark: '#3a9152', light: '#97dc8b', vein: '#a6e39a', splash: '#d9f5b5', pattern: 'none', amount: 0 },
      face: { eye: 'big', brow: 'none', mouth: 'open' }, names: ['Penny', 'Dot', 'Bubbles', 'Nickel'],
      line: 'Hi hi hi! Is that sunshine for ME?',
      care: { water: 'When the top couple of centimetres are dry.', light: 'Bright, out of direct sun. Turn it each week so it grows evenly.', soil: 'Loose mix with some grit.', tip: 'Leaves curling into little bowls usually means the light is off.' },
      prop: 'Wait for baby plants to pop up around the base, then cut one free with a few roots attached.',
      fact: 'It spread around the world mostly through friends handing babies to friends.'
    },
    lily: {
      name: 'Peace Lily', latin: 'Spathiphyllum wallisii', habit: 'stalk', level: 3, price: 100,
      thirst: 34, dry: 54, crit: 26, wet: 84, soak: 98, wetTol: 40, dryTol: 26,
      light: [0.8, 1, 0.55], rate: 0.9, max: 12, mature: 7, hunger: 8, pest: 0.03, likes: 'gnats',
      stem: 48, spread: 0.95, tilt: 0.45, bloom: 'spathe',
      leaf: { kind: 'lance', len: 62, wid: 25, base: '#3f9b57', dark: '#277544', light: '#74c776', vein: '#2b7d48', splash: '#fff', pattern: 'none', amount: 0 },
      face: { eye: 'lash', brow: 'worry', mouth: 'small' }, names: ['Ophelia', 'Dramatica', 'Lady Droop', 'Blanche'],
      line: 'I am FINE. (I have fainted twice today.)',
      care: { water: 'Keep it lightly moist. It sags when thirsty and perks up within hours.', light: 'Low to medium. Direct sun burns the leaves.', soil: 'Rich mix that holds some water.', tip: 'Brown tips often come from minerals in tap water, or from too much plant food.' },
      prop: 'Lift it out of the pot and gently pull the clump into two, each with its own roots.',
      fact: 'The white "petal" is really a special leaf called a spathe. The true flowers are the tiny bumps on the spike.'
    },
    monstera: {
      name: 'Monstera', latin: 'Monstera deliciosa', habit: 'stalk', level: 4, price: 160,
      thirst: 26, dry: 36, crit: 10, wet: 70, soak: 95, wetTol: 38, dryTol: 36,
      light: [0.35, 0.85, 1], rate: 0.75, max: 9, mature: 6, hunger: 10, pest: 0.04, likes: 'mites',
      stem: 74, spread: 0.95, tilt: 1.15,
      leaf: { kind: 'monstera', len: 66, wid: 66, base: '#3fa04a', dark: '#277a3b', light: '#7ccc5c', vein: '#8fd873', splash: '#fff', pattern: 'none', amount: 0 },
      face: { eye: 'lid', brow: 'none', mouth: 'smirk' }, names: ['Big Steve', 'Swiss', 'Monty', 'Delilah'],
      line: 'Give me room. No, more room.',
      care: { water: 'When the top third of the soil is dry.', light: 'Bright, out of direct sun. More light means more splits.', soil: 'Chunky mix with bark.', tip: 'Baby leaves have no holes. The splits arrive as the plant grows up.' },
      prop: 'Cut below a node that has an aerial root. A leaf without a node will never become a plant.',
      fact: 'The holes may help light reach lower leaves and let strong wind pass through.'
    },
    hoya: {
      name: 'Wax Plant', latin: 'Hoya carnosa', habit: 'trail', level: 5, price: 200,
      thirst: 18, dry: 28, crit: 3, wet: 58, soak: 85, wetTol: 54, dryTol: 80,
      light: [0.25, 0.75, 1], rate: 0.75, max: 16, mature: 9, hunger: 5, pest: 0.06, likes: 'mealy', bloom: 'umbel',
      leaf: { kind: 'oval', len: 36, wid: 21, base: '#4c9f62', dark: '#2f7a4c', light: '#8fd48b', vein: '#6bbb74', splash: '#e4f3d8', pattern: 'fleck', amount: 0.5 },
      face: { eye: 'happy', brow: 'none', mouth: 'small' }, names: ['Honey', 'Aloha', 'Waxine', 'Clementine'],
      line: 'I will flower when I feel like it, dear.',
      care: { water: 'Let the soil dry out almost fully. The thick leaves store water.', light: 'Bright. Without it, no flowers.', soil: 'Very airy, chunky mix.', tip: 'Leave the old flower stalks on. New blooms come from the same spot each year.' },
      prop: 'Cut a vine with two nodes and stand it in water with one node under the surface.',
      fact: 'The star shaped flowers smell strongest at night, and can drip sweet nectar.'
    },
    alocasia: {
      name: 'Alocasia Polly', latin: 'Alocasia × amazonica', habit: 'stalk', level: 6, price: 260,
      thirst: 32, dry: 50, crit: 24, wet: 82, soak: 96, wetTol: 34, dryTol: 26,
      light: [0.3, 0.8, 1], rate: 0.65, max: 7, mature: 5, hunger: 10, pest: 0.12, likes: 'mites',
      stem: 78, spread: 0.85, tilt: 1.9,
      leaf: { kind: 'arrow', len: 66, wid: 40, base: '#2b6e4b', dark: '#17503a', light: '#4b9a66', vein: '#e9f5d6', splash: '#fff', pattern: 'none', amount: 0 },
      face: { eye: 'lash', brow: 'arch', mouth: 'smirk' }, names: ['Duchess', 'Polly', 'Vanessa', 'Her Leafiness'],
      line: 'I expected better service.',
      care: { water: 'Keep it evenly moist, never soggy. Soil should feel like a wrung out sponge.', light: 'Bright, out of direct sun.', soil: 'Chunky, fast draining mix.', tip: 'Check under the leaves for spider mites, who love dry indoor air.' },
      prop: 'Look for small round bulbs, called corms, in the soil. Keep one warm and damp until it sprouts.',
      fact: 'It often drops an old leaf when it makes a new one. That is normal, not a crisis.'
    },
    marble: {
      name: 'Marble Queen Pothos', latin: "Epipremnum aureum 'Marble Queen'", habit: 'trail', level: 5, price: 350, rare: true, parent: 'pothos',
      thirst: 26, dry: 38, crit: 12, wet: 68, soak: 95, wetTol: 34, dryTol: 30,
      light: [0.25, 0.8, 1], rate: 0.85, max: 16, mature: 9, hunger: 7, pest: 0.03, likes: 'gnats',
      leaf: { kind: 'heart', len: 40, wid: 35, base: '#7cc04c', dark: '#58a03c', light: '#b5e077', vein: '#e9f6c8', splash: '#fffbe6', pattern: 'marble', amount: 0.62 },
      face: { eye: 'happy', brow: 'arch', mouth: 'grin' }, names: ['Carrara', 'Stilton', 'Queenie', 'Vanilla'],
      line: 'No two of my leaves are the same. You may admire them.',
      care: { water: 'When the top half of the soil is dry.', light: 'Brighter than plain pothos.', soil: 'Loose houseplant mix.', tip: 'If new leaves come in plain green, give it more light and trim back to a patterned leaf.' },
      prop: 'Cut below a node on a well patterned stretch of vine. The pattern usually carries over.',
      fact: 'White patches have no chlorophyll, so they make no food. That is why it grows slowly.'
    },
    krimson: {
      name: 'Hoya Krimson Queen', latin: "Hoya carnosa 'Krimson Queen'", habit: 'trail', level: 7, price: 450, rare: true, parent: 'hoya',
      thirst: 17, dry: 28, crit: 3, wet: 58, soak: 85, wetTol: 54, dryTol: 80,
      light: [0.2, 0.7, 1], rate: 0.65, max: 16, mature: 9, hunger: 5, pest: 0.06, likes: 'mealy', bloom: 'umbel',
      leaf: { kind: 'oval', len: 36, wid: 21, base: '#4c9f62', dark: '#2f7a4c', light: '#8fd48b', vein: '#6bbb74', splash: '#ffe3dd', edge: '#ff9fb0', pattern: 'margin', amount: 0.5 },
      face: { eye: 'lash', brow: 'none', mouth: 'small' }, names: ['Ruby', 'Blush', 'Rosalind', 'Tiara'],
      line: 'Pink is not a phase.',
      care: { water: 'Let the soil dry out almost fully.', light: 'Bright. New leaves turn pinker in good light.', soil: 'Very airy, chunky mix.', tip: 'Fresh leaves start out pink, then fade to cream at the edges.' },
      prop: 'Cut a vine with two nodes and root it in water.',
      fact: "It has a mirror image twin called 'Krimson Princess', with the cream in the middle and green at the edge."
    },
    pink: {
      name: 'Pink Princess', latin: "Philodendron erubescens 'Pink Princess'", habit: 'stalk', level: 8, price: 600, rare: true,
      thirst: 26, dry: 38, crit: 12, wet: 70, soak: 95, wetTol: 36, dryTol: 34,
      light: [0.2, 0.75, 1], rate: 0.65, max: 10, mature: 6, hunger: 9, pest: 0.05, likes: 'mites',
      stem: 66, spread: 0.95, tilt: 1.0,
      leaf: { kind: 'heart', len: 58, wid: 46, base: '#45594a', dark: '#2c3d36', light: '#6e8a66', vein: '#7d9c77', splash: '#ff8fb8', pattern: 'sector', amount: 0.5 },
      face: { eye: 'lash', brow: 'arch', mouth: 'grin' }, names: ['Bubblegum', 'Dolly', 'Peony', 'Miss Thing'],
      line: 'Photos from my left side only, please.',
      care: { water: 'When the top third of the soil is dry.', light: 'Bright, to keep the pink coming.', soil: 'Chunky mix with bark.', tip: 'A leaf that is all pink looks great but cannot feed itself, and will not last.' },
      prop: 'Cut below a node on a stem that shows both pink and green.',
      fact: 'The pink comes and goes at random. Each leaf is a surprise.'
    },
    thai: {
      name: 'Thai Constellation', latin: "Monstera deliciosa 'Thai Constellation'", habit: 'stalk', level: 9, price: 800, rare: true, parent: 'monstera',
      thirst: 23, dry: 34, crit: 10, wet: 66, soak: 94, wetTol: 34, dryTol: 36,
      light: [0.2, 0.75, 1], rate: 0.6, max: 9, mature: 6, hunger: 9, pest: 0.05, likes: 'mites',
      stem: 74, spread: 0.95, tilt: 1.15,
      leaf: { kind: 'monstera', len: 66, wid: 66, base: '#3fa04a', dark: '#277a3b', light: '#7ccc5c', vein: '#c5e8a0', splash: '#fff6cf', pattern: 'speckle', amount: 0.55 },
      face: { eye: 'lid', brow: 'arch', mouth: 'smirk' }, names: ['Nova', 'Orion', 'Stardust', 'Cosmo'],
      line: 'I contain galaxies. And one spider mite, once.',
      care: { water: 'When the top third is dry. Its roots rot easily, so never rush it.', light: 'Bright, out of direct sun.', soil: 'Very chunky mix.', tip: 'White areas brown first when something is wrong, so treat them as an early warning.' },
      prop: 'Cut below a node. Go slowly, since pale cuttings root more slowly than green ones.',
      fact: 'It was first developed in a plant lab in Thailand, and its starry pattern is stable from leaf to leaf.'
    },
    frydek: {
      name: 'Variegated Frydek', latin: "Alocasia micholitziana 'Frydek'", habit: 'stalk', level: 10, price: 1000, rare: true, parent: 'alocasia',
      thirst: 30, dry: 50, crit: 24, wet: 82, soak: 96, wetTol: 32, dryTol: 26,
      light: [0.2, 0.75, 1], rate: 0.55, max: 7, mature: 5, hunger: 9, pest: 0.12, likes: 'mites',
      stem: 80, spread: 0.85, tilt: 1.9,
      leaf: { kind: 'arrow', len: 70, wid: 42, base: '#1f7a4a', dark: '#0f5636', light: '#46a868', vein: '#f3fae6', splash: '#fdfdf0', pattern: 'sector', amount: 0.55 },
      face: { eye: 'narrow', brow: 'arch', mouth: 'small' }, names: ['Velvet', 'Sir Reginald', 'Porcelain', 'Empress'],
      line: 'One does not simply mist me.',
      care: { water: 'Evenly moist, never soggy.', light: 'Bright, out of direct sun.', soil: 'Chunky, fast draining mix.', tip: 'Velvet leaves mark easily. Dust them with a soft dry brush.' },
      prop: 'Grow it on from corms. Not every baby will be patterned.',
      fact: 'The velvet look comes from tiny bumps all over the leaf that bend the light.'
    }
  };
  for (const id in G.SPECIES) G.SPECIES[id].id = id;

  /* breath: how fast soil dries in this pot. Bare clay lets water out through its walls, glazed pots do not. */
  G.POTS = {
    clay: { name: 'Terracotta', price: 0, color: '#d9743f', shade: '#b4552a', light: '#f09a63', pattern: 'plain', breath: 1.15, note: 'Bare clay breathes, so soil dries about 15% faster.' },
    sky: { name: 'Sky Glaze', price: 45, color: '#57b7dc', shade: '#3590b8', light: '#93daf2', pattern: 'drip', breath: 1, note: 'Glazed. Holds moisture a little longer than bare clay.' },
    sunny: { name: 'Sunny Stripe', price: 60, color: '#ffcf45', shade: '#e0a11f', light: '#ffe88c', pattern: 'stripe', breath: 1, note: 'Glazed. Holds moisture a little longer than bare clay.' },
    dots: { name: 'Polka Pop', price: 75, color: '#f2718a', shade: '#cc4c69', light: '#ffa7b6', pattern: 'dots', breath: 1, note: 'Glazed. Holds moisture a little longer than bare clay.' },
    kitty: { name: 'Kitty Cachepot', price: 140, color: '#f7ead2', shade: '#d8c19c', light: '#fffaf0', pattern: 'kitty', breath: 1, note: 'Glazed, with ears. The ears do nothing. The ears are perfect.' },
    moon: { name: 'Midnight Moon', price: 180, color: '#5a549e', shade: '#3e3978', light: '#8a83cf', pattern: 'moon', breath: 1, note: 'Glazed. Looks best under fairy lights.' },
    gold: { name: 'Golden Drip', price: 320, color: '#fdf6ea', shade: '#d9ccb8', light: '#ffffff', pattern: 'gold', breath: 1, note: 'Glazed porcelain for plants with expensive taste.' }
  };

  G.ROOM = {
    lampShelf: { name: 'Shelf grow light', kind: 'lamp', row: 'shelf', price: 150, level: 3, note: 'Turns the shelf from medium light into bright light.' },
    lampFloor: { name: 'Floor grow lamp', kind: 'lamp', row: 'floor', price: 120, level: 2, note: 'Turns the dim corner into medium light.' },
    jar2: { name: 'Second rooting jar', kind: 'jar', price: 90, level: 3, note: 'Root two cuttings at the same time.' },
    wallMint: { name: 'Minty tiles', kind: 'wall', wall: 'mint', price: 90, level: 1, note: 'Cool green tiles for the back wall.' },
    wallLemon: { name: 'Lemon gingham', kind: 'wall', wall: 'lemon', price: 110, level: 2, note: 'Checked yellow, like a picnic blanket.' },
    wallNight: { name: 'Starry plum', kind: 'wall', wall: 'night', price: 160, level: 4, note: 'Deep plum with little gold stars.' },
    rug: { name: 'Woven rug', kind: 'deco', price: 60, level: 1, note: 'Warms up the floor.' },
    bunting: { name: 'Leaf bunting', kind: 'deco', price: 50, level: 1, note: 'A string of paper flags over the window.' },
    fairy: { name: 'Fairy lights', kind: 'deco', price: 90, level: 2, note: 'They twinkle, most of all after dark.' },
    disco: { name: 'Disco ball', kind: 'deco', price: 220, level: 4, note: 'Throws spots of light around the room.' },
    cat: { name: 'Biscuit the cat', kind: 'deco', price: 300, level: 5, note: 'Naps on the floor. Has promised not to chew anything.' }
  };
  G.WALLS = { coral: 'Coral stripes', mint: 'Minty tiles', lemon: 'Lemon gingham', night: 'Starry plum' };

  G.SUPPLIES = {
    food: { name: 'Plant food', amount: 3, price: 15, note: 'Three doses. For healthy, growing plants only.' },
    spray: { name: 'Neem spray', amount: 2, price: 18, note: 'Two sprays. Most pests need two, on different days.' },
    soil: { name: 'Fresh potting mix', amount: 1, price: 20, note: 'One bag. For bigger pots, or to save rotting roots.' },
    rain: { name: 'Rain check', amount: 1, price: 60, max: 2, note: 'Covers one missed day so your streak survives. Hold up to two.' }
  };

  /* Spots in the room. light: 1 low, 2 medium, 3 bright. */
  G.SPOTS = [
    { id: 'sill1', row: 'sill' }, { id: 'sill2', row: 'sill' }, { id: 'sill3', row: 'sill', price: 80 },
    { id: 'shelf1', row: 'shelf' }, { id: 'shelf2', row: 'shelf' }, { id: 'shelf3', row: 'shelf', price: 80 },
    { id: 'floor1', row: 'floor' }, { id: 'floor2', row: 'floor', price: 60 }
  ];
  G.ROWS = {
    sill: { name: 'Window sill', light: 3 },
    shelf: { name: 'Wall shelf', light: 2 },
    floor: { name: 'Shady corner', light: 1 }
  };
  G.LIGHT_NAMES = ['', 'Low light', 'Medium light', 'Bright light'];

  G.PESTS = {
    mites: { name: 'Spider mites', color: '#d8452e', about: 'Tiny red dots and fine webs. They love warm, dry air.' },
    mealy: { name: 'Mealybugs', color: '#f7f3ea', about: 'White fluffy blobs that hide where leaf meets stem.' },
    gnats: { name: 'Fungus gnats', color: '#4b4038', about: 'Small flies that breed in soil that stays wet.' }
  };

  G.AWARDS = [
    { id: 'firstleaf', name: 'Look, a leaf!', text: 'Grow your first new leaf', stat: 'leaves', goal: 1, coins: 15 },
    { id: 'leaves25', name: 'Leaf peeper', text: 'Grow 25 new leaves', stat: 'leaves', goal: 25, coins: 60 },
    { id: 'leaves100', name: 'Canopy', text: 'Grow 100 new leaves', stat: 'leaves', goal: 100, coins: 200 },
    { id: 'grown', name: 'All grown up', text: 'Raise a plant to full maturity', stat: 'matured', goal: 1, coins: 60 },
    { id: 'patience', name: 'Watched pot', text: 'Leave a plant alone 10 times because the soil was fine', stat: 'patience', goal: 10, coins: 50 },
    { id: 'cutting', name: 'Snip snip hooray', text: 'Root a cutting', stat: 'rooted', goal: 1, coins: 40 },
    { id: 'cutting5', name: 'Family tree', text: 'Root 5 cuttings', stat: 'rooted', goal: 5, coins: 120 },
    { id: 'nurse', name: 'Plant nurse', text: 'Bring a very sick plant back to health', stat: 'recovered', goal: 1, coins: 60 },
    { id: 'rot', name: 'Root canal', text: 'Save a plant from root rot', stat: 'rotsaved', goal: 1, coins: 50 },
    { id: 'pests', name: 'Shoo!', text: 'Clear up a pest problem', stat: 'pestsgone', goal: 1, coins: 40 },
    { id: 'streak3', name: 'Taking root', text: 'Reach a 3 day streak', stat: 'beststreak', goal: 3, coins: 30 },
    { id: 'streak7', name: 'Full week', text: 'Reach a 7 day streak', stat: 'beststreak', goal: 7, coins: 75 },
    { id: 'streak30', name: 'Evergreen', text: 'Reach a 30 day streak', stat: 'beststreak', goal: 30, coins: 300 },
    { id: 'collect3', name: 'Three is company', text: 'Own 3 kinds of plant', stat: 'kinds', goal: 3, coins: 40 },
    { id: 'collect7', name: 'Indoor jungle', text: 'Own 7 kinds of plant', stat: 'kinds', goal: 7, coins: 150 },
    { id: 'rare', name: 'Rare find', text: 'Own a rare plant', stat: 'rares', goal: 1, coins: 80 },
    { id: 'quiz10', name: 'Green brain', text: 'Answer 10 of the professor\u2019s questions correctly', stat: 'quizright', goal: 10, coins: 60 },
    { id: 'decor', name: 'Nest builder', text: 'Buy 4 things for the room', stat: 'decor', goal: 4, coins: 60 }
  ];

  /* First answer is always the right one here. The game shuffles them. */
  G.QUIZ = [
    { q: 'You push a finger into the soil and it feels cool and damp. Your pothos was watered three days ago. What now?', a: ['Wait and check again in a day or two', 'Water it, three days is long enough', 'Give it half a glass to be safe'], why: 'Go by the soil, not the calendar. Damp soil still holds air and water, and adding more pushes the air out.' },
    { q: 'Leaves are yellow and droopy, but the soil is soaking wet. What is most likely?', a: ['The roots are rotting', 'It is thirsty', 'It needs plant food'], why: 'Rotten roots cannot drink, so the plant wilts even though it stands in water. More water makes it worse.' },
    { q: 'What does overwatering really mean?', a: ['Watering too often', 'Pouring too much at one time', 'Using water that is too cold'], why: 'A deep soak that drains out is healthy. Trouble starts when the soil never gets a chance to dry.' },
    { q: 'Why do pots need a hole in the bottom?', a: ['So extra water can drain away', 'So roots can escape', 'So you can see the soil'], why: 'Without a hole, water collects at the bottom where you cannot see it, right where the roots are.' },
    { q: 'Which plant is happiest being ignored for two weeks?', a: ['Snake plant', 'Peace lily', 'Alocasia'], why: 'Snake plants store water in their thick leaves and prefer dry soil between drinks.' },
    { q: 'You want to root a monstera cutting. What must it have?', a: ['A node', 'A split leaf', 'A flower'], why: 'New roots and stems only grow from a node. A leaf on its own may live for months but never grows.' },
    { q: 'When is a good time to feed a plant?', a: ['When it is healthy and growing', 'When it is sick', 'Right after it has dried out'], why: 'Plant food is not medicine. On stressed or dry roots, the salts can burn.' },
    { q: 'How much bigger should the next pot be?', a: ['One size up', 'As big as possible', 'The same size'], why: 'Extra soil with no roots in it stays wet for a long time, which can lead to rot.' },
    { q: 'Little flies keep hovering over your pots. What helps most?', a: ['Letting the top of the soil dry out', 'Watering more often', 'Moving the pots together'], why: 'Fungus gnats lay eggs in damp soil. A dry top layer breaks the cycle.' },
    { q: 'A new monstera leaf has no holes. Why?', a: ['The plant is still young', 'It is ill', 'It was watered too much'], why: 'Young monsteras grow plain heart shaped leaves. Splits come with age and good light.' },
    { q: 'Your plant sits far from the window. How should watering change?', a: ['Water less often', 'Water more often', 'No change'], why: 'In low light a plant grows and drinks slowly, so the soil stays wet longer.' },
    { q: 'What makes white patches on leaves a mixed blessing?', a: ['They cannot make food', 'They attract bugs', 'They need more water'], why: 'White areas have no chlorophyll. The green parts have to feed the whole plant.' },
    { q: 'Can a yellow leaf turn green again?', a: ['Almost never', 'Yes, with plant food', 'Yes, with more water'], why: 'Once a leaf yellows, the plant has taken back most of what it can. Snip it and fix the cause.' },
    { q: 'You treated spider mites once. What next?', a: ['Treat again a few days later', 'Nothing, they are gone', 'Throw the plant out'], why: 'One spray misses the eggs. A second round catches the ones that hatched.' },
    { q: 'Roots are circling the pot and poking out of the bottom. What does it want?', a: ['A slightly bigger pot', 'More water every day', 'A darker spot'], why: 'It is rootbound. With no room for new roots, growth slows down.' },
    { q: 'What happens in a bare clay pot compared to a glazed one?', a: ['The soil dries faster', 'The soil stays wet longer', 'Nothing changes'], why: 'Water passes through unglazed clay and evaporates from the sides.' },
    { q: 'Your peace lily has collapsed over the edge of its pot and the soil is dry. What do you do?', a: ['Give it a good soak', 'Repot it at once', 'Cut it to the ground'], why: 'Peace lilies faint when thirsty, and usually stand back up within a few hours of a drink.' },
    { q: 'Many houseplants, such as pothos and monstera, are harmful to whom?', a: ['Cats and dogs that chew them', 'Nobody, all houseplants are safe', 'Only other plants'], why: 'They contain tiny needle shaped crystals that hurt the mouth and stomach. Keep them out of reach.' },
    { q: 'Leaf tips are turning brown and crisp just after a big dose of plant food. What helps?', a: ['Rinse the soil with plenty of plain water', 'Add a bit more food', 'Stop watering'], why: 'Extra plant food leaves salt behind. Plain water washes it out through the bottom of the pot.' },
    { q: 'All the stems lean hard toward the window. What is an easy fix?', a: ['Turn the pot a little each week', 'Water one side only', 'Tie it to the wall'], why: 'Plants grow toward light. Regular turns keep growth even.' }
  ];

  G.TOOLS = [
    { id: 'finger', name: 'Check soil', hint: 'Tap a plant to feel its soil' },
    { id: 'water', name: 'Water', hint: 'Tap a plant to give it a full soak' },
    { id: 'food', name: 'Plant food', hint: 'Tap a healthy, growing plant to feed it', supply: 'food' },
    { id: 'snip', name: 'Scissors', hint: 'Tap a plant to trim yellow leaves or take a cutting' },
    { id: 'spray', name: 'Bug spray', hint: 'Tap a plant that has pests', supply: 'spray' },
    { id: 'trowel', name: 'Repot', hint: 'Tap a plant that is cramped or has rotting roots', supply: 'soil' },
    { id: 'glove', name: 'Move', hint: 'Tap a plant, then tap where it should go' }
  ];
})(globalThis.Rootmates = globalThis.Rootmates || {});
