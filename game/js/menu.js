'use strict';
/* The title screen, the pause menu, settings, help, and the page where you make your dog. */

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const Menu = {
  rows(box, list) { for (const [text, small, fn] of list) { const b = el('button', 'row'), s = el('span', '', text); if (small) s.append(el('small', '', small)); b.append(s); b.onclick = () => { Sound.start(); Sound.tick(); fn(); }; box.append(b); } return box; },
  hide() { $('menu').hidden = true; $('over').hidden = true; },
  title() {
    const m = $('menu'), s = Game.saved, r = Game.run; m.textContent = ''; m.hidden = false; $('over').hidden = true; m.append(el('h1', '', 'Hard winter'), el('p', 'sub', 'A survival game about a man and his Australian shepherd'));
    const box = el('div', 'rows'), list = [], began = s && !(s.ch === 0 && s.at === 0);
    if (began) list.push(['Continue the story', `${CHAPTERS[s.ch].title}, with ${s.dog.name}`, () => { Object.assign(Game.dogInfo, s.dog); Dog.trust = s.trust || 45; Story.begin(s.ch, s.at, s.kit); }]);
    if (r) list.push(['Continue surviving', `Day ${r.day}, with ${r.dog.name}`, () => Survive.begin(r)]);
    list.push([began ? 'New story' : 'Story', began ? '' : 'Raise him. Lose him. Get him back.', () => { Game.dogInfo.name = 'the pup'; Dog.trust = 30; Story.begin(0, 0); }], [r ? 'New survival run' : 'Survive', Game.best ? `Your best is ${Game.best} ${Game.best === 1 ? 'day' : 'days'}` : 'No story. See how many days the two of you last.', () => this.newRun()]);
    if (s && s.best > 0) list.push(['Pick a chapter', '', () => this.chapters()]); list.push(['How to play', '', () => this.help()], ['Settings', '', () => this.settings()]); m.append(this.rows(box, list)); box.firstChild.focus({ preventScroll: true });
  },
  /* Survive with the dog you already have, or make a new one. */
  newRun() {
    const D = Game.dogInfo, known = Game.saved && D.name && D.name !== 'the pup'; const go = () => Survive.begin(); if (!known) { Survive.make(go); return; }
    this.open('Who is coming with you?', s => this.rows(s, [[D.name, 'The dog you already have', go], ['A new dog', '', () => { $('over').hidden = true; Survive.make(go); }]]), () => this.back());
  },
  open(title, fill, back) { const o = $('over'); o.textContent = ''; const s = el('div', 'sheet'); s.append(el('h2', '', title)); fill(s); this.rows(s, [['Back', '', back]]); o.append(s); o.hidden = false; this.backTo = back; const f = s.querySelector('button, input'); if (f) f.focus({ preventScroll: true }); },
  back() { $('over').hidden = true; this.backTo = null; if (this.paused) this.pause(true); else { const b = $('menu').querySelector('button'); if (b) b.focus({ preventScroll: true }); } },
  chapters() {
    const best = Game.saved ? Game.saved.best : 0; this.open('Pick a chapter', s => { const b = el('div'); this.rows(b, CHAPTERS.map((c, i) => [`${i + 1}. ${c.title}`, c.about, () => { this.paused = false; if (!Game.dogInfo.name || Game.dogInfo.name === 'the pup') Game.dogInfo.name = 'Scout'; Dog.trust = [30, 55, 70, 74, 76, 80, 88, 100][i]; Story.begin(i, 0); }])); s.append(b); }, () => this.back());
  },
  help() {
    this.open('How to play', s => {
      const list = (title, L) => { s.append(el('p', 'lab', title)); const k = el('div', 'keys'); for (const [a, b] of L) k.append(el('span', 'cap', a), el('span', '', b)); s.append(k); }, D = Game.dogInfo, girl = D.sex === 'girl', him = girl ? 'her' : 'him', he = girl ? 'She' : 'He';
      s.append(el('p', '', 'You both have health, warmth and food. Stand by a fire to get warm. Hunt, fish and pick berries to eat. Gather wood before dark. If one of you goes down, the other one has to help.'));
      if (Input.fingers) s.append(el('p', '', 'Drag the circle on the left to walk. Push it all the way to run. Drag on the right side to look around. The buttons at the bottom right are what you can do right now.'));
      else { list('The man', [['W A S D', 'Walk'], ['Mouse', 'Look around'], ['Shift', 'Run'], ['E', 'Do what it says on the screen'], ['B', 'Your pack: eat, make a fire, make things'], ['F', `Whistle. ${he} comes back to you`], ['1', 'Go there, or go get that rabbit (or click)'], ['2', 'Bring the sheep'], ['3', 'Stay (or right click)'], ['G', `Pet ${him} or hold ${him} close to warm you both`], ['H', 'Take me home'], ['C', 'Get low. In thick brush nobody can see you'], ['Q', 'Switch to the dog and back, when you can']]); list('The dog', [['F', 'Bark (or click)'], ['R', 'Smell (or hold right click). Gold is your man, blue is food, white is strangers'], ['Space', 'Jump'], ['Shift', 'Run hard']]); s.append(el('p', '', 'If the mouse does not steer the view, hold the button down and drag. A game controller works too. Esc pauses.')); }
    }, () => this.back());
  },
  settings() {
    const O = Game.options; this.open('Settings', s => {
      const slide = (name, v, a, b, fn) => { const r = el('label', 'row'), i = el('input'); i.type = 'range'; i.min = a; i.max = b; i.step = .05; i.value = v; i.oninput = () => { fn(+i.value); Game.keep(); }; r.append(el('span', '', name), i); s.append(r); };
      slide('Sound', O.sound, 0, 1, v => { O.sound = v; Sound.setLevel(v); }); slide('Music', O.song, 0, 1, v => { O.song = v; Sound.setSong(v); }); slide('Look speed', O.look, .3, 2.5, v => { O.look = Cam.look = v; });
      const pickOne = (name, list, now, fn) => { s.append(el('p', 'lab', name)); const p = el('div', 'pick'); for (const [k, t] of list) { const b = el('button', '', t); b.setAttribute('aria-pressed', k === now()); b.onclick = () => { fn(k); Game.keep(); for (const q of p.children) q.setAttribute('aria-pressed', q === b); }; p.append(b); } s.append(p); };
      pickOne('Picture', [['', 'Automatic'], ['low', 'Fast'], ['medium', 'Better'], ['high', 'Best']], () => O.detail, k => { O.detail = k; Game.auto = !k; if (k) Game.setDetail(k); }); pickOne('Looking up and down', [[false, 'Normal'], [true, 'Flipped']], () => O.flip, k => { O.flip = Cam.flip = k; }); pickOne('Wolves at night', [[true, 'On'], [false, 'Off']], () => O.wolves, k => { O.wolves = k; if (!k) Wolves.clear(); });
    }, () => this.back());
  },
  paused: false, backTo: null,
  pause(stay) {
    if (Camp.up) return Camp.close(); if (!$('over').hidden && this.backTo && !stay) return this.backTo(); if (this.paused && !stay) return this.resume(); if (Game.state !== 'play' && !this.paused) return; if (Maker.open_ || Hud.asking) return; this.paused = true; Game.state = 'pause'; Input.on = false; Input.clear(); Input.unlock(); document.body.classList.remove('playing'); if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level * .25, Sound.ctx.currentTime, .1);
    const o = $('over'); o.textContent = ''; const s = el('div', 'sheet'), list = [['Keep playing', '', () => this.resume()]]; s.append(el('h2', '', 'Paused')); if (!Story.free) list.push(['Start this scene over', '', () => { this.resume(); Story.fail('From the top.'); }]); if (!Story.free && Game.saved && Game.saved.best > 0) list.push(['Pick a chapter', '', () => this.chapters()]);
    list.push(['How to play', '', () => this.help()], ['Settings', '', () => this.settings()], ['Leave', Story.free ? 'You can come back to the last morning' : 'Your place is saved', () => { this.paused = false; this.loud(); Game.title(); }]); this.rows(s, list); o.append(s); o.hidden = false; s.querySelector('button').focus({ preventScroll: true });
  },
  /* Arrow keys and game controllers can work every page too. */
  move(by) { const p = !$('over').hidden ? $('over') : !$('choice').hidden ? $('choice') : !$('maker').hidden ? $('maker') : !$('menu').hidden ? $('menu') : null; if (!p) return false; const L = [...p.querySelectorAll('button:not(:disabled), input')], i = L.indexOf(document.activeElement), n = L[(i + by + L.length) % L.length]; if (n) { n.focus(); n.scrollIntoView({ block: 'nearest' }); } return true; },
  padKey(i) { if (i === 12) this.move(-1); else if (i === 13) this.move(1); else if (i === 0 && document.activeElement && document.activeElement.click) document.activeElement.click(); else if (i === 1 && !$('over').hidden) this.pause(); },
  loud() { if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level, Sound.ctx.currentTime, .1); },
  resume() { this.paused = false; $('over').hidden = true; Game.state = 'play'; document.body.classList.add('playing'); this.backTo = null; this.loud(); Input.on = true; Input.clear(); Input.lock(); $('view').focus({ preventScroll: true }); },
  /* The end of a survival run: how long you lasted, and what you did out there. */
  over(r) {
    Game.title(); const n = r.day, S = r.stats, L = [['Rabbits', S.hunted], ['Fish', S.fish], ['Boxes dug up', S.boxes], ['Storms', S.storms], ['Wolf packs driven off', S.wolves], ['Times you robbed the camp', S.raids]].filter(q => q[1] > 0);
    this.open(`You lasted ${n} ${n === 1 ? 'day' : 'days'}`, s => { s.append(el('p', '', r.record ? 'That is your best run yet.' : `Your best is ${r.best} days.`)); const k = el('div', 'keys tally'); for (const [a, b] of L) k.append(el('span', '', a), el('span', '', String(b))); if (L.length) s.append(k); this.rows(s, [['Go again', `With ${Game.dogInfo.name}`, () => Survive.begin()]]); }, () => this.back());
  },
  credits() { Game.title(); const n = Game.dogInfo.name; this.open('The end', s => { s.append(el('p', '', `${n} was up again before I was, wanting supper.`), el('p', '', 'Thank you for playing. Every chapter is open now. If you want to stay out there longer, try Survive.')); }, () => this.back()); },
};

