'use strict';
/* Everything on the screen while you play: the goal, the two of you and how you are doing, what is in the pack,
   the time of day, the keys, short notes and spoken lines. */

const $ = id => document.getElementById(id);
/* Make a piece of the page. Words and other pieces can go inside. */
const el = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside.filter(q => q !== undefined && q !== null && q !== '')); return e; };
const drawn = (box, inside, cls = '') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', box); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); s.innerHTML = inside; return s; };
/* A ring that fills up. .set(0 to 1) */
const ring = (cls = 'ring') => { const s = drawn('0 0 40 40', '<circle cx="20" cy="20" r="17"/><circle class="val" cx="20" cy="20" r="17" pathLength="100" stroke-dasharray="0 200"/>', cls), v = s.lastChild; let was = ''; s.set = k => { const t = `${(clamp(k) * 100).toFixed(1)} 200`; if (t !== was) { was = t; v.setAttribute('stroke-dasharray', t); } }; return s; };
/* One key or button, drawn the way it looks on what you are playing with. */
const keyCap = action => { const [text, icon, round] = Input.label(action), c = el('span', 'cap' + (round ? ' round' : '')); if (icon) { c.append(sign(icon)); c.setAttribute('aria-label', text); } else c.textContent = text; return c; };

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
      if (key === 'Shift') { say(how === 'with' ? 'by pushing the circle all the way' : big ? 'Push the circle all the way' : 'push the circle all the way'); continue; }
      say((/press/i.test(how) ? (big ? 'Tap' : 'tap') : how) + ' '); if (key === 'E') say('the big button'); else out.push({ word: this.SHORT[a] || 'the button' });
    }
    say(t.slice(at)); return out;
  },
  fill(s) { return this.bits(s).map(b => (typeof b === 'string' ? b : b.key ? Input.label(b.key)[0] : b.word)).join(''); },
  /* The same line with the keys drawn as keys. */
  rich(e, s) { for (const b of this.bits(s)) e.append(typeof b === 'string' ? b : b.key ? keyCap(b.key) : el('strong', '', b.word)); return e; },

  /* ---- the goal ---- */
  goal(text, small = '') {
    const e = $('goal'), v = [text, small, Input.kind, Game.dogInfo.name].join('|'); if (e.dataset.v === v) return; e.dataset.v = v; this.said = [text, small]; const was = this.goalWas || ''; this.goalWas = text || '';
    if (was && text !== was && !Cam.shotNow) { const d = $('done'); d.textContent = ''; d.append(sign('check'), this.names(was)); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); }
    e.textContent = ''; if (!text) return; e.append(sign('pin'), this.rich(el('b'), text));
    if (small) { const s = el('small'), m = /^(\d+) of (\d+)[.,]?\s*/.exec(small); let rest = small; if (m && +m[2] <= 12) { const p = el('span', 'pips'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', `${m[1]} of ${m[2]}`); for (let i = 0; i < +m[2]; i++) p.append(el('i', i < +m[1] ? 'in' : '')); s.append(p); rest = small.slice(m[0].length); } this.rich(s, rest); e.append(s); }
    if (text !== was) { e.classList.toggle('late', !!was && !Cam.shotNow); e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); }
  },
  show(on) { $('hud').classList.toggle('off', !on); },
  film(on) { document.body.classList.toggle('filming', on); $('film').classList.toggle('film', on); $('hud').classList.toggle('quiet', on); },
  fade(v) { $('fade').style.opacity = v; },

  /* ---- spoken lines ---- */
  talkFor: 0,
  say(text, secs) { const t = this.fill(text), box = $('talk'); box.textContent = t; box.style.opacity = 1; this.talkFor = secs || clamp(1.5 + t.length * .054, 2.4, 8); return this.talkFor; },
  hush() { this.talkFor = 0; $('talk').style.opacity = 0; },
  /* Big words over the picture: a chapter, a day, "Three weeks later". The season lies on the letters. */
  LETTERS: { snow: ['#f3f7f9', '#a9bdca'], grass: ['#f4f7ec', '#ccd8b2'], leaves: ['#fbf3e2', '#dcc294'] },
  card(title, line, pic) {
    const c = $('card'), [h, p] = c.children; c.classList.toggle('pic', !!pic); if (!title) { c.style.opacity = 0; return; } const C = CHAPTERS[Story.ch], dress = Story.free || !C ? 'snow' : C.dress || 'snow', wide = innerWidth - clamp(innerWidth * .16, 48, 240);
    h.textContent = ''; h.append(el('span', 'sr', title), Snowy.letters(title, { size: Math.min(line ? 132 : 88, wide / (title.length * .56), innerHeight * .24), color: this.LETTERS[dress], dress })); p.textContent = line || ''; c.style.opacity = 1;
  },

  /* ---- short notes such as "+1 wood" ---- */
  pop(text) {
    let t = this.fill(text), left = t; const on = !$('needs').hidden && !$('hud').classList.contains('off');
    if (on) { left = t.replace(/\+(\d+) (wood|food|raw meat|hide|cord)\b/g, (m, n, name) => { const k = name === 'raw meat' ? 'raw' : name; setTimeout(() => this.gain(k, '+' + n), 30); return ''; }).replace(/(^|\.)[\s,.]+/g, '$1 ').replace(/[\s,.]+$/, '').trim(); if (left && !/^[A-Z0-9]/.test(left)) left = ''; const full = /^No room for more (.+)$/.exec(t); if (full) this.gain(full[1] === 'raw meat' ? 'raw' : full[1], 'Full', true); } if (!left) return;
    const p = $('pops'), last = p.lastChild; if (last && last.textContent === left) last.remove(); const d = el('div', '', left); p.append(d); while (p.children.length > 3) p.firstChild.remove(); setTimeout(() => d.remove(), 2900);
  },
  /* What you just picked up jumps out of its place in the pack. */
  gain(k, text, full) { const c = this.chips[k]; if (!c) return; c.e.hidden = false; for (const q of c.e.querySelectorAll('em')) q.remove(); const m = el('em', '', text); c.e.append(m); c.e.classList.toggle('full', !!full); c.e.classList.remove('bump'); void c.e.offsetWidth; c.e.classList.add('bump'); setTimeout(() => m.remove(), 2100); },

  /* ---- the day: the sun or the moon moves along its path, and how cold it is where you stand ---- */
  clock(day, words, feel) {
    const c = $('clock'); c.hidden = !words && !feel; if (c.hidden) return; const [b, s] = c.firstElementChild.children, t = day ? `Day ${day}` : ''; if (b.textContent !== t) b.textContent = t;
    if (s.textContent !== (feel || '')) { s.textContent = feel || ''; c.classList.toggle('hot', feel === 'Warm by the fire'); c.classList.toggle('bad', feel === 'Freezing' || feel === 'Deadly cold'); }
    const d = this.dial; d.style.display = words ? '' : 'none'; if (!words) return; const night = Clock.h < 6 || Clock.h >= 18, u = night ? ((Clock.h + 6) % 24) / 12 : (Clock.h - 6) / 12, a = Math.PI * (1 - u), wild = Sky.storm > .5, v = `${night}${wild}${(u * 60) | 0}`; if (d.v === v) return; d.v = v; c.setAttribute('aria-label', `${t}, ${words}`);
    const x = 39 + Math.cos(a) * 30, y = 38 - Math.sin(a) * 30; d.lastChild.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${wild ? .92 : .80}) translate(-12 -12)" style="color:${wild ? '#c7d3da' : night ? '#dce7f2' : '#ffcf85'}" class="sign">${ICONS[wild ? 'storm' : night ? 'moon' : 'sun']}</g>`;
  },

  /* ---- what the use button does right now ---- */
  act(label, share = 0, place = null) {
    const e = $('act'); this.label = label; this.share = share; this.place = place; if (!label) { if (!e.hidden) { e.hidden = true; this.actAt = null; } return; }
    const v = label + Input.kind + Game.dogInfo.name; if (e.dataset.v !== v) { e.dataset.v = v; const k = e.querySelector('.k'); k.textContent = ''; k.append(keyCap('use')); e.querySelector('.w').textContent = this.names(label).replace(/^Hold to (\w)/, (m, q) => 'Hold: ' + q); this.actWide = 0; } e.hidden = false; this.actRing.set(share);
  },

  /* Where a spot in the valley is on the screen. */
  seen(p, cam, up) { const y = p.y === undefined ? groundY(p.x, p.z) + (p.up === undefined ? up : p.up) : p.y + (p.up || 0), v = tmpV.set(p.x, y, p.z).applyMatrix4(cam.matrixWorldInverse), behind = v.z > -.05; v.applyMatrix4(cam.projectionMatrix); return { x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight, behind }; },
  spot: null,
  /* A pin over the place to go. When it is out of sight it waits at the edge of the screen and points the way. */
  mark(spot) { this.spot = spot; $('mark').hidden = !spot; },
  update(dt, cam, who) {
    const W = innerWidth, H = innerHeight; if (this.talkFor > 0) { this.talkFor -= dt; if (this.talkFor <= 0) $('talk').style.opacity = 0; }
    if (this.label && Input.kind !== 'touch') {
      const e = $('act'); if (!this.actWide) this.actWide = e.offsetWidth; const w = this.actWide, s = this.place && this.seen(this.place, cam, .8); let x = W / 2 - w / 2 + 8, y = H * .70; if (s && !s.behind && s.x > 40 && s.x < W - 40 && s.y > 60 && s.y < H + 120) { x = clamp(s.x - 25, 16, W - w - 10); y = clamp(s.y - 25, 104, H - 215); }
      const a = this.actAt || (this.actAt = { x, y }); a.x += (x - a.x) * ease(14, dt); a.y += (y - a.y) * ease(14, dt); e.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`;
    }
    if (this.spot) {
      const p = this.spot, e = $('mark'), s = this.seen(p, cam, 1.7), m = 34, d = far(who.x, who.z, p.x, p.z); let x = s.x, y = s.y; if (s.behind) { x = W - x; y = H * .62; }
      const left = s.behind ? x < W / 2 : x < m, right = s.behind ? x >= W / 2 : x > W - m, edge = left || right; x = left ? m : right ? W - m : x; y = clamp(y, Input.kind !== 'touch' ? 128 : H > W ? 250 : x < 330 ? 178 : 112, H - 170 - 66 * (1 - part(300, 400, x)) - 130 * part(W - 260, W - 160, x)); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const turn = left ? 90 : right ? -90 : 0; if (this.turn !== turn) { this.turn = turn; e.firstChild.style.transform = turn ? `translate(${-turn / 90 * 14}px,-10px) rotate(${turn}deg)` : ''; e.lastChild.style.transform = turn ? `translate(${turn / 90 * 26}px,-6px)` : ''; }
      const near = this.label && this.place && far(this.place.x, this.place.z, p.x, p.z) < 2.4 && Input.kind !== 'touch'; e.style.opacity = near ? 0 : d < (p.r || 2) + 1.5 && !edge ? .3 : 1; const t = d > 7 ? Math.round(d * 1.3 / 5) * 5 + ' steps' : ''; if (e.lastChild.textContent !== t) e.lastChild.textContent = t;
    }
    if (this.ripple) { this.ripple.t += dt; const u = this.ripple.t / 1.4, e = $('hear'); if (u >= 1) { this.ripple = null; e.style.opacity = 0; } else { const a = turnGap(Cam.yaw, headingTo(cam.position.x, cam.position.z, this.ripple.x, this.ripple.z)), r = Math.min(W, H) * .36; e.style.left = clamp(W / 2 - Math.sin(a) * r * 1.35, 44, W - 44) + 'px'; e.style.top = clamp(H / 2 - Math.cos(a) * r, 70, H - 170) + 'px'; e.style.transform = `scale(${.4 + u * 1.3})`; e.style.opacity = (1 - u) * .95; } }
    // the names of keys you know well fold away while you are moving, and come back when you stand still for a bit
    const open = Game.options.hints === 'all' || (Game.as === 'dog' ? Dog.restT || 0 : Man.still) > 5; if (open !== this.open) { this.open = open; $('cmds').classList.toggle('open', open); }
  },
  /* A ripple at the side of the screen that a sound came from. */
  hear(x, z) { this.ripple = { x, z, t: 0 }; },

  /* ---- the two of you: health, warmth and food around each face ---- */
  NEED: [['health', 'h', 'health'], ['warm', 'w', 'warm'], ['food', 'f', 'food']], parts: {}, chips: {},
  FACE: { Happy: 'happy', Curious: 'happy', 'Found it': 'happy', Scared: 'low', Hurt: 'low', Cold: 'low', Hungry: 'low', Tired: 'low' },
  build() {
    for (const id of ['n-man', 'n-dog']) {
      const e = $(id), face = el('div', 'face'), pic = el('canvas', 'photo'), rime = Snowy.frost(168, 168, id === 'n-man' ? 3 : 8); pic.width = pic.height = 176; rime.className = 'photo rime'; face.append(pic, rime); e.append(face); const P = this.parts[id] = { e, pic, rime, need: {}, mood: el('b', 'mood'), key: '' };
      for (const [k, c, s] of this.NEED) { const b = el('div', 'badge ' + c), r = ring(); b.append(r, sign(s)); e.append(b); P.need[k] = { b, r, v: -1, at: 0, was: 0 }; } e.append(P.mood);
    }
    for (const [k, s] of [['wood', 'wood'], ['food', 'food'], ['raw', 'raw'], ['hide', 'hide'], ['cord', 'cord']]) { const n = el('span'), e = el('div', 'chip', sign(s), n); e.hidden = true; $('pack').append(e); this.chips[k] = { e, n, v: 0 }; }
    this.actRing = ring('turn_'); $('act').querySelector('.ring').prepend(this.actRing); $('pause').append(sign('pause')); $('mark').prepend(drawn('0 0 34 42', '<path d="M17 40.500C8.700 31.200 4 24.400 4 17.200a13 13 0 0 1 26 0c0 7.200-4.700 14-13 23.300z" fill="#f29a45" stroke="#11181c" stroke-width="2.600"/><circle cx="17" cy="17" r="5" fill="#11181c"/>'));
    this.dial = drawn('0 0 78 46', '<path class="arc" d="M9 38a30 30 0 0 1 60 0"/><path class="ground" d="M2 41.500h74"/><g></g>'); $('clock').append(this.dial);
    const f = $('cold'); this.rime = () => { const w = Math.min(1100, Math.round(innerWidth * .8)), h = Math.round(w * innerHeight / innerWidth); if (this.rimeFor === w + 'x' + h) return; this.rimeFor = w + 'x' + h; f.textContent = ''; f.append(Snowy.frost(w, h, 11)); };
  },
  /* The frost creeps in from the edges as you get colder. */
  frost(k) { const e = $('cold'), v = k.toFixed(2); if (e.dataset.v === v) return; e.dataset.v = v; if (k > .01) this.rime(); e.style.opacity = Math.min(1, k * 1.5).toFixed(2); if (e.firstChild) e.firstChild.style.transform = `scale(${lerp(1.30, 1, k).toFixed(3)})`; },
  needs(on) { $('needs').hidden = !on; document.body.classList.toggle('stats', on); if (!on) this.clock(); },
  meters(man, dog, mood) {
    const set = (id, n, key, word) => {
      const P = this.parts[id]; P.e.hidden = !n; if (!n) return; for (const [k] of this.NEED) { const N = P.need[k], v = n[k]; if (Math.abs(v - N.v) >= .25 || (v <= 0 && N.v > 0)) { N.v = v; N.r.set(v / 100); } const low = v < 25; if (low !== N.low) { N.low = low; N.b.classList.toggle('low', low); } if (G.time - N.at > .4 || G.time < N.at) { const up = v - N.was > .3 && G.time - N.at < 1; N.at = G.time; N.was = v; if (up !== N.up) { N.up = up; N.b.classList.toggle('up', up); } } }
      if (P.key !== key && Booth.kept[key]) { P.key = key; const x = P.pic.getContext('2d'); x.clearRect(0, 0, 176, 176); x.drawImage(Booth.kept[key], 0, 0, 176, 176); } const ice = (1 - part(8, 42, n.warm)).toFixed(2); if (P.ice !== ice) { P.ice = ice; P.rime.style.opacity = ice; } P.e.classList.toggle('faint', n.health < 20); if (P.mood.textContent !== word) { P.mood.textContent = word; P.mood.hidden = !word; }
      const me = (Game.as === 'dog') === (id === 'n-dog'); if (P.me !== me) { P.me = me; P.e.classList.toggle('me', me); }
    };
    set('n-man', man, man && Booth.man(), Game.as === 'dog' ? '' : 'You'); set('n-dog', dog, dog && Booth.dog() + (this.FACE[mood] || 'calm'), Game.as === 'dog' ? 'You' : mood);
    for (const k in this.chips) { const c = this.chips[k], v = Needs.withMan ? Pack[k] : 0; if (c.v !== v) { c.v = v; c.n.textContent = v || ''; if (!v) c.e.hidden = !c.e.querySelector('em'); else c.e.hidden = false; } }
  },

  /* ---- the list of commands, or round buttons on a touch screen ---- */
  SIGN: { one: 'go', two: 'bring', three: 'stay', call: 'call', pet: 'pet', pack: 'pack', low: 'low', swap: 'dog', home: 'home', mouse1: 'bark', smell: 'smell', jump: 'jump', use: 'use', run: 'go' },
  SHORT: { one: 'Go', two: 'Bring', three: 'Stay', call: 'Whistle', pet: 'Pet', pack: 'Pack', low: 'Low', swap: 'Switch', home: 'Home', mouse1: 'Bark', smell: 'Smell', jump: 'Jump' },
  /* On a touch screen the ones you need most sit closest to your thumb. */
  CLOSE: ['call', 'mouse1', 'pet', 'one', 'smell', 'pack', 'jump', 'three', 'two', 'low', 'swap', 'home'],
  /* want: the command the story is waiting for, shown brighter */
  list: [], sig: '', want: '',
  commands(list) {                                                      // [action, key, words]
    const sig = list.map(l => l.join()).join('|') + Input.kind + this.want + Game.dogInfo.name + innerWidth; if (sig === this.sig) return; this.sig = sig; this.list = list; const L = Game.options.learned || (Game.options.learned = {});
    const icon = (a, words) => (a === 'one' && /rabbit/.test(words) ? 'rabbit' : a === 'low' && /up/.test(words) ? 'up' : a === 'swap' && /man/.test(words) ? 'man' : this.SIGN[a]), c = $('cmds'); c.textContent = '';
    if (Input.kind !== 'touch') for (const [a, , words] of list) { const d = el('div', a === this.want ? 'want' : (L[a] || 0) > 5 ? 'known' : '', el('span', 'w', this.names(words)), sign(icon(a, words)), keyCap(a)); d.dataset.a = a; c.append(d); } else this.pads(list, icon);
  },
  /* Round buttons in two rings around the big one. They stay put, so your thumb can learn where they are. */
  pads(list, icon) {
    const p = $('pads'), k = Math.min(1, innerWidth / 470, innerHeight / 400), place = [[104, 0], [104, 45], [104, 90], ...[0, 23, 45, 67, 90].map(a => [180, a]), [254, 8], [254, 25]], L = list.filter(l => l[0] !== 'run').sort((a, b) => this.CLOSE.indexOf(a[0]) - this.CLOSE.indexOf(b[0])); for (const b of [...p.children]) if (b !== this.useBtn) b.remove(); p.style.transform = `scale(${k})`;
    L.forEach(([a, , words], i) => { const [r, deg] = place[Math.min(i, place.length - 1)], b = el('button', a === this.want ? 'want' : '', sign(icon(a, words)), el('span', '', a === 'low' && /up/.test(words) ? 'Up' : a === 'one' && /rabbit/.test(words) ? 'Rabbit' : this.SHORT[a])), t = deg * Math.PI / 180; b.setAttribute('aria-label', this.names(words)); b.dataset.a = a; b.style.left = `${-54 - Math.cos(t) * r}px`; b.style.top = `${-54 - Math.sin(t) * r}px`; this.tap(b, a); p.append(b); });
    if (!this.useBtn) { const b = this.useBtn = el('button', 'main', sign('use'), el('span')); b.style.left = b.style.top = '-54px'; b.dataset.a = 'use'; b.prepend(this.useRing = ring('turn')); this.tap(b, 'use'); p.prepend(b); }
  },
  tap(b, a) { const stop = e => { e.preventDefault(); Input.release(a); }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.start(); Input.press(a); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); },
  refresh() { this.sig = ''; if (this.said) { $('goal').dataset.v = ''; const w = this.goalWas; this.goalWas = ''; this.goal(...this.said); this.goalWas = w; } },
  touchUse() { const b = this.useBtn; if (!b || Input.kind !== 'touch') return; const t = this.label ? this.names(this.label) : ''; if (b.dataset.t !== t) { b.dataset.t = t; const hold = t.startsWith('Hold to '), w = b.lastChild; w.textContent = hold ? t.slice(8) : t; if (hold) w.prepend(el('b', '', 'Hold: ')); b.classList.toggle('wordy', hold || t.length > 15); if (t) delete b.dataset.idle; else b.dataset.idle = ''; } this.useRing.set(t ? this.share : 0); },
  /* A command was used: it jumps, and after a few times its name is no longer needed. */
  flash(a) { const L = Game.options.learned || (Game.options.learned = {}); if (this.flashed !== a || G.time - this.flashAt > .6 || G.time < this.flashAt) { L[a] = (L[a] || 0) + 1; if (L[a] === 6) this.sig = ''; } this.flashed = a; this.flashAt = G.time; for (const d of $('cmds').children) if (d.dataset.a === a) { d.classList.add('hit'); setTimeout(() => d.classList.remove('hit'), 220); } },

  /* ---- a question with two or three answers. Read .picked later. ---- */
  ask(title, options) {
    const box = $('choice'), q = { picked: null, options }, set = el('div', 'set2'); box.textContent = ''; box.append(el('h2', '', this.fill(title)), set);
    options.forEach((o, i) => { const t = el('span', 't', this.fill(o.text)); if (o.small) t.append(el('small', '', this.fill(o.small))); const b = el('button', 'row hot', t); b.onclick = () => { if (q.picked !== null) return; q.picked = i; box.hidden = true; Sound.start(); Sound.tick(); this.asking = null; Input.clear(); Game.free(false); }; b.onpointerenter = () => b.focus({ preventScroll: true }); set.append(b); });
    box.hidden = false; this.asking = q; Game.free(true); set.firstChild.focus({ preventScroll: true }); return q;
  },
};
window.Hud = Hud;
