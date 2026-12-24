'use strict';
/* Keyboard, mouse, touch and game controller, all turned into the same short list of actions. */

const Input = {
  held: new Set(), hits: new Set(), lookX: 0, lookY: 0, stick: { x: 0, y: 0 }, pad: { x: 0, y: 0 }, on: false, noLock: false, idle: 0,
  fingers: false,
  KEYS: { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyE: 'use', Enter: 'use', KeyF: 'call', KeyQ: 'swap', KeyC: 'low', ControlLeft: 'low', Digit1: 'one', Digit2: 'two', Digit3: 'three', KeyR: 'smell', KeyG: 'pet', KeyH: 'home', KeyB: 'pack', Tab: 'pack', Escape: 'pause', KeyP: 'pause' },

  init(view) {
    this.view = view;
    const typing = e => e.target && e.target.tagName === 'INPUT';
    addEventListener('keydown', e => {
      if (typing(e)) return; const a = this.KEYS[e.code]; if (!a) return;
      if (a === 'pause') { if (!e.repeat) this.pause(); return; }
      if (!this.on) return; e.preventDefault(); this.setFingers(false); if (!e.repeat) this.press(a);
    });
    addEventListener('keyup', e => { const a = this.KEYS[e.code]; if (a) this.release(a); });
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.on) this.pause(); });

    view.addEventListener('contextmenu', e => e.preventDefault());
    let drag = null;
    view.addEventListener('pointerdown', e => {
      if (!this.on) return; view.focus({ preventScroll: true });
      if (e.pointerType === 'touch') return this.touchStart(e);
      this.setFingers(false); const b = e.button === 2 ? 'mouse2' : e.button === 0 ? 'mouse1' : ''; if (!b) return;
      if (document.pointerLockElement === view) return this.press(b);
      if (!this.noLock) { this.lock(); return; }
      drag = { x: e.clientX, y: e.clientY, far: 0, b }; try { view.setPointerCapture(e.pointerId); } catch (_) {} if (b === 'mouse2') this.press(b);
    });
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return this.touchMove(e);
      if (document.pointerLockElement === view) { const f = v => clamp(v, -260, 260); this.lookX += f(e.movementX); this.lookY += f(e.movementY); this.idle = 0; return; }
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
    if (matchMedia('(pointer: coarse)').matches) this.setFingers(true);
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
  /* One finger moves, another looks around. */
  setFingers(on) { if (on === this.fingers) return; this.fingers = on; document.body.classList.toggle('fingers', on); if (window.Hud) Hud.refresh(); },
  touchStart(e) {
    this.setFingers(true); const r = document.getElementById('stick').getBoundingClientRect();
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
  PADS: { 0: 'use', 1: 'call', 2: 'two', 3: 'swap', 4: 'three', 5: 'one', 6: 'smell', 7: 'run', 9: 'pause', 10: 'run', 11: 'low', 12: 'pack', 13: 'low', 14: 'pet', 15: 'home' },
  poll(dt) {
    this.idle += dt; let g = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected) { g = p; break; } } catch (_) {}
    if (!g) { this.pad.x = this.pad.y = 0; return; }
    const dead = v => (Math.abs(v) < .16 ? 0 : v); this.pad.x = dead(g.axes[0] || 0); this.pad.y = -dead(g.axes[1] || 0);
    const lx = dead(g.axes[2] || 0), ly = dead(g.axes[3] || 0); if (lx || ly) { this.lookX += lx * Math.abs(lx) * 1500 * dt; this.lookY += ly * Math.abs(ly) * 1000 * dt; this.idle = 0; }
    this.was = this.was || {}; for (const i in this.PADS) { const d = !!(g.buttons[i] && g.buttons[i].pressed), a = this.PADS[i]; if (d && !this.was[i]) { if (a === 'pause') this.pause(); else if (this.on) this.press(a); else Menu.padKey(+i); } if (!d && this.was[i]) this.release(a); this.was[i] = d; }
  },
  done() { this.hits.clear(); this.lookX = this.lookY = 0; },
};
