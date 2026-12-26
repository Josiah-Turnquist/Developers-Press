'use strict';
/* Everything on the screen while you play. All of it is made of things somebody left behind: his to-do list on torn cardboard,
   his watch, a photo of each of you, a water bottle, a jar of beans, a thermometer and a heart cut out of a tail light.
   The rules for how it should look are in style-guide.html. */

const $ = id => document.getElementById(id);
/* Make a piece of the page. Words and other pieces can go inside. */
const el = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside.filter(q => q !== undefined && q !== null && q !== '')); return e; };
/* One key or button, the way it looks on what you are playing with: a key off an old keyboard, or a bottle cap for the round buttons of a controller. */
const keyCap = action => { const [text, icon, round, tint] = Input.label(action), c = el('span', 'cap' + (round ? ' round' : '') + (tint ? ' ' + tint : '')); if (icon) { c.append(sign(icon)); c.setAttribute('aria-label', text); } else c.textContent = text; return c; };
/* The thing under the mouse is also the one the keys and the controller are on, so only one is ever circled. */
const pointed = b => { b.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !b.disabled) b.focus({ preventScroll: true }); }); return b; };
/* A strip of tape with his writing on it. On a page this is the only thing you can press.
   o: text, small, icon, face (something to put in front of the words), end (something after them), main, cls, sound, fn */
let strips = 0;
const strip = o => {
  const b = el('button', 'tape' + (o.main ? ' main' : '') + (o.cls ? ' ' + o.cls : ''), o.face || (o.icon ? sign(o.icon) : ''), el('span', 't', o.text, o.small ? el('small', '', o.small) : ''), o.end || '', Ink.loop(strips++));
  b.onclick = () => { Sound.start(); Sound[o.sound || 'peel'](); o.fn(b); }; return pointed(b);
};
/* An instant picture with something written on the white part. held: a bit of silver tape keeps it in place. */
const pola = (pic, words, cls = '') => { pic.classList.add('shot'); return el('div', 'pola ' + cls.replace('held', ''), pic, words ? el('b', '', words) : '', cls.includes('held') ? el('i', 'bit') : ''); };
/* Something out of the pack. */
const thing = (k, cls = 'thing') => { const i = el('i', cls); i.style.backgroundImage = `url("pictures/pack/${k}.webp")`; return i; };
/* His voice: every line of it is a strip of the brown ribbon out of a cassette. */
const ribbon = text => el('span', 'rib', text);

