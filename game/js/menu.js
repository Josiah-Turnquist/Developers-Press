'use strict';
/* Every page: the title, pause, settings, how to play, the tapes, and the page where you make your dog.
   A page is things lying on something: the hood of the truck, his blanket by the fire, the wall of the bus, or the bottom of the ice box. */

const Menu = {
  hide() { $('menu').hidden = true; $('over').hidden = true; },

  /* ---- the title ---- */
  began() { const s = Game.saved; return s && !s.done && !(s.ch === 0 && s.at === 0); },
  TAG: 'A survival game about a man, his Australian shepherd, and what everybody left behind.',
  title() {
    const m = $('menu'), s = Game.saved, r = Game.run, focus = document.activeElement && m.contains(document.activeElement) ? [...m.querySelectorAll('button')].indexOf(document.activeElement) : 0; m.textContent = ''; m.hidden = false; m.style.visibility = ''; $('over').hidden = true; this.backTo = null;
    const L = [], began = this.began(), face = () => { const k = Booth.dogKey(Dog.b, 'grown') + 'happy'; return Booth.kept[k] ? pola(Booth.copy(k)) : null; }, look = d => JSON.stringify([d.coat, d.eyes, d.spot]) === JSON.stringify([Game.dogInfo.coat, Game.dogInfo.eyes, Game.dogInfo.spot]);
    const story = () => { Game.dogInfo.name = 'the pup'; Dog.trust = 30; Story.begin(0, 0); }, on = () => Survive.begin(r);
    if (began) L.push({ text: 'Keep going', small: `Tape ${s.ch + 1}: ${CHAPTERS[s.ch].title}, with ${s.dog.name}`, face: look(s.dog) && face(), fn: () => { Object.assign(Game.dogInfo, s.dog); Dog.trust = s.trust || 45; Story.begin(s.ch, s.at, s.kit); } });
    if (r) L.push({ text: 'Back out there', small: `Day ${r.day}, with ${r.dog.name}`, face: !began && look(r.dog) && face(), fn: on });
    const more = [], extra = L.length > 0; if (extra) more.push({ text: 'New story', fn: story }, { text: r ? 'New run' : 'Survive', fn: () => this.newRun() }); else L.push({ text: 'Start the story', small: 'Raise him. Lose him. Find him.', face: face(), fn: story }, { text: 'Just survive', small: 'No story. See how long you two last.', fn: () => this.newRun() });
    more.push({ text: 'The tapes', fn: () => this.chapters() }, { text: 'How to play', fn: () => this.help() }, { text: 'Settings', fn: () => this.settings() });
    const rows = el('div', 'strips'), two = el('div', 'two'); L.forEach((o, i) => rows.append(strip({ ...o, main: !i, face: i ? null : o.face }))); two.append(...more.map(strip)); rows.append(two);
    const share = el('claude-share', '', strip({ text: 'Share', fn() {} })); share.hidden = true; two.append(share);      // on claude.ai this shows itself and opens the site's own Share page. Anywhere else it stays hidden
    const logo = el('img'); logo.src = 'pictures/box/logo.webp'; logo.alt = 'Scraps'; m.append(el('div', 'pole'), el('h1', 'brand', logo), el('div', 'hang', el('p', 'sub', this.TAG), rows)); (m.querySelectorAll('button')[focus] || m.querySelector('button')).focus({ preventScroll: true });
  },

  /* ---- pages ---- */
  /* title goes on the road sign. fill puts things on the page, back is where "Back" goes.
     o: on (hood, blanket, wall or icebox), dark (by the fire), aside (a few words next to the sign), cls */
  open(title, fill, back, o = {}) {
    const p = el('section', 'page ' + (o.cls || '')), body = el('div', 'body'), h = el('div', 'head'); if (back) { const b = strip({ text: 'Back', icon: 'back', cls: 'nav', fn: back }); b.dataset.name = 'Back'; h.append(b); } h.append(el('h2', title.length > 13 ? 'plate long' : 'plate', title)); if (o.aside) h.append(el('p', 'aside', o.aside)); fill(body, h); p.append(h, body); this.put(p, back, o);
  },
  /* What the dog brought him: his ball or a stick at the edge of the page, and a leaf or two that came in with him. Somewhere else on every page. */
  brought(t, seed) {
    const r = makeRandom(seed), side = r() < .4 ? 1 : -1, put = (cls, x, y, turn) => { const m = el('i', cls); m.style.left = (side > 0 ? x : 100 - x) + '%'; m.style.top = y + '%'; m.style.rotate = turn + 'deg'; t.append(m); };
    if (r() < .55) put('ball', 3 + r() * 3, 93 + r() * 3, 0); else put('stick', 9 + r() * 5, 95 + r() * 2, r() * 40 - 20);
    put('leaf', 93 + r() * 4, 88 + r() * 6, r() * 80 - 40); if (r() < .7) put('leaf two', 24 + r() * 14, 95 + r() * 3, r() * 80 - 40);
  },
  put(p, back, o = {}) { const v = $('over'), t = el('div', `table ${o.on || 'hood'}${o.dark ? ' dark' : ''}`); v.textContent = ''; if (!['wall', 'icebox'].includes(o.on)) this.brought(t, (p.querySelector('.plate') || p).textContent.length * 7 + 3); v.append(t, p); v.hidden = false; $('menu').style.visibility = 'hidden'; this.backTo = back; if (o.focus !== false) this.first(p); },
  first(p) { const f = p.querySelector('.body button.main') || p.querySelector('.body button:not(:disabled), .body input') || p.querySelector('button'); if (f) f.focus({ preventScroll: true }); },
  back() { $('over').hidden = true; $('menu').style.visibility = ''; this.backTo = null; if (this.paused) this.pause(true); else if (!$('menu').hidden) this.title(); },

  /* Survive with the dog you already have, or make a new one. */
  newRun() {
    const D = Game.dogInfo, known = Game.saved && D.name && D.name !== 'the pup', go = () => Survive.begin(); if (!known) { Survive.make(go); return; }
    this.open('Who is coming?', s => {
      const one = (card, text, small, fn, main) => el('div', '', card, strip({ text, small, fn, main })), blank = el('div', '', '?');
      s.append(el('div', 'pals', one(pola(Booth.copy(Booth.dogKey(Dog.b, 'grown') + 'happy'), D.name), `Take ${D.name}`, 'You two know each other', go, true), one(pola(blank, '', 'blank'), 'A new dog', 'Pick the name, the coat, the eyes', () => { $('over').hidden = true; Survive.make(go); })));
    }, () => this.back());
  },

  /* The tapes: one for every chapter, on a shelf. The one you are looking at has its picture next to it. */
  chapters() {
    const best = Game.saved ? Game.saved.best || 0 : 0, at = this.paused && !Story.free ? Story.ch : Math.min(best, CHAPTERS.length - 1);
    const play = i => { this.paused = false; if (!Game.dogInfo.name || Game.dogInfo.name === 'the pup') Game.dogInfo.name = 'Scout'; Dog.trust = [30, 55, 70, 74, 76, 80, 88, 100][i]; Story.begin(i, 0); };
    this.open('The tapes', s => {
      const spines = el('div', 'spines'), pic = el('img', 'shot'), words = el('b'), now = el('div', 'now', el('div', 'pola', pic, words), strip({ text: 'Play this one', icon: 'play', main: true, sound: 'clunk', fn: () => play(this.tape) }));
      const show = i => { if (this.tape === i && pic.src) return; this.tape = i; [...spines.children].forEach((b, j) => b.classList.toggle('on', j === i)); pic.alt = ''; pic.src = `pictures/${i + 1}.webp`; words.textContent = CHAPTERS[i].about; }; this.tape = -1;
      CHAPTERS.forEach((c, i) => { const b = pointed(el('button', 'spine', el('u', '', String(i + 1)), el('span', 't', c.title), i < best ? sign('check') : '')); b.onfocus = () => show(i); let was = -1; b.addEventListener('pointerdown', () => { was = this.tape; }); b.onclick = e => { Sound.start(); Sound.clunk(); if (Input.kind === 'touch' && e.detail && was !== i) show(i); else play(i); }; spines.append(b); });
      s.append(el('div', 'shelf', spines, now)); show(at);
    }, () => this.back(), { focus: false }); const b = $('over').querySelectorAll('.spine')[at]; if (b) b.focus({ preventScroll: true });
  },

  /* What the keys do, for whatever you are playing with. */
  help() {
    const D = Game.dogInfo, girl = D.sex === 'girl', him = girl ? 'her' : 'him', He = girl ? 'She' : 'He', touch = Input.kind === 'touch', pad = Input.kind === 'pad', me = Booth.man(), you = Booth.dog(Dog.b, Dog.stage, 'happy') + 'happy';
    this.open('How to play', s => {
      const keys = L => { const d = el('dl'); for (const [k, text] of L) { const t = el('dt'); for (const q of [].concat(k)) t.append(typeof q !== 'string' ? q : /^[A-Z]/.test(q) ? el('span', 'cap', q) : touch ? sign(Hud.SIGN[q] || q) : keyCap(q)); d.append(t, el('dd', '', text)); } return d; }, face = k => (Booth.kept[k] ? pola(Booth.copy(k)) : '');
      const walk = touch ? 'Drag the cap on the left. All the way out is running' : 'Walk', look = touch ? 'Drag on the right side' : 'Look around', eye = touch ? sign('look') : pad ? 'Right stick' : sign('mouse'), feet = touch ? sign('go') : pad ? 'Left stick' : ['W', 'A', 'S', 'D'], or = t => (touch || pad ? '' : t);
      const man = [[feet, walk], [eye, look], ...(touch ? [] : [['run', 'Run']]), ['use', touch ? 'The big lid does what it says on it' : 'Do what it says on the tape'], ['pack', 'Your pack: eat, drink, make things'], ['call', `Whistle. ${He} comes back to you`], ['one', `Go there, or get that rabbit${or(' (or click)')}`], ['two', 'Bring the sheep'], ['three', `Stay${or(' (or right click)')}`], ['pet', `Pet ${him}, or hold ${him} close to warm up`], ['home', 'Take me home'], ['low', 'Get low. Thick brush hides you'], ['swap', 'Be the dog, and back again']];
      const smell = el('span', '', 'Smell:'); for (const [c, t] of [['#ffc64a', 'your man'], ['#63b4ff', 'food'], ['#f4f7f9', 'strangers']]) { const dot = el('i', 'dot'); dot.style.background = c; smell.append(dot, t); }
      const dog = [['mouse1', `Bark${or(' (or click)')}`], ['smell', smell], ['jump', 'Jump'], ...(touch ? [] : [['run', 'Run hard']]), ['low', 'Get low and creep']], rules = el('div', 'paper rules');
      for (const [icon, text] of [['water', 'Boil river water, or it makes you sick.'], ['food', 'Search the cars. Hunt, fish, pick berries.'], ['warm', 'Get wood before dark. Nights are long.'], ['box', 'Cloth, tape and scrap fix nearly anything.'], ['health', 'If one of you goes down, the other helps.']]) rules.append(el('div', '', sign(icon), el('span', '', text)));
      const two = el('div', 'card', el('h3', '', face(you), 'When you are the dog'), keys(dog)); s.append(el('div', 'howto', el('div', 'card', el('h3', '', face(me), 'When you are the man'), keys(man)), el('div', 'col', rules, two)));
    }, () => this.back(), { focus: false, cls: 'how', aside: touch ? '' : pad ? 'The keyboard and mouse work too.' : 'If the mouse does not turn the view, hold the button and drag. A game controller works too.' });
    $('over').querySelector('.nav').focus({ preventScroll: true });
  },

  /* His tape deck. Three sliders, and a list of the rest. */
  settings() {
    const O = Game.options; this.open('Settings', s => {
      const deck = el('div', 'deck'), list = el('div', 'card tall choices');
      const slide = (row, name, v, a, b, fn) => { const i = el('input'), l = el('label', 'flag', name, Ink.loop(row + 5)); i.type = 'range'; i.min = a; i.max = b; i.step = .05; i.value = v; i.id = 's' + row; l.htmlFor = i.id; i.style.top = l.style.top = [30.7, 52, 73.3][row] + '%'; i.oninput = () => { fn(+i.value); Game.keep(false); }; pointed(i); deck.append(i, l); };
      const choose = (name, small, L, now, fn) => { const p = el('div', 'pick'); p.setAttribute('role', 'group'); p.setAttribute('aria-label', name); for (const [k, t] of L) { const b = strip({ text: t, sound: 'mark', fn: () => { fn(k); Game.keep(false); for (const q of p.children) q.setAttribute('aria-pressed', q === b); } }); b.setAttribute('aria-pressed', k === now); p.append(b); } list.append(el('div', '', el('h3', '', name, small ? el('small', '', ' ' + small) : ''), p)); };
      slide(0, 'Sound', O.sound, 0, 1, v => { O.sound = v; Sound.setLevel(v); }); slide(1, 'Music', O.song, 0, 1, v => { O.song = v; Sound.setSong(v); }); slide(2, 'Look speed', O.look, .3, 2.5, v => { O.look = Cam.look = v; });
      if (document.fullscreenEnabled) choose('Window', '', [[false, 'Normal'], [true, 'Full screen']], !!document.fullscreenElement, k => { (k ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => this.settings()); });
      choose('Looking up and down', '', [[false, 'Normal'], [true, 'Flipped']], O.flip, k => { O.flip = Cam.flip = k; }); choose('Picture', '(pick Fast if the game is slow)', [['', 'You decide'], ['low', 'Fast'], ['medium', 'Better'], ['high', 'Best']], O.detail, k => { O.detail = k; Game.auto = !k; if (k) Game.setDetail(k); });
      choose('Names of the keys', '', [['', 'Hide ones I know'], ['all', 'Always show']], O.hints || '', k => { O.hints = k; }); choose('Wolves at night', '', [[true, 'Yes'], [false, 'No thanks']], O.wolves, k => { O.wolves = k; if (!k) Wolves.clear(); });
      s.append(el('div', 'dials', deck, list));
    }, () => this.back());
  },

  /* ---- pause: the moment you stopped, as a picture on the hood ---- */
  paused: false, backTo: null,
  pause(stay) {
    if (Hud.reading) return Hud.reading.shut(); if (Camp.up) return Camp.close(); if (!$('over').hidden && this.backTo && !stay) return this.backTo(); if (this.paused && !stay) return this.resume(); if (Game.state !== 'play' && !this.paused) return; if (Maker.open_ || Hud.asking) return;
    if (!stay || !this.shot) { this.shot = Booth.now(); Sound.snapshot(); } this.paused = true; Game.state = 'pause'; Input.on = false; Input.clear(); Input.unlock(); document.body.classList.remove('playing'); $('pause').hidden = true; if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level * .25, Sound.ctx.currentTime + .35, .1);
    const C = CHAPTERS[Story.ch], goal = Hud.said && Hud.said[0], L = [{ text: 'Keep going', icon: 'play', main: true, fn: () => this.resume() }];
    if (!Story.free) L.push({ text: 'Start this part over', icon: 'again', fn: () => { this.resume(); Story.fail('From the top.'); } }, { text: 'The tapes', icon: 'list', fn: () => this.chapters() });
    L.push({ text: 'How to play', icon: 'help', fn: () => this.help() }, { text: 'Settings', icon: 'gear', fn: () => this.settings() }, { text: 'Leave', small: Story.free ? 'You can come back to the last morning' : 'Your place is saved', icon: 'leave', fn: () => { this.paused = false; this.loud(); Game.title(); } });
    this.open('Rest area', s => { const right = el('div', 'right'), r = el('div', 'strips'); if (goal) right.append(el('div', 'card todo', sign('square'), el('span', '', Hud.names(goal)))); for (const o of L) r.append(strip(o)); right.append(r); s.append(el('div', 'stop', pola(this.shot, Story.free ? `Day ${Clock.day}, me and ${Game.dogInfo.name}` : C.title, 'held'), right)); }, null, { cls: 'paused' });
  },
  loud() { if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level, Sound.ctx.currentTime, .1); },
  resume() { this.paused = false; this.shot = null; $('over').hidden = true; Game.state = 'play'; document.body.classList.add('playing'); $('pause').hidden = false; this.backTo = null; this.loud(); Input.on = true; Input.clear(); Input.lock(); $('view').focus({ preventScroll: true }); },

  /* ---- arrow keys and game controllers work every page: move to whatever is closest in that direction ---- */
  page() { return ['over', 'found', 'choice', 'maker', 'menu'].map($).find(e => !e.hidden) || null; },
  go(dx, dy) {
    const p = this.page(); if (!p) return false; const L = [...p.querySelectorAll('button:not(:disabled), input')].filter(e => e.getClientRects().length), now = document.activeElement; if (!L.length) return true; const to = e => { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); return true; }; if (!L.includes(now)) return to(L[0]);
    const a = now.getBoundingClientRect(); let best = null, least = 1e9;
    for (const e of L) { if (e === now) continue; const b = e.getBoundingClientRect(), cx = (b.left + b.right - a.left - a.right) / 2, cy = (b.top + b.bottom - a.top - a.bottom) / 2, ahead = dx ? cx * dx : cy * dy, gap_ = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom, aside = dx ? Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom) : Math.max(a.left, b.left) - Math.min(a.right, b.right); if (ahead < 5 || gap_ < -16) continue; const v = Math.max(0, gap_) + Math.max(0, aside) * 3 + Math.abs(dx ? cy : cx) * .3; if (v < least) { least = v; best = e; } }
    return best ? to(best) : dy ? to(dy > 0 ? L[0] : L[L.length - 1]) : true;
  },
  padKey(i) {
    const e = document.activeElement; if (i === 14 || i === 15) { if (e && e.type === 'range') { e.value = +e.value + (i === 15 ? .1 : -.1); e.dispatchEvent(new Event('input')); } else this.go(i === 15 ? 1 : -1, 0); } else if (i === 12) this.go(0, -1); else if (i === 13) this.go(0, 1);
    else if (i === 0 && e && e.tagName === 'BUTTON') e.click(); else if (i === 1 && (!$('over').hidden || Camp.up || Hud.reading)) this.pause();
  },

  /* ---- endings, on the wall of the bus ---- */
  end(big, count, words, list, snaps, buttons) {
    const left = el('div', '', el('h2', big.length > 9 ? 'long' : '', big)), L = el('ul'); if (count) left.append(Ink.tally(Math.min(count, 100))); for (const w of words) left.append(el('p', '', w)); for (const [icon, n, t] of list) L.append(el('li', '', sign(icon), `${n} ${t}`)); if (list.length) left.append(L); left.append(el('div', 'btns', ...buttons.map(strip)));
    const wall = el('div', 'end', left); if (snaps.length) { const n = snaps.length, box = el('div', 'snaps', ...snaps.map(([src, t]) => { const im = el('img'); im.src = src; im.alt = ''; return pola(im, t, 'held'); })); box.dataset.n = n; box.style.setProperty('--across', n < 3 ? n : n === 4 ? 2 : 3); box.style.setProperty('--w', n < 3 ? 30 : n === 4 ? 24 : 20.4); wall.append(box); } const p = el('section', 'page', el('div', 'body', wall)); this.put(p, () => this.back(), { on: 'wall' });
  },
  /* The end of a survival run: how long you lasted, and what you did out there. */
  over(r) {
    Game.title(); const n = r.day, S = r.stats, L = [['rabbit', S.hunted, 'rabbit', 'rabbits'], ['fish', S.fish, 'fish', 'fish'], ['box', S.boxes, 'place searched', 'places searched'], ['fix', S.fixed, 'thing fixed', 'things fixed'], ['storm', S.storms, 'storm', 'storms'], ['wolf', S.wolves, 'wolf pack', 'wolf packs'], ['key', S.raids, 'raid on the Toll', 'raids on the Toll']].filter(q => q[1] > 0).map(([icon, v, one, more]) => [icon, v, v === 1 ? one : more]);
    this.end(`${n} ${n === 1 ? 'day' : 'days'}`, n, [r.record ? 'That is the longest we ever went.' : `The most we ever did was ${r.best}.`, Hud.names('{n} carried the last part of it.')], L, r.snaps || [], [{ text: 'Go again', icon: 'again', main: true, fn: () => Survive.begin() }, { text: 'Back to the title', fn: () => this.back() }]);
  },
  credits() {
    Game.title(); this.end('That is all of it', 0, [Hud.names('{n} was up again before I was, wanting supper.'), 'Thank you for playing. If you want to stay out there longer, try Survive.'], [], CHAPTERS.slice(-6).map((c, i) => [`pictures/${CHAPTERS.length - 5 + i}.webp`, c.title]), [{ text: 'Survive', icon: 'days', main: true, fn: () => this.newRun() }, { text: 'Back to the title', fn: () => this.back() }]);
  },
};

