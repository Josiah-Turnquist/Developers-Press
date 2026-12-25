'use strict';
/* Words and meters on the screen. */

const $ = id => document.getElementById(id);
const Hud = {
  /* Put the dog's own name and he or she into a line of text. */
  fill(s) {
    const d = Game.dogInfo, girl = d.sex === 'girl', w = { n: d.name, he: girl ? 'she' : 'he', him: girl ? 'her' : 'him', his: girl ? 'her' : 'his', self: girl ? 'herself' : 'himself', boy: girl ? 'girl' : 'boy' };
    if (Input.fingers) s = s.replace(/\b(Press|press|Hold|hold) (Space|Shift|[A-Z1-3])\b/g, (m, how, key) => { if (key === 'E') return how === 'Press' ? 'Tap the big button' : how === 'press' ? 'tap the big button' : `${how} the big button`; if (key === 'Shift') return how[0] === how[0].toUpperCase() ? 'Push the circle all the way' : 'push the circle all the way'; const q = this.list.find(l => l[1] === key); return `${how === 'Press' ? 'Tap' : how === 'press' ? 'tap' : how} ${q ? q[2] : 'the button'}`; });
    return s.replace(/\{(\w+)\}/g, (m, k) => { const low = k.toLowerCase(), v = w[low]; return v === undefined ? m : k !== low ? v[0].toUpperCase() + v.slice(1) : v; });
  },
  put(id, v) { const e = $(id); if (e.dataset.v !== v) { e.dataset.v = v; e.textContent = v; } },
  goal(text, small = '') { const e = $('goal'), v = text + '|' + small; if (e.dataset.v === v) return; e.dataset.v = v; e.textContent = this.fill(text || ''); if (small) { const s = document.createElement('small'); s.textContent = this.fill(small); e.append(s); } },
  show(on) { $('hud').classList.toggle('off', !on); },
  film(on) { document.body.classList.toggle('filming', on); $('film').classList.toggle('film', on); $('hud').classList.toggle('quiet', on); },
  fade(v) { $('fade').style.opacity = v; },

  /* Spoken lines. */
  talkFor: 0,
  /* When words wrap onto a second line, shrink the plate behind them to fit. */
  snug(box) { box.style.width = ''; const r = document.createRange(); r.selectNodeContents(box); let a = 1e9, b = 0; for (const q of r.getClientRects()) { a = Math.min(a, q.left); b = Math.max(b, q.right); } if (b > a) { const s = getComputedStyle(box); box.style.width = Math.ceil(b - a + 2 + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) + 'px'; } },
  say(text, secs) { const t = this.fill(text), box = $('talk'); box.textContent = t; box.style.opacity = 1; this.snug(box); this.talkFor = secs || clamp(1.5 + t.length * .054, 2.4, 8); return this.talkFor; },
  hush() { this.talkFor = 0; $('talk').style.opacity = 0; },
  card(title, line) { $('card').children[0].textContent = title || ''; $('card').children[1].textContent = line || ''; $('card').style.opacity = title ? 1 : 0; },

  /* Small notes such as "+1 wood". */
  pop(text) { const p = $('pops'), t = this.fill(text), last = p.lastChild; if (last && last.textContent === t) last.remove(); const d = document.createElement('div'); d.className = 'plate'; d.textContent = t; p.append(d); while (p.children.length > 4) p.firstChild.remove(); setTimeout(() => d.remove(), 2600); },
  clock(day, words, feel) { $('clock').hidden = !words && !feel; const b = $('clock').children; const a = day ? `Day ${day}` : ''; const v = [a, words].filter(Boolean).join(', '); if (b[0].textContent !== v) b[0].textContent = v; if (b[1].textContent !== (feel || '')) b[1].textContent = feel || ''; },

  /* What the use button does right now. */
  act(label, part_ = 0, key = 'E') {
    const e = $('act'); this.label = label; if (!label) { e.hidden = true; return; }
    e.hidden = false; const k = e.querySelector('.k'), w = e.querySelector('.w'); if (k.textContent !== key) k.textContent = key; const t = this.fill(label); if (w.textContent !== t) w.textContent = t; e.querySelector('.fill').style.width = part_ * 100 + '%';
  },

  /* A marker over the place to go, held at the edge of the screen when it is behind you. */
  spot: null,
  mark(spot) { this.spot = spot; $('mark').hidden = !spot; },
  update(dt, cam, who) {
    if (this.talkFor > 0) { this.talkFor -= dt; if (this.talkFor <= 0) $('talk').style.opacity = 0; }
    if (this.spot) {
      const s = this.spot, W = innerWidth, H = innerHeight, y = s.y === undefined ? groundY(s.x, s.z) + (s.up === undefined ? 1.7 : s.up) : s.y, v = tmpV.set(s.x, y, s.z).applyMatrix4(cam.matrixWorldInverse), behind = v.z > 0; v.applyMatrix4(cam.projectionMatrix);
      let x = (v.x * .5 + .5) * W, q = (-v.y * .5 + .5) * H; if (behind) { x = W - x; q = H * .7; }
      const m = 46, cx = clamp(x, m, W - m), cy = clamp(q, 92, H - 150), edge = behind || cx !== x, d = far(who.x, who.z, s.x, s.z), e = $('mark');
      e.style.transform = `translate(${(behind ? (x < W / 2 ? m : W - m) : cx).toFixed(1)}px,${cy.toFixed(1)}px)`; e.style.opacity = d < (s.r || 2) + 1.5 && !edge ? .25 : 1;
      const t = d > 7 ? Math.round(d * 1.3 / 5) * 5 + ' steps' : ''; if (e.lastChild.textContent !== t) e.lastChild.textContent = t;
    }
    if (this.ring) { this.ring.t += dt; const u = this.ring.t / 1.3, e = $('hear'); if (u >= 1) { this.ring = null; e.style.opacity = 0; } else { const a = turnGap(Cam.yaw, headingTo(cam.position.x, cam.position.z, this.ring.x, this.ring.z)), W = innerWidth, H = innerHeight, r = Math.min(W, H) * .36; e.style.left = clamp(W / 2 - Math.sin(a) * r * 1.35, 40, W - 40) + 'px'; e.style.top = clamp(H / 2 - Math.cos(a) * r, 60, H - 160) + 'px'; e.style.transform = `scale(${.4 + u * 1.3})`; e.style.opacity = (1 - u) * .95; } }
  },
  /* A ripple at the side of the screen that a sound came from. */
  hear(x, z) { this.ring = { x, z, t: 0 }; },

  /* ---- meters: health, warmth and food for each of you ---- */
  needs(on) { $('needs').hidden = !on; document.body.classList.toggle('stats', on); if (!on) this.clock(); },
  meters(man, dog, mood) {
    const set = (id, n) => { const m = $(id).querySelectorAll('.meter'); [n.health, n.warm, n.food].forEach((v, i) => { const k = clamp(v / 100).toFixed(3); if (m[i].dataset.v !== k) { m[i].dataset.v = k; m[i].firstChild.style.transform = `scaleX(${k})`; m[i].classList.toggle('low', v < 25); } }); };
    $('n-man').hidden = !man; $('n-dog').hidden = !dog; if (man) set('n-man', man);
    if (dog) { set('n-dog', dog); const b = $('n-dog').firstElementChild, v = Game.dogInfo.name + '|' + mood; if (b.dataset.v !== v) { b.dataset.v = v; b.textContent = Game.dogInfo.name; const e = document.createElement('em'); e.textContent = mood; b.append(e); } }
    const list = this.packList(), v = list.join('|'), p = $('pack'); if (p.dataset.v !== v) { p.dataset.v = v; p.textContent = ''; for (const t of list) { const e = document.createElement('span'); e.textContent = t; p.append(e); } }
  },
  packList() { const P = Pack, L = [], cap = w => w[0].toUpperCase() + w.slice(1); if (!Needs.withMan) return L; for (const k in P.NAMES) if (P[k]) L.push(`${cap(P.NAMES[k])} ${P[k]}`); return L; },

  /* ---- the list of commands, or buttons on a touch screen ---- */
  /* want: the command the story is waiting for, shown brighter */
  list: [], sig: '', want: '',
  commands(list) {                                                      // [action, key, words]
    const sig = list.map(l => l.join()).join('|') + Input.fingers + this.want + Game.dogInfo.name; if (sig === this.sig) return; this.sig = sig; this.list = list;
    const c = $('cmds'), p = $('pads'); c.textContent = ''; p.textContent = '';
    for (const [a, key, words] of list) {
      const d = document.createElement('div'), k = document.createElement('span'); k.className = 'cap'; k.textContent = key; d.append(this.fill(words), k); d.dataset.a = a; if (a === this.want) d.className = 'want'; c.append(d);
      if (a === 'run') continue;
      const b = document.createElement('button'); b.textContent = this.fill(words); b.dataset.a = a; if (a === this.want) b.className = 'want';
      const go = e => { e.preventDefault(); e.stopPropagation(); Sound.start(); Input.press(a); }, stop = e => { e.preventDefault(); Input.release(a); };
      b.addEventListener('pointerdown', go); b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop); p.append(b);
    }
    const use = document.createElement('button'); use.className = 'main'; use.dataset.a = 'use'; use.hidden = true;
    use.addEventListener('pointerdown', e => { e.preventDefault(); Sound.start(); Input.press('use'); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) use.addEventListener(n, () => Input.release('use'));
    p.prepend(use); this.useBtn = use;
  },
  refresh() { this.sig = ''; },
  touchUse() { const b = this.useBtn; if (!b) return; b.hidden = !this.label; const t = this.label ? this.fill(this.label) : ''; if (b.textContent !== t) b.textContent = t; },
  flash(a) { for (const d of $('cmds').children) if (d.dataset.a === a) { d.classList.add('hit'); setTimeout(() => d.classList.remove('hit'), 220); } },

  /* ---- a question with two or three answers. Read .picked later. ---- */
  ask(title, options) {
    const box = $('choice'), q = { picked: null, options }; box.textContent = ''; const h = document.createElement('h2'); h.textContent = this.fill(title); box.append(h);
    options.forEach((o, i) => { const b = document.createElement('button'); b.className = 'row'; const s = document.createElement('span'); s.textContent = this.fill(o.text); if (o.small) { const m = document.createElement('small'); m.textContent = this.fill(o.small); s.append(m); } b.append(s); b.onclick = () => { if (q.picked !== null) return; q.picked = i; box.hidden = true; Sound.start(); Sound.tick(); this.asking = null; Input.clear(); Game.free(false); }; box.append(b); });
    box.hidden = false; this.asking = q; Game.free(true); box.children[1].focus({ preventScroll: true }); return q;
  },
};
window.Hud = Hud;