const Hud = {
  /* ---- words ---- */
  /* Put the dog's own name and he or she into a line of text. */
  names(s) { const d = Game.dogInfo, girl = d.sex === 'girl', w = { n: d.name, he: girl ? 'she' : 'he', him: girl ? 'her' : 'him', his: girl ? 'her' : 'his', self: girl ? 'herself' : 'himself', boy: girl ? 'girl' : 'boy' }; return s.replace(/\{(\w+)\}/g, (m, k) => { const low = k.toLowerCase(), v = w[low]; return v === undefined ? m : k !== low ? v[0].toUpperCase() + v.slice(1) : v; }); },
  /* Story lines name keys the way a keyboard has them, such as "Press F". This cuts a line into plain words and keys. */
  KEY: /\b(Press|press|Hold|hold|with) (Space|Shift|[A-Z1-3])\b(?!')/g,
  ACTION: { E: 'use', F: 'call', R: 'smell', G: 'pet', B: 'pack', C: 'low', Q: 'swap', H: 'home', Shift: 'run', Space: 'jump', 1: 'one', 2: 'two', 3: 'three' },
  bits(s) {
    const t = this.names(s), out = []; let at = 0, m; this.KEY.lastIndex = 0; const say = q => { if (typeof out[out.length - 1] === 'string') out[out.length - 1] += q; else out.push(q); };
    while ((m = this.KEY.exec(t))) {
      say(t.slice(at, m.index)); at = this.KEY.lastIndex; const [, how, key] = m, a = this.ACTION[key], big = how[0] === how[0].toUpperCase();
      if (Input.kind !== 'touch') { say(how + ' '); out.push({ key: a }); continue; }
      if (key === 'Shift') { say(how === 'with' ? 'by pushing the cap all the way' : big ? 'Push the cap all the way' : 'push the cap all the way'); continue; }
      say((/press/i.test(how) ? (big ? 'Tap' : 'tap') : how) + ' '); if (key === 'E') say('the big lid'); else out.push({ word: this.SHORT[a] || 'the button' });
    }
    say(t.slice(at)); return out;
  },
  fill(s) { return this.bits(s).map(b => (typeof b === 'string' ? b : b.key ? Input.label(b.key)[0] : b.word)).join(''); },
  /* The same line with the keys drawn as keys. */
  rich(e, s) { for (const b of this.bits(s)) e.append(typeof b === 'string' ? b : b.key ? keyCap(b.key) : el('strong', '', b.word)); return e; },
  /* Break a line into pieces of about the same length that all fit. */
  lines(text, wide, font) {
    const x = this.pen || (this.pen = document.createElement('canvas').getContext('2d')); x.font = font; const long = s => x.measureText(s).width, all = long(text); if (all <= wide) return [text];
    const n = Math.ceil(all / wide * 1.06), goal = all / n, out = []; let line = ''; for (const w of text.split(' ')) { if (line && out.length < n - 1 && long(line) + long(' ' + w) * .5 > goal) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; } out.push(line); return out;
  },
  get rem() { if (this.remFor !== innerWidth + 'x' + innerHeight) { this.remFor = innerWidth + 'x' + innerHeight; this.rem_ = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10; } return this.rem_; },

  /* ---- his list: what to do now ---- */
  goal(text, small = '') {
    const e = $('goal'), v = [text, small, Input.kind, Game.dogInfo.name].join('|'); if (e.dataset.v === v) return; e.dataset.v = v; this.said = [text, small]; const was = this.goalWas || ''; this.goalWas = text || '';
    if (was && text !== was && !Cam.shotNow) { const d = $('done'); d.textContent = ''; d.append(sign('check'), el('b', 'out', this.names(was), Ink.line(was.length, 'strike go'))); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); Sound.mark(); }
    e.textContent = ''; if (!text) return; e.append(sign('square'), this.rich(el('b'), text));
    if (small) { const s = el('small'), m = /^(\d+) of (\d+)[.,]?\s*/.exec(small); let rest = small; if (m && +m[2] <= 15) { const t = Ink.tally(+m[1], +m[2]); t.removeAttribute('aria-hidden'); t.setAttribute('role', 'img'); t.setAttribute('aria-label', `${m[1]} of ${m[2]}`); s.append(t); rest = small.slice(m[0].length); } if (rest) s.append(this.rich(el('span'), rest)); e.append(s); }
    if (text !== was) { e.classList.toggle('late', !!was && !Cam.shotNow); e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); }
  },
  show(on) { $('hud').classList.toggle('off', !on); },
  /* He took a picture. It slides in at the side, comes up slowly, and goes into the box. */
  photo(pic, words) { const p = pola(pic, words); p.id = 'snap'; const old = $('snap'); if (old) old.remove(); $('hud').append(p); setTimeout(() => p.remove(), 5600); },
  film(on) { document.body.classList.toggle('filming', on); $('film').classList.toggle('film', on); $('hud').classList.toggle('quiet', on); },
  fade(v) { $('fade').style.opacity = v; },

  /* ---- spoken lines ---- */
  talkFor: 0,
  /* What the man says. On a phone on its side the words stay clear of the round buttons on the right. */
  say(text, secs) { const t = this.fill(text), box = $('talk'), tall = innerHeight > innerWidth, r = this.rem, size = tall ? 2.4 : 2.75, wide = Input.fingers && !tall && innerHeight <= 520 && !document.body.classList.contains('filming') ? innerWidth - 32 * r : innerWidth * .94 - 8 * r; box.textContent = ''; box.append(...this.lines(t, Math.min(wide, 84 * r), `${size * r}px Pen`).map(ribbon)); box.style.opacity = 1; this.talkBox = null; this.talkFor = secs || clamp(1.5 + t.length * .054, 2.4, 8); return this.talkFor; },
  hush() { this.talkFor = 0; $('talk').style.opacity = 0; },
  /* Every chapter is a tape he recorded. It lies there with its name on it, and the first line plays. "Later" is the tape being wound on. */
  card(title, line, pic) {
    const c = $('card'); c.classList.toggle('pic', !!pic); if (!title) { c.style.opacity = 0; return; } const day = /^Day (\d+)$/.exec(title), side = el('div', 'side'), r = this.rem, tall = innerHeight > innerWidth;
    const b = el('b', '', title), tape = el('div', 'cass ' + (pic ? 'run' : 'wind'), el('i'), el('i'), b); if (title.length > 16) b.style.fontSize = Math.max(.55, 16 / title.length) * 3.7 + 'rem';
    if (day && +day[1] < 61) side.append(Ink.tally(+day[1])); if (line) side.append(...this.lines(this.fill(line), (tall ? 30 : 50) * r, `${(tall ? 2.4 : 2.75) * r}px Pen`).map(ribbon));
    c.textContent = ''; c.append(el('h2', 'sr', title), el('div', '', tape, side.children.length ? side : '')); c.style.opacity = 1; if (!pic) Sound.rewind();
  },

  /* ---- short notes such as "+1 wood" ---- */
  pop(text) {
    let t = this.fill(text), left = t; const on = !$('needs').hidden && !$('hud').classList.contains('off'), names = Object.entries(Pack.NAMES);
    if (on) { left = t.replace(/\+(\d+) ([a-z ]+)/g, (m, n, words) => { const f = names.find(([, w]) => words === w || words.startsWith(w + ' ')); if (!f) return m; setTimeout(() => this.gain(f[0], '+' + n), 30); return words.slice(f[1].length); }).replace(/(^|\.)[\s,.]+/g, '$1 ').replace(/[\s,.]+$/, '').trim(); if (left && !/^[A-Z0-9]/.test(left)) left = ''; const full = /^No room for more (.+)$/.exec(t), f = full && names.find(([, w]) => w === full[1]); if (f) this.gain(f[0], 'Full', true); } if (!left) return;
    const p = $('pops'), last = p.lastChild; if (last && last.textContent === left) last.remove(); const d = el('div', 'flag', left); p.append(d); while (p.children.length > 3) p.firstChild.remove(); setTimeout(() => d.remove(), 2900);
  },
  /* What you just picked up jumps out of its place in the pack. */
  gain(k, text, full) { const c = this.chips[k]; if (!c) return; c.till = G.time + 7; c.e.hidden = false; for (const q of c.e.querySelectorAll('em')) q.remove(); const m = el('em', 'flag', text); c.e.append(m); c.e.classList.toggle('full', !!full); c.e.classList.remove('bump'); void c.e.offsetWidth; c.e.classList.add('bump'); setTimeout(() => m.remove(), 2100); },

  /* ---- his watch, what day it is, and how the air feels where you stand ---- */
  clock(day, words, feel) {
    const c = $('clock'); c.hidden = !words && !feel; if (c.hidden) return; const [tag, dial] = c.children, [b, s] = tag.children, t = day ? `Day ${day}` : ''; if (b.textContent !== t) b.textContent = t; if (s.textContent !== (feel || '')) { s.textContent = feel || ''; c.classList.toggle('bad', feel === 'Freezing' || feel === 'Deadly cold'); }
    if (this.dialOn !== !!words) { this.dialOn = !!words; dial.hidden = !words; } if (!words) return; const v = Math.round(Clock.h * 60); if (this.dialAt === v) return; this.dialAt = v; dial.children[0].style.transform = `rotate(${(v / 2) % 360}deg)`; dial.children[1].style.transform = `rotate(${(v * 6) % 360}deg)`; if (v % 30 === 0 || !c.hasAttribute('aria-label')) c.setAttribute('aria-label', `${t}, ${words}`);
  },

  /* ---- what the use button does right now ---- */
  act(label, share = 0, place = null) {
    const e = $('act'); this.label = label; this.share = share; this.place = place; if (!label) { if (!e.hidden) { e.hidden = true; this.actAt = null; } return; }
    const v = label + Input.kind + Game.dogInfo.name; if (e.dataset.v !== v) { e.dataset.v = v; const k = e.querySelector('.k'); k.textContent = ''; k.append(keyCap('use')); e.querySelector('.w').textContent = this.names(label).replace(/^Hold to (\w)/, (m, q) => 'Hold: ' + q); this.actWide = 0; } e.hidden = false; this.actRing.set(share);
  },

  /* Where a spot in the valley is on the screen. */
  seen(p, cam, up) { const y = p.y === undefined ? groundY(p.x, p.z) + (p.up === undefined ? up : p.up) : p.y + (p.up || 0), v = tmpV.set(p.x, y, p.z).applyMatrix4(cam.matrixWorldInverse), behind = v.z > -.05; v.applyMatrix4(cam.projectionMatrix); return { x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight, behind }; },
  spot: null,
  /* A painted arrow over the place to go. When it is out of sight it waits at the edge of the screen and points the way. */
  mark(spot) { this.spot = spot; $('mark').hidden = !spot; },
  update(dt, cam, who) {
    const W = innerWidth, H = innerHeight, r = this.rem; if (this.talkFor > 0) { this.talkFor -= dt; if (this.talkFor <= 0) $('talk').style.opacity = 0; }
    if (this.label && Input.kind !== 'touch') {
      const e = $('act'); if (!this.actWide) this.actWide = e.offsetWidth; const w = this.actWide, s = this.place && this.seen(this.place, cam, .8); let x = W / 2 - w / 2 + r, y = H * .70; if (s && !s.behind && s.x > 40 && s.x < W - 40 && s.y > 60 && s.y < H + 120) { x = clamp(s.x - 2.5 * r, 16, W - w - 10); y = clamp(s.y - 2.5 * r, 13 * r, H - 24 * r); }
      if (this.talkFor > 0) {      // his words are in the same place: go above them
        const T = this.talkBox || (this.talkBox = [...$('talk').children].map(c => c.getBoundingClientRect()).reduce((q, c) => ({ l: Math.min(q.l, c.left), r: Math.max(q.r, c.right), t: Math.min(q.t, c.top), b: Math.max(q.b, c.bottom) }), { l: 1e9, r: -1e9, t: 1e9, b: -1e9 }));
        if (x < T.r && x + w > T.l && y < T.b && y + 4.4 * r > T.t) y = T.t - 4.8 * r;
      }
      const a = this.actAt || (this.actAt = { x, y }); a.x += (x - a.x) * ease(14, dt); a.y += (y - a.y) * ease(14, dt); e.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`;
    }
    if (this.spot) {
      const p = this.spot, e = $('mark'), s = this.seen(p, cam, 1.7), m = 3 * r, d = far(who.x, who.z, p.x, p.z); let x = s.x, y = s.y; if (s.behind) { x = W - x; y = H * .62; }
      const left = s.behind ? x < W / 2 : x < m, right = s.behind ? x >= W / 2 : x > W - m, edge = left || right; x = left ? m * .5 : right ? W - m * .5 : x; y = clamp(y, H > W ? 26 * r : 19 * r, Input.kind === 'touch' ? H - (H > W ? 41 : 27) * r : H - 20 * r - 6 * r * (1 - part(30 * r, 46 * r, x)) - 14 * r * part(W - 28 * r, W - 18 * r, x)); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const turn = left ? 90 : right ? -90 : 0; if (this.turn !== turn) { this.turn = turn; e.firstChild.style.transform = turn ? `rotate(${turn}deg)` : ''; e.lastChild.style.transform = turn ? `translate(${turn / 90 * 13.6}rem,-1.5rem)` : ''; e.lastChild.style.textAlign = left ? 'left' : right ? 'right' : ''; }
      const near = this.label && this.place && far(this.place.x, this.place.z, p.x, p.z) < 2.4 && Input.kind !== 'touch'; e.style.opacity = near ? 0 : d < (p.r || 2) + 1.5 && !edge ? .3 : 1; const t = d > 7 ? Math.round(d * 1.3 / 5) * 5 + ' steps' : ''; if (e.lastChild.textContent !== t) e.lastChild.textContent = t;
    }
    if (this.ripple) { this.ripple.t += dt; const u = this.ripple.t / 1.5, e = $('hear'); if (u >= 1) { this.ripple = null; e.style.opacity = 0; } else { const a = turnGap(Cam.yaw, headingTo(cam.position.x, cam.position.z, this.ripple.x, this.ripple.z)), R = Math.min(W, H) * .36, X = -Math.sin(a), Y = -Math.cos(a); e.style.left = clamp(W / 2 + X * R * 1.35, 4 * r, W - 4 * r) + 'px'; e.style.top = clamp(H / 2 + Y * R, 14 * r, H - 22 * r) + 'px'; e.style.transform = `rotate(${(Math.atan2(Y, X) * 180 / Math.PI).toFixed(0)}deg) scale(${.8 + u * .7})`; e.style.opacity = Math.min(1, (1 - u) * 1.6); } }
    // the names of keys you know well fold away while you are moving, and come back when you stand still for a bit
    const open = Game.options.hints === 'all' || (Game.as === 'dog' ? Dog.restT || 0 : Man.still) > 5; if (open !== this.open) { this.open = open; $('cmds').classList.toggle('open', open); }
  },
  /* A mark at the side of the screen that a sound came from. */
  hear(x, z) { this.ripple = { x, z, t: 0 }; },

  /* ---- the two of you ---- */
  /* What each need is called, its column in the picture of all four, and where its inside is empty and full (0 is the top). */
  NEED: { water: ['Water', 0, .943, .085], food: ['Food', 1, .92, .12], warm: ['Warmth', 2, .80, .107], health: ['Health', 3, .77, .312] },
  parts: {}, chips: {},
  FACE: { Happy: 'happy', Curious: 'happy', 'Found it': 'happy', Scared: 'low', Hurt: 'low', Cold: 'low', Hungry: 'low', Thirsty: 'low', Tired: 'low' },
  /* Some moods show in his face. The others are worth a word. */
  TELL: ['Scared', 'Hurt', 'Cold', 'Hungry', 'Thirsty', 'Tired', 'Found it', 'Leading', 'Staying', 'Asleep'],
  /* One of the four things that empty out. .set(0 to 100) */
  jar(k) {
    const [name, col, empty, full] = this.NEED[k], e = el('div', 'jar', el('i'), el('i'), Ink.loop(col + 3)), in_ = e.children[1]; e.lastChild.setAttribute('class', 'ring3'); e.style.setProperty('--n', col); e.setAttribute('role', 'img'); let was = -1, low = null;
    e.set = v => { if (Math.abs(v - was) < .3 && !(v <= 0 && was > 0)) return; was = v; in_.style.clipPath = `inset(${(lerp(empty, full, clamp(v / 100)) * 100).toFixed(1)}% 0 0 0)`; const l = v < 25; if (l !== low) { low = l; e.classList.toggle('low', l); } const t = `${name} ${Math.round(v / 10) * 10} of 100`; if (e.t_ !== t) e.setAttribute('aria-label', e.t_ = t); }; return e;
  },
  build() {
    for (const id of ['n-man', 'n-dog']) {
      const e = $(id), pic = el('canvas', 'photo'), rime = Frost.make(168, 168, id === 'n-man' ? 3 : 8), name = el('b'); pic.width = pic.height = 240; rime.className = 'shot rime'; const card = el('div', 'pola', pic, rime, name, Ink.loop(id === 'n-man' ? 1 : 2)); pic.classList.add('shot'); const jars = el('div', 'jars'), P = this.parts[id] = { e, pic, rime, name, mood: el('span', 'mood flag'), need: {}, key: '' }; P.mood.hidden = true; card.append(P.mood);
      for (const k in this.NEED) { const j = this.jar(k); jars.append(j); P.need[k] = { j, at: 0, was: 0 }; } e.append(card, jars);
    }
    for (const k in Pack.NAMES) { const n = el('span'), e = el('div', 'chip', thing(k, ''), n); e.hidden = true; e.setAttribute('role', 'img'); $('pack').append(e); this.chips[k] = { e, n, v: 0, till: 0, extra: !['wood', 'food', 'water'].includes(k) }; }
    this.actRing = Ink.ring(); $('act').querySelector('.ring').prepend(this.actRing); $('pause').append(sign('pause')); $('mark').prepend(sign('down')); $('dot').append(sign('rabbit')); $('hear').append(sign('bark'));
    const f = $('cold'); this.rime = () => { const w = Math.min(1100, Math.round(innerWidth * .8)), h = Math.round(w * innerHeight / innerWidth); if (this.rimeFor === w + 'x' + h) return; this.rimeFor = w + 'x' + h; f.textContent = ''; f.append(Frost.make(w, h, 11)); };
  },
  /* The frost creeps in from the edges as you get colder. */
  frost(k) { const e = $('cold'), v = k.toFixed(2); if (e.dataset.v === v) return; e.dataset.v = v; if (k > .01) this.rime(); e.style.opacity = Math.min(1, k * 1.5).toFixed(2); if (e.firstChild) e.firstChild.style.transform = `scale(${lerp(1.30, 1, k).toFixed(3)})`; },
  needs(on) { $('needs').hidden = !on; document.body.classList.toggle('stats', on); if (!on) this.clock(); },
  meters(man, dog, mood) {
    const set = (id, n, key, name, word) => {
      const P = this.parts[id]; P.e.hidden = !n; if (!n) return; for (const k in this.NEED) { const N = P.need[k], v = n[k]; N.j.set(v); if (G.time - N.at > .4 || G.time < N.at) { const up = v - N.was > 3 && G.time - N.at < 1; N.at = G.time; N.was = v; if (up) { N.j.classList.remove('up'); void N.j.offsetWidth; N.j.classList.add('up'); } } }
      if (P.key !== key && Booth.kept[key]) { P.key = key; const x = P.pic.getContext('2d'); x.clearRect(0, 0, 240, 240); x.drawImage(Booth.kept[key], 0, 0, 240, 240); } const ice = (1 - part(8, 42, n.warm)).toFixed(2); if (P.ice !== ice) { P.ice = ice; P.rime.style.opacity = ice; } P.e.classList.toggle('faint', n.health < 20); if (P.name.textContent !== name) { P.name.textContent = name; P.name.style.fontSize = name.length > 8 ? Math.max(.6, 8 / name.length) * 1.75 + 'rem' : ''; } if (P.mood.textContent !== word) { P.mood.textContent = word; P.mood.hidden = !word; }
      const me = (Game.as === 'dog') === (id === 'n-dog'); if (P.me !== me) { P.me = me; P.e.classList.toggle('me', me); }
    };
    set('n-man', man, man && Booth.man(), 'Me', Needs.sick > 0 ? 'Sick' : Needs.wet > .5 ? 'Soaked' : ''); set('n-dog', dog, dog && Booth.dogNow() + (this.FACE[mood] || 'calm'), Game.dogInfo.name === 'the pup' ? 'Pup' : Game.dogInfo.name, this.TELL.includes(mood) ? mood : '');
    // food, water and wood are always there. The rest shows up when it changes and goes back in the pack after a bit
    const most = innerWidth < 900 || innerHeight < 480 ? 1 : 3, late = Object.values(this.chips).filter(c => c.extra && G.time < c.till).sort((a, b) => b.till - a.till).slice(0, most);      // besides the three you always need, only the last few things that changed
    for (const k in this.chips) { const c = this.chips[k], v = Needs.withMan ? Pack[k] : 0; if (c.v !== v) { c.v = v; c.n.textContent = v || ''; c.e.setAttribute('aria-label', `${v} ${Pack.NAMES[k]}`); c.till = Math.max(c.till, G.time + 7); } const on = !c.extra ? v > 0 || !!c.e.querySelector('em') : late.includes(c) && (v > 0 || !!c.e.querySelector('em')); if (c.e.hidden === on) c.e.hidden = !on; }
  },

  /* ---- the keys and what they do, or bottle caps on a touch screen ---- */
  SIGN: { one: 'go', two: 'bring', three: 'stay', call: 'call', pet: 'pet', pack: 'pack', low: 'low', swap: 'dog', home: 'home', mouse1: 'bark', smell: 'smell', jump: 'jump', use: 'use', run: 'run' },
  SHORT: { one: 'Go', two: 'Bring', three: 'Stay', call: 'Whistle', pet: 'Pet', pack: 'Pack', low: 'Low', swap: 'Switch', home: 'Home', mouse1: 'Bark', smell: 'Smell', jump: 'Jump' },
  /* On a touch screen the ones you need most sit closest to your thumb. */
  CLOSE: ['call', 'mouse1', 'pet', 'one', 'smell', 'pack', 'jump', 'three', 'two', 'low', 'swap', 'home'],
  /* want: the command the story is waiting for. It gets the yellow tape. */
  list: [], sig: '', want: '',
  commands(list) {                                                      // [action, key, words]
    const sig = list.map(l => l.join()).join('|') + Input.kind + this.want + Game.dogInfo.name + innerWidth; if (sig === this.sig) return; this.sig = sig; this.list = list; const L = Game.options.learned || (Game.options.learned = {});
    const icon = (a, words) => (a === 'one' && /rabbit/.test(words) ? 'rabbit' : a === 'low' && /up/.test(words) ? 'up' : a === 'swap' && /man/.test(words) ? 'man' : this.SIGN[a]), c = $('cmds'); c.textContent = '';
    if (Input.kind !== 'touch') for (const [a, , words] of list) { const d = el('div', a === this.want ? 'want' : (L[a] || 0) > 5 ? 'known' : '', keyCap(a), el('span', 'w flag', sign(icon(a, words)), this.names(words))); d.dataset.a = a; c.append(d); } else this.pads(list, icon);
  },
  /* Bottle caps in two rings around the big lid. They stay put, so your thumb can learn where they are. */
  pads(list, icon) {
    const p = $('pads'), k = Math.min(1, innerWidth / (innerWidth > innerHeight ? 780 : 470), innerHeight / 400), place = [[104, 0], [104, 45], [104, 90], ...[0, 23, 45, 67, 90].map(a => [180, a]), [254, 8], [254, 25]], L = list.filter(l => l[0] !== 'run').sort((a, b) => this.CLOSE.indexOf(a[0]) - this.CLOSE.indexOf(b[0])); for (const b of [...p.children]) if (b !== this.useBtn) b.remove(); p.style.transform = `scale(${k})`;
    L.forEach(([a, , words], i) => { const [r, deg] = place[Math.min(i, place.length - 1)], b = el('button', a === this.want ? 'want' : '', sign(icon(a, words)), el('span', '', a === 'low' && /up/.test(words) ? 'Up' : a === 'one' && /rabbit/.test(words) ? 'Rabbit' : this.SHORT[a])), t = deg * Math.PI / 180; b.setAttribute('aria-label', this.names(words)); b.dataset.a = a; b.style.left = `${-54 - Math.cos(t) * r}px`; b.style.top = `${-54 - Math.sin(t) * r}px`; this.tap(b, a); p.append(b); });
    if (!this.useBtn) { const b = this.useBtn = el('button', 'main', sign('use'), el('span')); b.style.left = b.style.top = '-54px'; b.dataset.a = 'use'; b.prepend(this.useRing = Ink.ring('turn')); this.tap(b, 'use'); p.prepend(b); }
  },
  tap(b, a) { const stop = e => { e.preventDefault(); Input.release(a); }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.start(); Input.press(a); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); },
  refresh() { this.sig = ''; if (this.said) { $('goal').dataset.v = ''; const w = this.goalWas; this.goalWas = ''; this.goal(...this.said); this.goalWas = w; } },
  touchUse() { const b = this.useBtn; if (!b || Input.kind !== 'touch') return; const t = this.label ? this.names(this.label) : ''; if (b.dataset.t !== t) { b.dataset.t = t; const hold = t.startsWith('Hold to '), w = b.lastChild; w.textContent = hold ? t.slice(8) : t; if (hold) w.prepend(el('b', '', 'Hold: ')); b.classList.toggle('wordy', hold || t.length > 15); if (t) delete b.dataset.idle; else b.dataset.idle = ''; } this.useRing.set(t ? this.share : 0); },
  /* A command was used: it jumps, and after a few times its name is no longer needed. */
  flash(a) { const L = Game.options.learned || (Game.options.learned = {}); if (this.flashed !== a || G.time - this.flashAt > .6 || G.time < this.flashAt) { L[a] = (L[a] || 0) + 1; if (L[a] === 6) this.sig = ''; } this.flashed = a; this.flashAt = G.time; for (const d of $('cmds').children) if (d.dataset.a === a) { d.classList.add('hit'); setTimeout(() => d.classList.remove('hit'), 220); } },

  /* ---- a question with two or three answers. Read .picked later. ---- */
  ask(title, options) {
    const box = $('choice'), q = { picked: null, options }, set = el('div', 'set2'), r = this.rem; box.textContent = ''; box.append(el('h2', '', ...this.lines(this.fill(title), Math.min(innerWidth * .94 - 8 * r, 84 * r), `${2.75 * r}px Pen`).map(ribbon)), set);
    options.forEach((o, i) => set.append(strip({ text: this.fill(o.text), small: o.small && this.fill(o.small), fn: () => { if (q.picked !== null) return; q.picked = i; box.hidden = true; this.asking = null; Input.clear(); Game.free(false); } })));
    box.hidden = false; this.asking = q; Game.free(true); set.firstChild.focus({ preventScroll: true }); return q;
  },

  /* A piece of paper with words on it. A line that starts with | was printed, the rest is handwriting. */
  paper(kind, text) { const p = el('div', 'paper ' + kind); this.fill(text).split('\n').forEach((t, i) => { if (i) p.append('\n'); p.append(t[0] !== '|' ? t : t.includes('\t') ? el('span', 'print row', ...t.slice(1).split('\t').map(q => el('span', '', q))) : el('span', 'print', t.slice(1))); }); return p; },
  /* ---- something somebody wrote down. paper: pad, note, receipt, napkin or post. Read .done later.
     o: text and icon on the strip below it, and what happens after it is put away. ---- */
  found(paper, text, o = {}) {
    const box = $('found'), q = { done: false }, shut = () => { if (q.done) return; q.done = true; box.hidden = true; box.textContent = ''; this.reading = null; Input.clear(); Game.free(false); if (o.after) o.after(); }; box.textContent = ''; box.append(this.paper(paper, text), strip({ text: o.text || 'Put it back', icon: o.icon || 'back', fn: shut })); box.hidden = false; this.reading = q; q.shut = shut; Sound.start(); Sound.paper(); Game.free(true); box.lastChild.focus({ preventScroll: true }); return q;
  },
};
window.Hud = Hud;