/* Make your dog: name, boy or girl, coat and eyes. The pup on the porch changes as you pick. */
const Maker = {
  open_: false, NAMES: ['Boone', 'Juniper', 'Huck', 'Birdie', 'Scout', 'Moose', 'Tilly', 'Banjo', 'Willa', 'Rooster', 'Hazel', 'Otis', 'Pepper', 'Gus', 'Clover', 'Waylon'],
  open(change, done, title = 'Who is in the box?', back = null) {
    const m = $('maker'), D = Game.dogInfo; this.open_ = true; m.textContent = ''; m.hidden = false; Game.free(true); if (D.name === 'the pup') D.name = '';
    m.append(el('h2', '', title)); const lab = el('label', '', 'Name'); lab.htmlFor = 'dogname'; const row = el('div', 'name'), i = el('input'), any = el('button', 'plain', 'Pick for me'); i.id = 'dogname'; i.maxLength = 14; i.autocomplete = 'off'; i.spellcheck = false; i.value = D.name; row.append(i, any); m.append(lab, row); any.onclick = () => { let n; do n = pick(this.NAMES); while (n === i.value); i.value = n; Sound.tick(); };
    const group = (title, key, list) => { m.append(el('span', 'lab', title)); const p = el('div', 'pick'); for (const [k, t, dab] of list) { const b = el('button'); if (dab) { const d = el('span', 'dab'); d.style.background = dab; b.append(d); } b.append(t); b.setAttribute('aria-pressed', D[key] === k); b.onclick = () => { D[key] = k; Sound.tick(); for (const q of p.children) q.setAttribute('aria-pressed', q === b); change(key); }; p.append(b); } m.append(p); };
    group('Boy or girl', 'sex', [['boy', 'Boy'], ['girl', 'Girl']]); group('Coat', 'coat', [['blueMerle', 'Blue merle', 'linear-gradient(120deg,#9aa5b4 50%,#26272d 50%)'], ['redMerle', 'Red merle', 'linear-gradient(120deg,#d8b094 50%,#7c3a22 50%)'], ['blackTri', 'Black tri', 'linear-gradient(120deg,#1b1b20 50%,#b8683a 50%)'], ['redTri', 'Red tri', 'linear-gradient(120deg,#7b3820 50%,#e6c8a6 50%)']]);
    group('Eyes', 'eyes', [['brown', 'Brown', '#6b3f1f'], ['blue', 'Blue', '#8fc7ee'], ['odd', 'One of each', 'linear-gradient(90deg,#8fc7ee 50%,#6b3f1f 50%)'], ['amber', 'Amber', '#c98f35']]);
    const spots = el('button', 'plain', 'Different markings'); spots.style.cssText = 'width:100%;margin-bottom:12px'; spots.onclick = () => { D.spot = [rand(-3, 3), rand(-3, 3), rand(-3, 3)]; Sound.tick(); change('spot'); }; m.append(spots);
    const yes = el('button', 'yes', "That's the one"); yes.onclick = () => { D.name = i.value.replace(/\s+/g, ' ').trim() || pick(this.NAMES); this.close(); Game.free(false); done(); }; m.append(yes); if (back) { const b = el('button', 'plain', 'Back'); b.style.cssText = 'width:100%;margin-top:9px'; b.onclick = () => { this.close(); back(); }; m.append(b); } this.yes = yes; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') yes.click(); };
  },
  close() { this.open_ = false; $('maker').hidden = true; },
};
$('pause').onclick = () => { Input.pause(); };
addEventListener('keydown', e => { if (Input.on || (e.target && e.target.type === 'range')) return; const by = e.code === 'ArrowDown' ? 1 : e.code === 'ArrowUp' ? -1 : 0; if (by && Menu.move(by)) e.preventDefault(); });
