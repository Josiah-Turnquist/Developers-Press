'use strict';
/* Keyboard, mouse, touch and game controller, all turned into the same short list of actions. */

const Input = {
  held: new Set(), hits: new Set(), lookX: 0, lookY: 0, stick: { x: 0, y: 0 }, pad: { x: 0, y: 0 }, on: false, noLock: false, idle: 0,
  /* What the player is holding right now: keys, touch or pad. The words and signs on the screen follow it. */
  kind: 'keys', sony: false, fingers: false,
  KEYS: { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyE: 'use', Enter: 'use', KeyF: 'call', KeyQ: 'swap', KeyC: 'low', ControlLeft: 'low', Digit1: 'one', Digit2: 'two', Digit3: 'three', KeyR: 'smell', KeyG: 'pet', KeyH: 'home', KeyB: 'pack', Tab: 'pack', Escape: 'pause', KeyP: 'pause' },
  PADS: { 0: 'use', 1: 'call', 2: 'two', 3: 'swap', 4: 'three', 5: 'one', 6: 'smell', 7: 'run', 9: 'pause', 10: 'run', 11: 'low', 12: 'pack', 13: 'low', 14: 'pet', 15: 'home' },
  /* What each action's button is called: its name, a sign to draw instead of the name, and whether the button is round. */
  NAMES: {
    keys: { use: 'E', call: 'F', mouse1: 'F', smell: 'R', pet: 'G', pack: 'B', low: 'C', swap: 'Q', home: 'H', run: 'Shift', jump: 'Space', one: '1', two: '2', three: '3', pause: 'Esc' },
    pad: { use: 'A', call: 'B', mouse1: 'B', two: 'X', jump: 'X', swap: 'Y', three: 'LB', one: 'RB', smell: 'LT', run: 'RT', pause: 'Menu', pack: ['Up', 'padup'], low: ['Down', 'paddown'], pet: ['Left', 'padleft'], home: ['Right', 'padright'] },
    sony: { use: ['Cross', 'cross'], call: ['Circle', 'circle'], mouse1: ['Circle', 'circle'], two: ['Square', 'square'], jump: ['Square', 'square'], swap: ['Triangle', 'triangle'], three: 'L1', one: 'R1', smell: 'L2', run: 'R2', pause: 'Options', pack: ['Up', 'padup'], low: ['Down', 'paddown'], pet: ['Left', 'padleft'], home: ['Right', 'padright'] },
  },
  label(a) { if (this.kind === 'touch') return ['the button', 'use', true]; const v = this.NAMES[this.kind === 'pad' ? (this.sony ? 'sony' : 'pad') : 'keys'][a] || a; const [t, icon] = [].concat(v); return [t, icon || '', this.kind === 'pad' && ['use', 'call', 'mouse1', 'two', 'jump', 'swap'].includes(a)]; },

  init(view) {
    this.view = view;
    const typing = e => e.target && e.target.tagName === 'INPUT';
    addEventListener('keydown', e => {
      if (typing(e)) return; const a = this.KEYS[e.code]; if (!a) return; this.with('keys');
      if (a === 'pause') { if (!e.repeat) this.pause(); return; }
      if (!this.on) return; e.preventDefault(); if (!e.repeat) this.press(a);
    });
    addEventListener('keyup', e => { const a = this.KEYS[e.code]; if (a) this.release(a); });
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.on) this.pause(); });

    view.addEventListener('contextmenu', e => e.preventDefault());
    let drag = null;
    view.addEventListener('pointerdown', e => {
      if (!this.on) return; view.focus({ preventScroll: true });
      if (e.pointerType === 'touch') return this.touchStart(e);
      this.with('keys'); const b = e.button === 2 ? 'mouse2' : e.button === 0 ? 'mouse1' : ''; if (!b) return;
      if (document.pointerLockElement === view) return this.press(b);
      if (!this.noLock) { this.lock(); return; }
      drag = { x: e.clientX, y: e.clientY, far: 0, b }; try { view.setPointerCapture(e.pointerId); } catch (_) {} if (b === 'mouse2') this.press(b);
    });
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return this.touchMove(e);
      if (document.pointerLockElement === view) { const f = v => clamp(v, -260, 260); this.lookX += f(e.movementX); this.lookY += f(e.movementY); this.idle = 0; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) this.with('keys'); return; }
      if (drag && this.on) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); this.lookX += dx * 1.4; this.lookY += dy * 1.4; this.idle = 0; }
    });
    const up = e => {
      if (e.pointerType === 'touch') return this.touchEnd(e);
      const b = e.button === 2 ? 'mouse2' : 'mouse1'; if (drag && drag.far < 6 && drag.b === 'mouse1' && this.on) { this.press('mouse1'); setTimeout(() => this.release('mouse1'), 60); }
      drag = null; this.release(b);
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement === view) this.hadLock = true; else if (this.on && this.hadLock) { this.hadLock = false; if (!this.letGo) this.pause(); this.letGo = false; } });
    document.addEventListener('pointerlockerror', () => { this.noLock = true; });
    if (matchMedia('(pointer: coarse)').matches) this.with('touch');
  },
  /* Hide the pointer and steer the view with the mouse. If the browser says no, dragging works instead. */
  lock() { if (this.fingers || this.noLock || !this.view.requestPointerLock) { if (!this.view.requestPointerLock) this.noLock = true; return; } try { const p = this.view.requestPointerLock(); if (p && p.catch) p.catch(() => { if (document.pointerLockElement !== this.view) this.noLock = true; }); } catch (_) { this.noLock = true; } },
  unlock() { if (document.pointerLockElement) { this.letGo = true; document.exitPointerLock(); } },
  pause() {},
  press(a) { this.held.add(a); this.hits.add(a); },
  release(a) { this.held.delete(a); },
  clear() { this.held.clear(); this.hits.clear(); this.stick.x = this.stick.y = 0; this.finger = this.eye = null; const k = document.querySelector('#stick i'); if (k) k.style.transform = ''; },
  hit(a) { return this.hits.has(a); },
  is(a) { return this.held.has(a); },
  /* The player picked up something else to play with. */
  with(kind) { if (kind === this.kind) return; this.kind = kind; this.fingers = kind === 'touch'; document.body.classList.toggle('fingers', this.fingers); if (window.Hud) Hud.refresh(); },
  setFingers(on) { this.with(on ? 'touch' : 'keys'); },
  /* One finger moves, another looks around. */
  touchStart(e) {
    this.with('touch'); const r = document.getElementById('stick').getBoundingClientRect();
    if (!this.finger && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .4) { this.finger = { id: e.pointerId, x: r.left + r.width / 2, y: r.top + r.height / 2 }; this.touchMove(e); } else if (!this.eye) this.eye = { id: e.pointerId, x: e.clientX, y: e.clientY };
  },
  touchMove(e) {
    if (this.finger && e.pointerId === this.finger.id) { let x = (e.clientX - this.finger.x) / 52, y = (e.clientY - this.finger.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick.x = x; this.stick.y = -y; document.querySelector('#stick i').style.transform = `translate(${x * 40}px,${y * 40}px)`; }
    if (this.eye && e.pointerId === this.eye.id) { this.lookX += (e.clientX - this.eye.x) * 2.3; this.lookY += (e.clientY - this.eye.y) * 1.9; this.eye.x = e.clientX; this.eye.y = e.clientY; this.idle = 0; }
  },
  touchEnd(e) { if (this.finger && e.pointerId === this.finger.id) { this.finger = null; this.stick.x = this.stick.y = 0; document.querySelector('#stick i').style.transform = ''; } if (this.eye && e.pointerId === this.eye.id) this.eye = null; },
  /* Which way the player wants to go: x right, y forward. */
  move() {
    let x = (this.is('right') ? 1 : 0) - (this.is('left') ? 1 : 0) + this.stick.x + this.pad.x, y = (this.is('up') ? 1 : 0) - (this.is('down') ? 1 : 0) + this.stick.y + this.pad.y;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return { x, y, l: Math.min(1, l) };
  },
  running() { return this.is('run') || (this.fingers && Math.hypot(this.stick.x, this.stick.y) > .93); },
  /* Read the game controller. In menus the arrows and the left stick move from one choice to the next. */
  down: {}, nudged: 0,
  poll(dt) {
    this.idle += dt; let g = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected) { g = p; break; } } catch (_) {}
    if (!g) { this.pad.x = this.pad.y = 0; return; } this.sony = /sony|playstation|dualshock|dualsense|054c/i.test(g.id || '');
    const dead = v => (Math.abs(v) < .16 ? 0 : v); this.pad.x = dead(g.axes[0] || 0); this.pad.y = -dead(g.axes[1] || 0);
    const lx = dead(g.axes[2] || 0), ly = dead(g.axes[3] || 0); if (lx || ly) { this.lookX += lx * Math.abs(lx) * 1500 * dt; this.lookY += ly * Math.abs(ly) * 1000 * dt; this.idle = 0; }
    if (Math.max(Math.abs(this.pad.x), Math.abs(this.pad.y), Math.abs(lx), Math.abs(ly)) > .4) this.with('pad');
    if (!this.on) { const y = Math.abs(this.pad.y) > .55 ? Math.sign(this.pad.y) : 0, x = Math.abs(this.pad.x) > .55 ? Math.sign(this.pad.x) : 0, way = y ? (y > 0 ? 12 : 13) : x ? (x > 0 ? 15 : 14) : 0; this.nudged -= dt; if (!way) this.nudged = 0; else if (this.nudged <= 0) { this.nudged = .24; Menu.padKey(way); } }
    for (const i in this.PADS) {
      const d = !!(g.buttons[i] && g.buttons[i].pressed), was = this.down[i]; if (d && !was) { this.with('pad'); const a = +i === 2 && (Game.as === 'dog' || !Story.cmds.has('bring')) ? 'jump' : this.PADS[i]; this.down[i] = a; if (a === 'pause') this.pause(); else if (this.on) this.press(a); else Menu.padKey(+i); }
      if (!d && was) { this.release(was); this.down[i] = ''; }
    }
  },
  done() { this.hits.clear(); this.lookX = this.lookY = 0; },
};
