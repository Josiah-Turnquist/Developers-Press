'use strict';
/* The title screen, the pause menu, settings, help, the chapters, and the page where you make your dog. */

const Menu = {
  /* ---- pieces that every page uses ---- */
  /* One choice in a list. o: text, small, icon, face (a picture), main, fn */
  row(o) {
    const b = el('button', 'row hot' + (o.main ? ' main' : ''), o.face ? el('div', 'face', o.face) : o.icon ? sign(o.icon) : '', el('span', 't', o.text, o.small ? el('small', '', o.small) : ''));
    b.onclick = () => { Sound.start(); Sound.tick(); o.fn(); }; return this.pointed(b);
  },
  /* The choice under the mouse is also the one the keys and the controller are on, so only one is ever lit. */
  pointed(b) { b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !b.disabled) b.focus({ preventScroll: true }); }); return b; },
  btn(text, icon, fn, main) { const b = el('button', 'btn' + (main ? ' yes' : ''), icon ? sign(icon) : '', el('span', '', text)); b.onclick = () => { Sound.start(); Sound.tick(); fn(); }; return b; },
  hide() { $('menu').hidden = true; $('over').hidden = true; },

  /* ---- the title ---- */
  /* The name of the game in two lines. snow: how much of it lies on the letters (0 to 1). */
  logo(snow = 1) {
    const flat = innerHeight <= 460 && innerWidth >= 600, more = this.began() || Game.run, rest = flat ? (more ? 172 + (this.began() && Game.run ? 48 : 0) : 238) : 118 + this.rest(), upright = innerHeight > innerWidth, size = clamp(upright ? Math.min(innerWidth * .25, innerHeight * .115) : Math.min(innerWidth * .150, innerHeight * .205, (innerHeight - rest - 26) / 1.71), 58, 190), L = ['Hard', 'Winter'].map((t, i) => Snowy.letters(t, { size, color: '#141a1e', seed: 5 + i * 4 })), h = el('h1', 'logo', el('span', 'sr', 'Hard Winter'), ...L); h.style.gap = size * .21 + 'px'; h.style.paddingTop = size * .06 + 'px';
    h.draw = k => { for (const c of L) c.draw(k); }; if (snow < 1) h.draw(snow); const room = innerHeight - size * 1.71 - rest; document.documentElement.style.setProperty('--head', (upright ? innerHeight * .05 : Math.max(16, room / 2)) + 'px'); return h;
  },
  /* How tall the list on the title is. The logo makes room for it, also while the game is still loading. */
  rest() { const began = this.began(); return 94 + (began && Game.run ? 64 : 0) + (began || Game.run ? 100 : 170); },
  began() { const s = Game.saved; return s && !s.done && !(s.ch === 0 && s.at === 0); },
  TAG: 'A survival game about a man and his Australian shepherd',
  title() {
    const m = $('menu'), s = Game.saved, r = Game.run, focus = document.activeElement && m.contains(document.activeElement) ? [...m.querySelectorAll('button')].indexOf(document.activeElement) : 0; m.textContent = ''; m.hidden = false; m.style.visibility = ''; $('over').hidden = true; this.backTo = null;
    const L = [], began = this.began(), face = () => { const k = Booth.dogKey(Dog.b, 'grown') + 'happy'; return Booth.kept[k] ? Booth.copy(k) : null; }, look = d => JSON.stringify([d.coat, d.eyes, d.spot]) === JSON.stringify([Game.dogInfo.coat, Game.dogInfo.eyes, Game.dogInfo.spot]);
    const story = () => { Game.dogInfo.name = 'the pup'; Dog.trust = 30; Story.begin(0, 0); }, on = () => Survive.begin(r);
    if (began) L.push({ text: 'Continue', small: `${CHAPTERS[s.ch].title}, with ${s.dog.name}`, face: look(s.dog) && face(), fn: () => { Object.assign(Game.dogInfo, s.dog); Dog.trust = s.trust || 45; Story.begin(s.ch, s.at, s.kit); } });
    if (r) L.push({ text: 'Keep surviving', small: `Day ${r.day}, with ${r.dog.name}`, face: !began && look(r.dog) && face(), fn: on });
    const more = [], extra = L.length > 0; if (extra) more.push({ text: 'New story', icon: 'again', fn: story }, { text: r ? 'New survival run' : 'Survive', icon: 'days', fn: () => this.newRun() }); else L.push({ text: 'Start the story', small: 'Raise him. Lose him. Get him back.', face: face(), fn: story }, { text: 'Survive', small: 'No story. See how many days you last.', fn: () => this.newRun() });
    more.push({ text: 'Chapters', icon: 'list', fn: () => this.chapters() }, { text: 'How to play', icon: 'help', fn: () => this.help() }, { text: 'Settings', icon: 'gear', fn: () => this.settings() });
    const rows = el('div', 'rows'), two = el('div', 'two'); L.forEach((o, i) => rows.append(this.row({ ...o, main: !i, face: i ? null : o.face }))); two.append(...more.map(o => this.row(o))); rows.append(two);
    const share = el('claude-share', '', this.row({ text: 'Share', icon: 'share', fn() {} })); share.hidden = true; two.append(share);      // on claude.ai this shows itself and opens the site's own Share page. Anywhere else it stays hidden
    m.classList.toggle('more', extra);
    m.append(el('div', 'brand', this.logo(), el('p', 'sub', this.TAG)), rows); (m.querySelectorAll('button')[focus] || m.querySelector('button')).focus({ preventScroll: true });
  },

  /* ---- pages ---- */
  /* A tall sheet down the left side. fill puts things in it, back is where the arrow goes. */
  open(title, fill, back, cls = '') {
    const s = el('section', 'sheet side ' + cls), body = el('div', 'scroll'), h = el('div', 'head'); if (back) { const b = this.pointed(el('button', 'nav hot', sign('back'))); b.setAttribute('aria-label', 'Back'); b.onclick = () => { Sound.tick(); back(); }; h.append(b); } h.append(el('h2', 't', title)); fill(body, h); s.append(h, body); this.put(s, back);
  },
  /* A board in the middle, with snow on top when there is any outside. */
  board(cls, back, snowy = U.uSnow.value > .4) { const s = el('section', 'sheet board ' + cls); this.put(s, back, false); if (snowy) s.append(Snowy.ledge(Math.round(s.offsetWidth) - 4, 3)); return s; },
  put(s, back, focus = true) { const o = $('over'); o.textContent = ''; o.append(s); o.hidden = false; $('menu').style.visibility = 'hidden'; this.backTo = back; if (focus) this.first(s); },
  first(s) { const f = s.querySelector('.scroll button:not(:disabled), .scroll input') || s.querySelector('button'); if (f) f.focus({ preventScroll: true }); },
  back() { $('over').hidden = true; $('menu').style.visibility = ''; this.backTo = null; if (this.paused) this.pause(true); else if (!$('menu').hidden) this.title(); },

  /* Survive with the dog you already have, or make a new one. */
  newRun() {
    const D = Game.dogInfo, known = Game.saved && D.name && D.name !== 'the pup', go = () => Survive.begin(); if (!known) { Survive.make(go); return; }
    this.open('Who is coming with you?', s => { const L = el('div', 'rows'); L.append(this.row({ text: D.name, small: 'You two know each other already', face: Booth.copy(Booth.dogKey(Dog.b, 'grown') + 'happy'), fn: go }), this.row({ text: 'A new dog', small: 'Pick the name, the coat and the eyes', icon: 'paw', fn: () => { $('over').hidden = true; Survive.make(go); } })); L.classList.add('pals'); s.append(L); }, () => this.back());
  },

  /* A picture for every chapter. */
  chapters() {
    const best = Game.saved ? Game.saved.best || 0 : 0;
    this.open('Chapters', s => {
      const shelf = el('div', 'shelf'); CHAPTERS.forEach((c, i) => {
        const im = el('img', 'pic'); im.alt = ''; im.src = `pictures/${i + 1}.webp`; const b = this.pointed(el('button', 'tale hot', im, el('b', '', c.title, i < best ? sign('check') : ''), el('small', '', c.about)));
        b.onclick = () => { Sound.start(); Sound.tick(); this.paused = false; if (!Game.dogInfo.name || Game.dogInfo.name === 'the pup') Game.dogInfo.name = 'Scout'; Dog.trust = [30, 55, 70, 74, 76, 80, 88, 100][i]; Story.begin(i, 0); }; shelf.append(b);
      }); s.append(shelf);
    }, () => this.back(), 'wide');
  },

  /* What the keys do, drawn for whatever you are playing with. */
  help() {
    const D = Game.dogInfo, girl = D.sex === 'girl', him = girl ? 'her' : 'him', He = girl ? 'She' : 'He', touch = Input.kind === 'touch', pad = Input.kind === 'pad', me = Booth.man(), you = Booth.dog(Dog.b, Dog.stage, 'happy') + 'happy';
    this.open('How to play', s => {
      const tips = el('div', 'tips'); for (const [icon, color, text] of [['warm', 'warm', 'You both have health, warmth and food. Stand by a fire to get warm.'], ['rabbit', 'food', 'Hunt, fish and pick berries. You both eat from the same pack.'], ['moon', 'snow', 'Gather wood before dark. The fire has to last the night.'], ['health', 'health', `If one of you goes down, the other one has to help.`]]) { const g = sign(icon); g.style.color = `var(--${color})`; tips.append(el('div', '', g, el('span', '', text))); } s.append(tips);
      const keys = L => { const d = el('dl'); for (const [k, text] of L) { const t = el('dt'); for (const q of [].concat(k)) t.append(typeof q !== 'string' ? q : /^[A-Z]/.test(q) ? el('span', 'cap', q) : touch ? sign(Hud.SIGN[q] || q) : keyCap(q)); d.append(t, el('dd', '', text)); } return d; }, face = k => (Booth.kept[k] ? el('div', 'face', Booth.copy(k)) : '');
      const walk = touch ? 'Drag the circle on the left. Push it all the way to run' : 'Walk', look = touch ? 'Drag on the right side' : 'Look around', eye = touch ? sign('look') : pad ? 'Right stick' : sign('mouse', 'mouse'), feet = touch ? sign('go') : pad ? 'Left stick' : ['W', 'A', 'S', 'D'], or = t => (touch || pad ? '' : t);
      const man = [[feet, walk], [eye, look], ...(touch ? [] : [['run', 'Run']]), ['use', touch ? 'The big button does what it says' : 'Do what it says on the screen'], ['pack', 'Your pack: eat, make a fire, make things'], ['call', `Whistle. ${He} comes back to you`], ['one', `Go there, or go get that rabbit${or(' (or click)')}`], ['two', 'Bring the sheep'], ['three', `Stay${or(' (or right click)')}`], ['pet', `Pet ${him}, or hold ${him} close to warm you both`], ['home', 'Take me home'], ['low', 'Get low. In thick brush nobody can see you'], ['swap', 'Be the dog, and back again']];
      const smell = el('span', '', `Smell${or(' (or hold right click)')}. `); for (const [c, t] of [['#ffc64a', 'your man'], ['#63b4ff', 'food'], ['#f4f7f9', 'strangers']]) { const dot = el('i', 'dot'); dot.style.background = c; smell.append(dot, t + ' '); }
      const dog = [['mouse1', `Bark${or(' (or click)')}`], ['smell', smell], ['jump', 'Jump'], ...(touch ? [] : [['run', 'Run hard']]), ['low', 'Get low and creep']]; const more = el('div', '', el('h3', '', face(you), 'As the dog'), keys(dog)); if (!touch) more.append(el('p', 'aside', pad ? 'The keyboard and mouse work too.' : 'If the mouse does not turn the view, hold the button down and drag. A game controller works too.'));
      s.append(el('div', 'guide', el('div', '', el('h3', '', face(me), 'As the man'), keys(man)), more));
    }, () => this.back(), 'wide');
    $('over').querySelector('.nav').focus({ preventScroll: true });
  },

  settings() {
    const O = Game.options; this.open('Settings', s => {
      const line = (icon, name, small, control) => s.append(el('div', 'set', sign(icon), el('div', '', name, small ? el('small', '', small) : ''), control));
      const slide = (icon, name, v, a, b, fn) => { const i = el('input'), show = () => i.style.setProperty('--v', (i.value - a) / (b - a) * 100 + '%'); i.type = 'range'; i.min = a; i.max = b; i.step = .05; i.value = v; i.setAttribute('aria-label', name); show(); i.oninput = () => { show(); fn(+i.value); Game.keep(false); }; line(icon, name, '', i); };
      const choose = (icon, name, small, list, now, fn) => { const p = el('div', 'pick'); p.setAttribute('role', 'group'); p.setAttribute('aria-label', name); for (const [k, t] of list) { const b = el('button', '', t); b.setAttribute('aria-pressed', k === now); b.onclick = () => { Sound.tick(); fn(k); Game.keep(false); for (const q of p.children) q.setAttribute('aria-pressed', q === b); }; p.append(b); } line(icon, name, small, p); };
      slide('sound', 'Sound', O.sound, 0, 1, v => { O.sound = v; Sound.setLevel(v); }); slide('music', 'Music', O.song, 0, 1, v => { O.song = v; Sound.setSong(v); }); slide('look', 'Look speed', O.look, .3, 2.5, v => { O.look = Cam.look = v; });
      if (document.fullscreenEnabled) choose('grow', 'Window', '', [[false, 'Normal'], [true, 'Full screen']], !!document.fullscreenElement, k => { (k ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => this.settings()); });
      choose('mouse', 'Looking up and down', '', [[false, 'Normal'], [true, 'Flipped']], O.flip, k => { O.flip = Cam.flip = k; }); choose('picture', 'Picture', 'If the game is slow, pick Fast', [['', 'Automatic'], ['low', 'Fast'], ['medium', 'Better'], ['high', 'Best']], O.detail, k => { O.detail = k; Game.auto = !k; if (k) Game.setDetail(k); });
      choose('help', 'Button names', 'Ones you know fold away while you walk', [['', 'Fold away'], ['all', 'Always show']], O.hints || '', k => { O.hints = k; }); choose('wolf', 'Wolves at night', '', [[true, 'On'], [false, 'Off']], O.wolves, k => { O.wolves = k; if (!k) Wolves.clear(); });
    }, () => this.back(), 'half');
  },

  /* ---- pause ---- */
  paused: false, backTo: null,
  pause(stay) {
    if (Camp.up) return Camp.close(); if (!$('over').hidden && this.backTo && !stay) return this.backTo(); if (this.paused && !stay) return this.resume(); if (Game.state !== 'play' && !this.paused) return; if (Maker.open_ || Hud.asking) return; this.paused = true; Game.state = 'pause'; Input.on = false; Input.clear(); Input.unlock(); document.body.classList.remove('playing'); $('pause').hidden = true; if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level * .25, Sound.ctx.currentTime, .1);
    const L = [{ text: 'Keep playing', icon: 'play', main: true, fn: () => this.resume() }], C = CHAPTERS[Story.ch], goal = !Story.free && Hud.said && Hud.said[0];
    if (!Story.free) L.push({ text: 'Start this part over', icon: 'again', fn: () => { this.resume(); Story.fail('From the top.'); } }, { text: 'Chapters', icon: 'list', fn: () => this.chapters() });
    L.push({ text: 'How to play', icon: 'help', fn: () => this.help() }, { text: 'Settings', icon: 'gear', fn: () => this.settings() }, { text: 'Leave', small: Story.free ? 'You can come back to the last morning' : 'Your place is saved', icon: 'leave', fn: () => { this.paused = false; this.loud(); Game.title(); } });
    this.open('Paused', (s, h) => { h.querySelector('h2').append(el('p', '', Story.free ? `Day ${Clock.day}, with ${Game.dogInfo.name}` : C.title)); if (goal) s.append(el('div', 'aim', sign('pin'), el('span', '', Hud.names(goal)))); const r = el('div', 'rows'); for (const o of L) r.append(this.row(o)); s.append(r); }, null);
  },
  loud() { if (Sound.ctx) Sound.main.gain.setTargetAtTime(Sound.level, Sound.ctx.currentTime, .1); },
  resume() { this.paused = false; $('over').hidden = true; Game.state = 'play'; document.body.classList.add('playing'); $('pause').hidden = false; this.backTo = null; this.loud(); Input.on = true; Input.clear(); Input.lock(); $('view').focus({ preventScroll: true }); },

  /* ---- arrow keys and game controllers work every page: move to whatever is closest in that direction ---- */
  page() { return !$('over').hidden ? $('over') : !$('choice').hidden ? $('choice') : !$('maker').hidden ? $('maker') : !$('menu').hidden ? $('menu') : null; },
  go(dx, dy) {
    const p = this.page(); if (!p) return false; const L = [...p.querySelectorAll('button:not(:disabled), input')].filter(e => e.getClientRects().length), now = document.activeElement; if (!L.length) return true; const to = e => { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); return true; }; if (!L.includes(now)) return to(L[0]);
    const a = now.getBoundingClientRect(); let best = null, least = 1e9;
    for (const e of L) { if (e === now) continue; const b = e.getBoundingClientRect(), cx = (b.left + b.right - a.left - a.right) / 2, cy = (b.top + b.bottom - a.top - a.bottom) / 2, ahead = dx ? cx * dx : cy * dy, gap_ = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : dy > 0 ? b.top - a.bottom : a.top - b.bottom, aside = dx ? Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom) : Math.max(a.left, b.left) - Math.min(a.right, b.right); if (ahead < 5 || gap_ < -12) continue; const v = Math.max(0, gap_) + Math.max(0, aside) * 3 + Math.abs(dx ? cy : cx) * .3; if (v < least) { least = v; best = e; } }
    return best ? to(best) : dy ? to(dy > 0 ? L[0] : L[L.length - 1]) : true;
  },
  padKey(i) {
    const e = document.activeElement; if (i === 14 || i === 15) { if (e && e.type === 'range') { e.value = +e.value + (i === 15 ? .1 : -.1); e.dispatchEvent(new Event('input')); } else this.go(i === 15 ? 1 : -1, 0); } else if (i === 12) this.go(0, -1); else if (i === 13) this.go(0, 1);
    else if (i === 0 && e && e.tagName === 'BUTTON') e.click(); else if (i === 1 && (!$('over').hidden || Camp.up)) this.pause();
  },

  /* ---- endings ---- */
  /* The end of a survival run: how long you lasted, and what you did out there. */
  over(r) {
    Game.title(); const n = r.day, S = r.stats, out = () => this.back(), L = [['rabbit', S.hunted, 'Rabbits'], ['fish', S.fish, 'Fish'], ['box', S.boxes, 'Boxes'], ['storm', S.storms, 'Storms'], ['wolf', S.wolves, 'Wolf packs'], ['tent', S.raids, 'Raids']].filter(q => q[1] > 0), s = this.board('end', out, true), tiles = el('div', 'tiles');
    for (const [icon, v, t] of L) tiles.append(el('div', '', sign(icon), el('b', '', String(v)), el('span', '', t))); const words = `${n} ${n === 1 ? 'day' : 'days'}`;
    s.append(el('h2', 'sr', `You lasted ${words}`), Snowy.letters(words, { size: Math.min(96, innerWidth * .17), color: ['#f3f7f9', '#a9bdca'], seed: 9 }), el('p', '', `${r.record ? 'That is your best run yet.' : `Your best is ${r.best} days.`} ${Hud.names('{n} carried the last part of it.')}`)); if (L.length) s.append(tiles); s.append(el('div', 'btns', this.btn('Go again', 'again', () => Survive.begin(), true), this.btn('Back to the title', '', out))); this.fit(s);
  },
  credits() {
    Game.title(); const out = () => this.back(), s = this.board('end', out, true); s.append(el('h2', 'sr', 'The end'), Snowy.letters('The end', { size: Math.min(96, innerWidth * .17), color: ['#f3f7f9', '#a9bdca'], seed: 9 }), el('p', '', Hud.names('{n} was up again before I was, wanting supper.')), el('p', '', 'Thank you for playing. If you want to stay out there longer, try Survive.'), el('div', 'btns', this.btn('Survive', 'days', () => this.newRun(), true), this.btn('Back to the title', '', out))); this.fit(s);
  },
  /* The snow on top was made before the page was filled in: put it back on top and light the first button. */
  fit(s) { const l = s.querySelector('.ledge'); if (l) s.append(l); const b = s.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); },
};