/* Make your dog: name, boy or girl, coat and eyes. The pup in front of you changes as you pick. */
const Maker = {
  open_: false, NAMES: ['Boone', 'Juniper', 'Huck', 'Birdie', 'Scout', 'Moose', 'Tilly', 'Banjo', 'Willa', 'Rooster', 'Hazel', 'Otis', 'Pepper', 'Gus', 'Clover', 'Waylon'],
  /* The coat's real name, what it says on the paint chip, and its colors from most to least. */
  COATS: { blackTri: ['Black tri', 'Night Shift', '#1b1b1f', '#8d5128', '#efeae0'], blueMerle: ['Blue merle', 'Road Salt', '#8b96a3', '#24262c', '#efeae0'], redMerle: ['Red merle', 'Maple Swirl', '#c79a7a', '#7a3a22', '#efeae0'], redTri: ['Red tri', 'Barn Door', '#6f3219', '#c08a52', '#efeae0'] },
  IRIS: { brown: ['Brown', 1], blue: ['Blue', 2], odd: ['One of each', 3], amber: ['Amber', 4] },
  /* The color on a paint chip. Merle coats are blotchy, so their chips are too. */
  paint(k) {
    const [, , a, b, c] = this.COATS[k], q = el('canvas'), W = q.width = 120, H = q.height = 118, x = q.getContext('2d'), r = makeRandom(k.length * 31 + 5); x.fillStyle = a; x.fillRect(0, 0, W, H);
    if (/Merle/.test(k)) { x.fillStyle = b; for (let i = 0; i < 9; i++) { const X = r() * W, Y = r() * H * .78, R = 5 + r() * 15; for (let j = 0; j < 16; j++) { const t = r() * TAU, d = r() * R; x.beginPath(); x.ellipse(X + Math.cos(t) * d * 1.3, Y + Math.sin(t) * d, 2 + r() * R * .5, 1.5 + r() * R * .36, r() * 3, 0, TAU); x.fill(); } } } else { x.fillStyle = b; x.fillRect(0, H * .64, W, H * .2); }
    x.fillStyle = c; x.fillRect(0, H * .82, W, H * .18); x.globalAlpha = .10; for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#fff' : '#000'; x.fillRect(0, r() * H, W, .6 + r()); } return q;
  },
  open(change, done, title = 'Who is in the box?', back = null) {
    const m = $('maker'), D = Game.dogInfo, s = el('div', 'scroll'), card = el('div', 'card tall', el('h2', '', title), s); this.open_ = true; m.textContent = ''; m.hidden = false; m.append(card); Game.free(true); if (D.name === 'the pup') D.name = '';
    const i = el('input'), lab = el('label', '', i); i.setAttribute('aria-label', 'Name'); i.id = 'dogname'; i.maxLength = 14; i.autocomplete = 'off'; i.spellcheck = false; i.value = D.name; i.placeholder = 'Name'; const any = strip({ text: 'Surprise me', sound: 'mark', fn: () => { let n; do n = pick(this.NAMES); while (n === i.value); i.value = n; } }); s.append(el('div', 'name', lab, any));
    const group = (key, cls, list, sound = 'mark') => { const p = el('div', cls); for (const [k, make] of list) { const b = make(() => { D[key] = k; for (const q of p.children) q.setAttribute('aria-pressed', q === b); change(key); }, sound); b.setAttribute('aria-pressed', D[key] === k); p.append(b); } s.append(p); }, press = (cls, ...inside) => (fn, sound) => { const b = pointed(el('button', cls, ...inside, Ink.loop(strips++))); b.onclick = () => { Sound.start(); Sound[sound](); fn(); }; return b; };
    s.append(el('div', 'line')); s.lastChild.style.margin = '1.1rem 0 0'; group('sex', 'pick', [['boy', 'Boy'], ['girl', 'Girl']].map(([k, t]) => [k, (fn, sound) => strip({ text: t, sound, fn })]));
    s.append(el('div', 'line', el('span', 'lab', 'Coat'), strip({ text: 'Other markings', icon: 'shuffle', sound: 'mark', fn: () => { D.spot = [rand(-3, 3), rand(-3, 3), rand(-3, 3)]; change('spot'); } }))); group('coat', 'chips', Object.keys(this.COATS).map(k => { const [name, chip] = this.COATS[k], paint = this.paint(k); const q = press('chipp', paint, el('span', '', chip)); return [k, (fn, sound) => { const e = q(fn, sound); e.setAttribute('aria-label', `${name}, ${chip}`); e.title = name; return e; }]; }));
    s.append(el('span', 'lab', 'Eyes')); group('eyes', 'marbles', Object.keys(this.IRIS).map(k => { const [name, n] = this.IRIS[k], ball = el('i'); ball.style.backgroundImage = `url("pictures/box/marble${n}.webp")`; return [k, press('marb', ball, name)]; }), 'clink');
    const yes = this.yes = strip({ text: 'That is him', main: true, fn: () => { D.name = i.value.replace(/\s+/g, ' ').trim() || pick(this.NAMES); this.close(); Game.free(false); done(); } }), end = el('div', 'btns', yes); if (back) end.append(strip({ text: 'Back', icon: 'back', fn: () => { this.close(); back(); } })); card.append(end); const who = () => { yes.querySelector('.t').textContent = D.sex === 'girl' ? 'That is her' : 'That is him'; }; who(); const was = change; change = k => { who(); was(k); };
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') yes.click(); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); Menu.go(0, e.key === 'ArrowDown' ? 1 : -1); } };
  },
  close() { this.open_ = false; $('maker').hidden = true; },
  /* On a tall window the form covers the lower part. How high to look so his face is in the middle of what is left. other: the answer on a wide window. */
  aim(eye, other) {
    const c = $('maker').firstChild; if (innerWidth > innerHeight || $('maker').hidden || !c) return other; const h = Dog.b.bone.head.getWorldPosition(tmpV), d = Math.hypot(h.x - eye[0], h.z - eye[2]), up = Math.atan((1 - 2 * .58 * c.getBoundingClientRect().top / innerHeight) * Math.tan(G.camera.fov * Math.PI / 360));
    return eye[1] + d * Math.tan(Math.atan2(h.y - eye[1], d) - up);
  },
};
$('pause').onclick = () => { Input.pause(); };
addEventListener('keydown', e => {
  if (Input.on) return; if (Camp.up && (e.code === 'KeyB' || e.code === 'Tab')) { e.preventDefault(); if (!e.repeat) Camp.close(); return; } const way = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (!way || (e.target && (e.target.type === 'text' || (e.target.type === 'range' && way[0])))) return; if (Menu.go(...way)) e.preventDefault();
});
addEventListener('resize', () => { if (!$('menu').hidden && $('over').hidden) Menu.title(); });