/* Make your dog: name, boy or girl, coat and eyes. The pup on the porch changes as you pick. */
const Maker = {
  open_: false, NAMES: ['Boone', 'Juniper', 'Huck', 'Birdie', 'Scout', 'Moose', 'Tilly', 'Banjo', 'Willa', 'Rooster', 'Hazel', 'Otis', 'Pepper', 'Gus', 'Clover', 'Waylon'],
  COATS: { blackTri: ['Black tri', '#202127', '#202127', '#b8683a'], blueMerle: ['Blue merle', '#97a3b2', '#25272e', '#b26a38'], redMerle: ['Red merle', '#d5ad8f', '#7d3c24', '#c98a55'], redTri: ['Red tri', '#7d3a22', '#7d3a22', '#cf9560'] },
  IRIS: { brown: ['Brown', '#6f4423', '#6f4423'], blue: ['Blue', '#8cc8f0', '#8cc8f0'], odd: ['One of each', '#8cc8f0', '#6f4423'], amber: ['Amber', '#d0963a', '#d0963a'] },
  /* A small drawing of a head in one coat. */
  head(k) {
    const [, base, dark, tan] = this.COATS[k], merle = base !== dark, ear = 'M17 10.500C11 7 4.500 9.500 4 15.500c-.4 5.500 1.500 12.500 5 15.500 3.500-1.500 7.500-7 9-12z';
    return drawn('0 0 62 52', `<path d="${ear}" fill="${dark}"/><path d="${ear}" transform="matrix(-1 0 0 1 62 0)" fill="${merle ? base : dark}"/><path d="M31 6c9.500 0 16 5.500 16.500 14.500.4 6.500-2 11.500-6 15.500-2.500 7-5.500 12-10.500 12s-8-5-10.500-12c-4-4-6.400-9-6-15.500C15 11.500 21.500 6 31 6z" fill="${base}"/>${merle ? `<path d="M17 15c3-6 8.500-8.500 12-8.500-.5 7-3 13-8 16.500-3-1-4.800-4-4-8zM40 24c3-1.500 5.500-1 7 .5-.5 4.500-2.500 8-5 10.500-2.500-3-3.500-8-2-11z" fill="${dark}"/>` : ''}<path d="M20.500 30c2.500-1.800 4.500-1 6 1l-3.500 8.500c-1.500-3-2.500-6-2.500-9.500zM41.500 30c-2.500-1.800-4.500-1-6 1l3.500 8.500c1.500-3 2.500-6 2.500-9.500z" fill="${tan}"/><path d="M29.500 6.300h3c.3 8 .8 13.700 3.500 18.700 2.300 4.500 3 9 1.700 14.500C36 45 33.900 48 31 48s-5-3-6.700-8.500C23 34 23.700 29.500 26 25c2.700-5 3.200-10.700 3.500-18.700z" fill="#f4f1ea"/><path d="M27.200 36.500c0-2 1.700-2.900 3.800-2.900s3.800.9 3.800 2.900-2 3.900-3.800 3.900-3.800-1.900-3.800-3.900z" fill="#15171a"/><path d="M31 40.400v3M27.500 44.200c1.300 1 2.800.6 3.500-.8.7 1.400 2.200 1.800 3.500.8" fill="none" stroke="#15171a" stroke-width="1.300" stroke-linecap="round"/><g fill="#15171a"><ellipse cx="22.500" cy="23.500" rx="3" ry="2.700"/><ellipse cx="39.500" cy="23.500" rx="3" ry="2.700"/></g><g fill="#fff"><circle cx="21.600" cy="22.600" r=".9"/><circle cx="38.600" cy="22.600" r=".9"/></g>`);
  },
  eyes(k) { const [, a, b] = this.IRIS[k], one = (x, c) => `<g transform="translate(${x} 13.500)"><path d="M-12 1.500C-8-6-3.500-8.500 1-8.500S9-5.500 12-.5C8.500 5.500 4.500 8.500 0 8.500S-8 6-12 1.500z" fill="#15171a"/><circle r="6.700" fill="${c}"/><circle r="3.200" fill="#0b0c0e"/><circle cx="-2.300" cy="-2.500" r="1.500" fill="#fff"/></g>`; return drawn('0 0 54 27', one(13, a) + one(41, b)); },

  open(change, done, title = 'Who is in the box?', back = null) {
    const m = $('maker'), D = Game.dogInfo, s = el('div', 'scroll'); this.open_ = true; m.textContent = ''; m.hidden = false; Game.free(true); if (D.name === 'the pup') D.name = ''; m.append(el('h2', '', title), s);
    const lab = el('label', '', 'Name'), i = el('input'), any = el('button', 'btn', sign('shuffle')); lab.htmlFor = i.id = 'dogname'; i.maxLength = 14; i.autocomplete = 'off'; i.spellcheck = false; i.value = D.name; any.setAttribute('aria-label', 'Pick a name for me'); any.title = 'Pick a name for me'; any.onclick = () => { let n; do n = pick(this.NAMES); while (n === i.value); i.value = n; Sound.tick(); }; s.append(lab, el('div', 'name', i, any));
    const group = (key, cls, list) => { const p = el('div', cls); for (const [k, ...inside] of list) { const b = el('button', '', ...inside); b.setAttribute('aria-pressed', D[key] === k); b.onclick = () => { D[key] = k; Sound.tick(); for (const q of p.children) q.setAttribute('aria-pressed', q === b); change(key); }; p.append(b); } s.append(p); };
    group('sex', 'pick', [['boy', 'Boy'], ['girl', 'Girl']]); s.append(el('span', 'lab', 'Coat')); group('coat', 'coats', Object.keys(this.COATS).map(k => [k, this.head(k), el('span', '', this.COATS[k][0])])); const spots = el('button', 'btn spots', sign('shuffle'), 'Different markings'); spots.onclick = () => { D.spot = [rand(-3, 3), rand(-3, 3), rand(-3, 3)]; Sound.tick(); change('spot'); }; s.append(spots);
    s.append(el('span', 'lab', 'Eyes')); group('eyes', 'coats irises', Object.keys(this.IRIS).map(k => [k, this.eyes(k), el('span', '', this.IRIS[k][0])]));
    const yes = this.yes = el('button', 'btn yes', "That's the one"); yes.onclick = () => { D.name = i.value.replace(/\s+/g, ' ').trim() || pick(this.NAMES); this.close(); Game.free(false); done(); }; const end = el('div', 'btns', yes); if (back) { const b = el('button', 'btn', 'Back'); b.onclick = () => { this.close(); back(); }; end.append(b); } m.append(end);
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') yes.click(); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); Menu.go(0, e.key === 'ArrowDown' ? 1 : -1); } }; if (U.uSnow.value > .4) m.append(Snowy.ledge(m.offsetWidth - 4, 6));
  },
  close() { this.open_ = false; $('maker').hidden = true; },
};
$('pause').onclick = () => { Input.pause(); };
addEventListener('keydown', e => {
  if (Input.on) return; if (Camp.up && (e.code === 'KeyB' || e.code === 'Tab')) { e.preventDefault(); if (!e.repeat) Camp.close(); return; } const way = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (!way || (e.target && (e.target.type === 'text' || (e.target.type === 'range' && way[0])))) return; if (Menu.go(...way)) e.preventDefault();
});
addEventListener('resize', () => { if (!$('menu').hidden && $('over').hidden) Menu.title(); });
