'use strict';
/* Tells the story one step at a time. A chapter is a list of scenes. Every scene knows how to set itself up
   from nothing (set) and what happens in it (run), so the game can save, or try a scene again, at the start of any scene.

   Inside run, "yield" means wait: a number waits that many seconds, a function waits until it gives true. */

const CHAPTERS = [];
const Story = {
  sides: [], kit: null, free: false,
  ch: 0, at: 0, gen: null, until: null, hint: null, props: [], fires: [], cmds: new Set(), failing: false, onTick: null, chat: [], time: 0, fadeNow: 0, fadeGoal: 0, fadeSecs: 1,

  /* ---- starting and stopping ---- */
  begin(ch, at = 0, kit = null) {
    this.clear(); this.kit = kit; this.free = false; this.ch = ch; this.at = at; Game.state = 'play'; Game.enter(); Hud.fade(1); this.fadeNow = this.fadeGoal = 1; this.gen = this.play(at === 0); this.until = null; this.time = 0;
  },
  clear() {
    Game.dark = false; this.gen = null; this.until = null; this.hint = null; this.onTick = null; this.chat = []; this.failing = false; this.robot = null; Camp.close(true); Acts.clear(); this.sides = []; Wild.stop(); Others.stop(); Clock.stop(); Flock.clear(); Thieves.clear(); Scent.clear(); FX.story.clear(); Needs.stop(); Cam.cut(); Hud.goal(''); Hud.mark(null); Hud.hush(); Hud.card(''); Hud.show(true); Hide.extra = []; Hud.want = ''; $('pops').textContent = ''; Build.burn(false); if (Build.axe) Build.axe.visible = true;
    for (const p of this.props) { p.removeFromParent(); if (p.geometry && p.geometry.own) p.geometry.dispose(); } this.props = []; for (const f of this.fires) f.remove(); this.fires = []; Little.clear();
    Build.gates.pen.set(true, true); Build.gates.corral.set(false, true); Build.span.set(false); Build.logWay.on = true; Bus.set({}); Bus.onFix = null; Game.held = false; this.allow(); U.uDogEyes.value = 0; Sky.storm = Sky.shower = Sky.showerGoal = Sky.flash = Sky.rumble = 0; Sky.white = Sky.whiteGoal = 0; this.stormGoal = 0; this.eyesGoal = 0; Man.carrying = null; Man.frozen = Dog.frozen = false; Man.hits = 0; Man.b.lieGoal = 0; Man.auto = null; Dog.pose_ = ''; Dog.drag = 1; Dog.low = false; Dog.ears = []; Dog.frozenWiggle = false; Dog.noHug = false; Dog.prize = false; Dog.weak = false; Man.fixed = null; Man.gone = false; this.noTrail = false; this.noSmell = false; if (Dog.b) { Dog.b.dangle = 0; Dog.b.shutEyes = 0; Dog.b.root.visible = true; Dog.bite(null); } Man.b.root.visible = true; $('choice').hidden = $('found').hidden = true; Hud.asking = Hud.reading = null; Maker.close();
  },
  /* The first time, everything big is built while the screen is black. The title is up already, so there is something to look at. */
  *warm(title, line) { if (Game.isReady) return; $('pause').hidden = true; Game.dark = true; yield; Hud.card(title, line, true); yield .4; yield* Game.ready(); Game.dark = false; $('pause').hidden = false; },
  *play(first) {
    const now = CHAPTERS[this.ch]; yield* this.warm(now.title, first ? now.line : ''); if (!first || !now.card) Hud.card('');
    for (;;) {
      const C = CHAPTERS[this.ch], sc = C.scenes[this.at];
      if (first) { this.save(); Music.play(C.music || 'open'); if (C.card) yield* this.opening(C.title, C.line, C.card); }
      sc.set(this); this.save(); Hud.show(true); if (sc.music) Music.play(sc.music); this.until = null; yield .15; this.fadeTo(0, first ? 1.6 : 1); first = false;
      yield* this.rest(C); yield* this.out(1.6); this.ch++; this.at = 0; if (this.ch >= CHAPTERS.length) { Game.finish(); return; }
      this.clear(); first = true;
    }
  },
  /* A big title over an empty corner of the valley. Nobody is there yet. K: season, hour, where the camera is and where it drifts to
     (heights are counted from the ground), and set, for anything else that should be in the picture. */
  *opening(title, line, K) {
    this.fadeNow = this.fadeGoal = 1; Hud.fade(1); Hud.show(false); $('pause').hidden = true; this.postcard(K); yield .1; this.fadeTo(0, 1.5); yield .45; Hud.card(title, line, true);
    let t = 0; yield dt => (t += dt) > 5.2 || (t > .7 && (Input.hit('use') || Input.hit('jump') || Input.hit('mouse1'))); Hud.card(''); yield* this.out(.95); this.tidy(); $('pause').hidden = false;
  },
  /* K.at is what the picture is of. It stands to the right of the words, or in the middle on a narrow screen. */
  postcard(K) {
    const up = q => [q[0], groundY(q[0], q[2]) + q[1], q[2]], at = up(K.at), fov = K.fov || 42, side = Math.atan((lerp(.5, K.side || .63, part(.8, 1.5, G.camera.aspect)) * 2 - 1) * Math.tan(fov * Math.PI / 360) * G.camera.aspect), look = q => { const h = headingTo(q[0], q[2], at[0], at[2]) + side, d = far(q[0], q[2], at[0], at[2]); return [q[0] + Math.sin(h) * d, at[1] + (K.lift || 0), q[2] + Math.cos(h) * d]; }, a = up(K.pos), b = up(K.pos2 || K.pos);
    Sky.look(K.season, K.hour, 0, K.sky || {}); Sky.storm = this.stormGoal = K.storm || 0; windowMat.emissiveIntensity = K.lit || Sky.now.stars > .15 ? 1.5 : .06; Man.b.root.visible = Dog.b.root.visible = false; Man.frozen = Dog.frozen = true; Build.burn(!!K.burnt); Build.span.set(!!K.broken); if (K.set) K.set(this);
    Cam.shot({ secs: 9, sharp: true, bars: false, fov, pos: a, look: look(a), pos2: b, look2: look(b) }); G.fresh = true;
  },
  /* This scene and every scene after it, to the end of the chapter. */
  *rest(C) {
    for (;;) {
      yield* C.scenes[this.at].run(this); this.at++; this.hint = null; this.robot = null; Hud.want = ''; if (this.at >= C.scenes.length) return;
      const next = C.scenes[this.at]; this.save(); if (next.music) Music.play(next.music);
      if (next.fresh) { yield* this.out(1); this.tidy(); next.set(this); if (next.later) { Hud.show(false); Hud.card(next.later, ''); yield 2.1; Hud.card(''); yield .6; Hud.show(true); } yield .1; this.fadeTo(0, 1); }
    }
  },
  /* Clear away the last scene but keep the chapter going. */
  tidy() { const g = this.gen, c = this.ch, a = this.at; this.clear(); this.gen = g; this.ch = c; this.at = a; },
  save() { if (Needs.on) this.kit = { man: { ...Needs.man }, dog: { ...Needs.dog }, pack: Pack.copy() }; Game.saved = { ch: this.ch, at: this.at, dog: { ...Game.dogInfo }, trust: Math.round(Dog.trust), kit: this.kit, best: Math.max(this.ch, (Game.saved && Game.saved.best) || 0) }; Game.keep(); },
  /* Turn on staying alive for this scene. What you carry goes along from scene to scene.
     o: air (how cold it is), withDog, man, dog, pack (the least you start with), exact (start with just that) */
  live(o = {}) {
    const k = o.exact ? {} : this.kit || {}, wet = q => (q ? { water: 62 } : {}), least = (have, min) => { const r = { ...min }; for (const q in have || {}) r[q] = typeof have[q] === 'number' ? Math.max(have[q], (min || {})[q] || 0) : have[q] || (min || {})[q]; return r; };
    Needs.start({ ...o, man: least(k.man, { ...wet(k.man), ...(o.man || { health: 80, warm: 70, food: 55 }) }), dog: least(k.dog, { ...wet(k.dog), ...(o.dog || { health: 80, warm: 80, food: 55 }) }), pack: least(k.pack, o.pack || {}) }); if (Dog.b && !Dog.pup) { Dog.b.dressUp(Pack.dogCoat); Dog.b.packUp(Pack.bags); } if (Dog.b && Needs.withDog) Booth.dog();
  },
  /* Something going on beside the main story, such as falling asleep. */
  side(gen) { this.sides.push({ gen, until: 0 }); },
  turnSide(q, dt) { let guard = 0; while (guard++ < 40) { const u = q.until; if (typeof u === 'number') { q.until = u - dt; if (q.until > 0) return true; dt = 0; } else if (typeof u === 'function') { if (!u(dt)) return true; } const r = q.gen.next(); if (r.done) return false; q.until = r.value === undefined ? 0 : r.value; if (r.value === undefined) return true; } return true; },
  /* Something went wrong for the player: fade, say so kindly, and start this scene over. */
  fail(line = "Let's try that again.") { if (this.failing) return; this.failing = true; this.gen = this.retry(line); this.until = null; },
  *retry(line) { Man.frozen = Dog.frozen = true; Acts.clear(); yield* this.out(.9); Hud.goal(''); Hud.mark(null); Hud.say(line, 2.4); yield 2.3; this.tidy(); this.failing = false; const sc = CHAPTERS[this.ch].scenes[this.at]; sc.set(this); if (sc.music) Music.play(sc.music); yield .15; this.fadeTo(0, .9); this.gen = this.resume(); },
  *resume() { yield* this.rest(CHAPTERS[this.ch]); yield* this.out(1.6); this.ch++; this.at = 0; if (this.ch >= CHAPTERS.length) { Game.finish(); return; } this.clear(); this.gen = this.play(true); },

  tick(dt) {
    this.time += dt; if (this.fadeNow !== this.fadeGoal) { this.fadeNow = step(this.fadeNow, this.fadeGoal, dt / Math.max(this.fadeSecs, .01)); Hud.fade(this.fadeNow); }
    Sky.storm += clamp(this.stormGoal - Sky.storm, -dt * .25, dt * .25); U.uDogEyes.value = step(U.uDogEyes.value, this.eyesGoal, dt * 1.1);
    if (this.chat.length && Hud.talkFor <= .05) { const c = this.chat[0]; if (!c.gap || (c.gap -= dt) <= 0) { this.chat.shift(); Hud.say(c.text, c.secs); } }
    if (this.onTick) this.onTick(dt); for (const q of this.sides.slice()) if (!this.turnSide(q, dt)) { const i = this.sides.indexOf(q); if (i >= 0) this.sides.splice(i, 1); } if (this.failing && !this.gen) return; let guard = 0;
    while (this.gen && guard++ < 40) {
      const u = this.until; if (typeof u === 'number') { this.until = u - dt; if (this.until > 0) return; dt = 0; } else if (typeof u === 'function') { if (!u(dt)) return; }
      const g = this.gen, r = g.next(); if (this.gen !== g) { this.until = null; return; } if (r.done) { this.gen = null; return; } this.until = r.value === undefined ? 0 : r.value; if (r.value === undefined) return;
    }
  },

  /* ---- words ---- */
  /* Say a line and wait until it is over. Pressing the use button moves on. */
  *say(text, secs) { this.chat = []; Hud.say(text, secs); yield .35; yield () => Hud.talkFor <= .05 || (Man.frozen && !Acts.now && (Input.hit('use') || Input.hit('jump') || Input.hit('mouse1')) && (Hud.hush(), true)); yield .12; },
  *tell(...lines) { for (const l of lines) yield* this.say(l); },
  say_(text, secs) { this.chat = []; Hud.say(text, secs); },
  /* Say a line while the player keeps going. */
  note(text, gap = 0, secs) { this.chat.push({ text, gap, secs }); },

  /* ---- goals ---- */
  goal(text, spot = null, small = '') { Hud.goal(text, small); Hud.mark(spot); this.hint = spot ? { to: spot } : null; },
  get who() { return Game.as === 'dog' ? Dog.b : Man.b; },
  near(spot, r) { const p = typeof spot === 'function' ? spot() : spot; return far(this.who.x, this.who.z, p.x, p.z) < r; },
  /* Walk somewhere. lines: [how much of the way (0 to 1), words]. */
  *reach(text, spot, r = 2.5, o = {}) {
    this.goal(text, { ...spot, r }, o.small); const total = Math.max(1, far(this.who.x, this.who.z, spot.x, spot.z)), lines = (o.lines || []).slice(); this.hint = { to: spot, via: o.via, ...o.hint }; let best = 0;
    yield dt => { const d = far(this.who.x, this.who.z, spot.x, spot.z); best = Math.max(best, 1 - d / total); while (lines.length && best >= lines[0][0]) this.note(lines.shift()[1]); if (o.each) o.each(dt, d); return d < r && (!o.also || o.also()); }; if (!o.stay) { Hud.mark(null); }
  },
  /* Wait for the player to press the use button at a spot. */
  *use(label, at, o = {}) {
    let done = false; const p = typeof at === 'function' ? at() : at; if (o.goal) this.goal(o.goal, o.mark === false ? null : { x: p.x, z: p.z, y: p.y, up: o.up, r: 1 }, o.small); this.hint = { to: at, press: 'use', hold: o.hold, ...o.hint };
    const a = Acts.add({ label, at, r: 1.9, first: true, who: Game.as, ...o, fn: () => { done = true; } }); yield () => done || (o.or && o.or()); a.off(); Hud.act(''); this.hint = null; if (o.goal) Hud.mark(null); Sound.tick();
  },
  /* Wait until the player gives a command. want: the command's button, shown brighter until then. */
  *order(a, text, o = {}) { let n = 0; const old = this.onOrder, need = o.times || 1; if (text) this.goal(text, o.spot || null, o.small); this.more(a === 'one' ? 'go' : a === 'two' ? 'bring' : a === 'three' ? 'stay' : a); Hud.want = a; this.hint = { press: a, to: o.spot }; this.onOrder = q => { if (old) old(q); if (q === a) n++; }; yield () => n >= need || (o.or && o.or()); this.onOrder = old; Hud.want = ''; this.hint = null; },
  /* Wait for something, with a hint for how to get there. */
  *until_(text, fn, o = {}) { if (text) this.goal(text, o.spot || null, o.small); this.hint = o.hint || (o.spot ? { to: o.spot } : null); if (o.want) Hud.want = o.want; yield fn; Hud.want = ''; this.hint = null; if (o.spot) Hud.mark(null); },
  /* The closest thing of a kind that is lying around: stick, log, berry or cache. */
  nearest(type) {
    const w = this.who, q = this.near_; if (q && q.type === type && G.time - q.at < .5 && q.spot.back <= Spots.day) return q.spot; const kinds = [].concat(type); let best = null, near = 1e9;
    for (const s of Spots.list) if (kinds.includes(s.type) && s.back <= Spots.day && !Spots.gone(s) && !(s.only && !s.only())) { const d = far(s.x, s.z, w.x, w.z); if (d < near) { near = d; best = s; } } this.near_ = { type, at: G.time, spot: best }; return best;
  },
  /* Collect something until you carry enough. The marker shows the closest one. */
  *gather(what, n, text, type = 'stick', o = {}) {
    let t = 0; this.hint = { to: () => this.nearest(type), press: 'use', hold: true };
    yield dt => { t -= dt; if (t <= 0) { t = .4; Hud.goal(text, `${Math.min(Pack[what], n)} of ${n}${o.small ? '. ' + o.small : ''}`); const s = o.mark === false ? null : this.nearest(type); Hud.mark(s ? { x: s.x, z: s.z, r: 1, up: .8 } : null); } return Pack[what] >= n || (o.or && o.or()); };
    Hud.mark(null); this.hint = null; Sound.good();
  },
  /* Go through these places, nearest first, until nothing is left in them. */
  *search(text, small, ids, or = () => false) {
    const L = Scav.spots.filter(s => ids.includes(s.id)), next = () => L.filter(s => s.back <= Spots.day).sort((a, b) => far(a.x, a.z, Man.x, Man.z) - far(b.x, b.z, Man.x, Man.z))[0]; let t = 0; this.hint = { to: next, press: 'use', hold: true };
    yield dt => { t -= dt; if (t <= 0) { t = .3; const s = next(), n = L.filter(q => q.back > Spots.day).length; if (s) { Hud.goal(text, `${n} of ${L.length}. ${small}`); Hud.mark({ x: s.x, z: s.z, r: 1.2, up: 1.5 }); } } return !next() || or(); }; Hud.mark(null); this.hint = null;
  },
  /* Wait until the player picks something on the camp page. name: one button, or a list where any will do. */
  *camp(name, text, small = '', o = {}) {
    const L = [].concat(name), sum = () => L.reduce((a, k) => a + (Camp.count[k] || 0), 0), was = sum(), f = o.fire && Wild.fires[0], ask = () => { this.goal(text, f ? { x: f.x, z: f.z, r: 1.5, up: .9 } : o.spot || null, small); Hud.want = 'pack'; this.hint = { camp: L, to: f || o.at || null }; }; Camp.want = L[0]; Camp.wants = L; ask();
    // a fire with no wood for it: get some first
    let short = false, t = 0; const need = () => (!f || f.free ? 0 : f.on ? (L.includes('Put wood on the fire') && L.length < 3 ? 1 : 0) : L.includes('Light the fire') ? 2 : 0);
    yield dt => {
      const n = need(), now = n > 0 && Pack.wood < n; if (now !== short) { short = now; t = 0; if (!now) ask(); else { Hud.want = ''; this.hint = { to: () => this.nearest(['stick', 'log']), press: 'use', hold: true }; } }
      if (short && (t -= dt) <= 0) { t = .4; const s = this.nearest(['stick', 'log']); Hud.goal('Get wood for the fire', `${Pack.wood} of ${n}`); Hud.mark(s ? { x: s.x, z: s.z, r: 1, up: .8 } : null); } return sum() > was || (o.or && o.or());
    }; Camp.want = ''; Camp.wants = []; Hud.want = ''; this.hint = null; Hud.mark(null);
  },
  /* Wait until he has been held or petted for a while. */
  *hold(secs, text, small = 'Hold G next to {him}', o = {}) { let t = 0; this.goal(text, null, small); Hud.want = 'pet'; this.hint = { to: () => Dog.b, press: 'pet', hold: true }; yield dt => { if (G.time - Dog.heldAt < .2) t += dt; if (o.each) o.each(dt, t); return t >= secs || (o.or && o.or()); }; Hud.want = ''; this.hint = null; },
  /* Wait for the dog the player is playing to bark a number of times. */
  *barks(n, text, small = 'Press F') { let k = 0; const f = () => { k++; }; Dog.ears.push(f); if (text) this.goal(text, null, small); Hud.want = 'mouse1'; this.hint = { press: 'call' }; yield () => k >= n; Dog.ears = Dog.ears.filter(q => q !== f); Hud.want = ''; this.hint = null; },
  *ask(title, options) { const was = Man.frozen; Man.frozen = Dog.frozen = true; const q = Hud.ask(title, options); this.hint = { choose: q }; yield () => q.picked !== null; this.hint = null; Man.frozen = was; Dog.frozen = false; return q.picked; },

  /* ---- scenes ---- */
  fadeTo(v, secs = 1) { this.fadeGoal = v; this.fadeSecs = secs; },
  *out(secs = 1) { this.fadeTo(1, secs); yield secs + .08; }, *in(secs = 1) { this.fadeTo(0, secs); yield secs * .6; },
  *cut(fn, secs = .8) { yield* this.out(secs); fn(); yield .1; this.fadeTo(0, secs); yield secs * .5; },
  /* Set the scene. o: season, hour, sky, man [x,z,turn], outfit, dog [x,z,turn], stage, as, yaw, storm */
  scene(o) {
    Sky.look(o.season, o.hour, 0, o.sky || {}); windowMat.emissiveIntensity = Sky.now.stars > .15 ? 1.5 : .06; if (Man.outfit !== (o.outfit || 'man')) Man.dress(o.outfit || 'man'); Man.setHat(o.hat !== false); Man.wear(o.gear !== false);
    if (!Dog.b || Dog.stage !== (o.stage || 'grown') || Dog.madeFor !== JSON.stringify(Game.dogInfo)) { Dog.make(o.stage || 'grown'); Dog.madeFor = JSON.stringify(Game.dogInfo); } Dog.set('follow'); Dog.paw = o.paw === undefined ? 1 : o.paw; Dog.scared = Dog.tired = 0; Dog.b.tie(!!o.bandana); Dog.b.bandage(!!o.wrapped); if (Dog.b.wrap) Dog.b.wrap.visible = false; Build.burn(!!o.burnt);
    if (o.man) { Man.put(o.man[0], o.man[1], o.man[2]); Man.b.root.visible = true; } else Man.b.root.visible = false; if (o.dog) { Dog.put(o.dog[0], o.dog[1], o.dog[2]); Dog.b.root.visible = true; } else Dog.b.root.visible = false;
    this.be(o.as || 'man', true); Cam.behind(this.who, 0); if (o.yaw !== undefined) Cam.yaw = o.yaw; if (o.pitch !== undefined) Cam.pitch = o.pitch; Sky.storm = this.stormGoal = o.storm || 0; Build.span.set(!!o.broken); this.allow(...(o.cmds || [])); Man.b.snap(); G.fresh = true;
  },
  /* Switch who the player is. */
  be(as, now) { Game.as = as; Input.hits.clear(); this.eyesGoal = as === 'dog' ? 1 : 0; if (now) U.uDogEyes.value = this.eyesGoal; Cam.fresh = !!now; if (as === 'dog') { Man.stop(); Dog.b.strike(''); Dog.set('mine'); Dog.low = false; Man.low = false; } else if (Dog.mode === 'mine') { Dog.set('follow'); } },
  swap(as) { const b = as === 'dog' ? Dog.b : Man.b; Cam.was.pos.copy(G.camera.position); Cam.was.q.copy(G.camera.quaternion); Cam.wasFov = G.camera.fov; Cam.back = 1; this.be(as); Cam.yaw = b.yaw; Cam.pitch = .16; Cam.fresh = true; Sound.swish(b.x, b.z); },
  allow(...c) { this.cmds = new Set(c); }, more(...c) { for (const x of c) this.cmds.add(x); }, less(...c) { for (const x of c) this.cmds.delete(x); },
  prop(mesh, x, z, turn = 0, y) { mesh.position.set(x, (y === undefined ? groundY(x, z) : y), z); mesh.rotation.set(0, turn, 0); G.scene.add(mesh); this.props.push(mesh); return mesh; },
  unprop(mesh) { mesh.removeFromParent(); const i = this.props.indexOf(mesh); if (i >= 0) this.props.splice(i, 1); },
  fire(x, z, o = {}) { const f = FX.fire(x, o.y === undefined ? groundY(x, z) : o.y, z, o); f.free = o.fuel === undefined; f.fuel = o.fuel === undefined ? 9 : o.fuel; this.fires.push(f); if (o.camp !== false) Wild.fires.push(f); return f; },
  /* A faint light that only this scene has, so faces can be seen in the dark. */
  lamp(x, y, z, power = 5, color = 0xa9c2f0, reach = 9) { const s = FX.light({ x, y, z, power, reach, color, halo: 0, flicker: 0 }); this.props.push({ removeFromParent() { FX.drop(s); } }); return s; },
  shot(o) { Cam.shot(o); }, freeze(on = true) { Man.frozen = Dog.frozen = on; if (on) { Man.vx = Man.vz = 0; } },
  /* A point next to something, in the direction it faces: forward and to the left. */
  by(b, ahead, left = 0) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw); return { x: b.x + s * ahead + c * left, z: b.z + c * ahead - s * left }; },
  /* Kneel down and pet him for a bit. */
  *pet(secs = 1.6, arms = 'pet') {
    const m = Man.b, d = Dog.b; this.freeze(); const mode = Dog.mode; Dog.set('task', { pose: Dog.old ? '' : 'sit', look: () => Dog.headOf(m), face: m }); Dog.frozenWiggle = true; let t = 0;
    yield dt => { Man.face(d.x, d.z, dt, 9); if (gap(m, d) < (arms === 'hug' ? .5 : .66)) { m.x += (m.x - d.x) * dt; m.z += (m.z - d.z) * dt; } if (gap(m, d) > (arms === 'hug' ? .64 : .84)) { const a = headingTo(m.x, m.z, d.x, d.z); m.x += Math.sin(a) * dt * 1.6; m.z += Math.cos(a) * dt * 1.6; } Man.pose('kneel', arms); m.touch = handsOn(d, arms); Needs.holding = G.time; m.lookAt = Dog.headOf(d); Dog.petted(dt); t += dt; return t > secs; };
    Dog.trust = Math.min(100, Dog.trust + 2); Dog.frozenWiggle = false; Man.pose(); m.lookAt = null; Dog.set(mode === 'stay' ? 'stay' : 'follow', mode === 'stay' ? { x: d.x, z: d.z } : null); if (mode === 'stay') Dog.patience = 1e9; this.freeze(false);
  },
};

/* A second, smaller dog who only shows up at the very end. */
const Little = {
  b: null, t: 0, goal: null,
  make(look, x, z) { this.clear(); const b = this.b = new DogBody('pup', look); G.scene.add(b.root); b.put(x, z, 0); this.goal = { x, z }; this.t = 1; return b; },
  clear() { if (this.b) { this.b.drop(); this.b = null; } this.held = false; },
  /* Carried by the man, inside his coat. */
  hold(o = {}) { if (this.b) Emote.end(this.b); this.held = { ahead: .27, up: 1.0, left: 0, turn: Math.PI / 2, pose: '', dangle: 1, ...o }; },
  /* Go somewhere and stay with it for a while. */
  send(x, z, secs = 9) { this.goal = { x, z }; this.t = secs; Emote.stop(this.b); this.b.strike(''); },
  update(dt) {
    const b = this.b; if (!b) return; this.t -= dt; const D = Dog.b, o = this.held;
    if (o && o.up !== undefined) { const m = Man.b, q = Story.by(m, o.ahead, o.left); b.x = q.x; b.z = q.z; b.y = m.y + o.up; b.yaw = m.yaw + o.turn; b.speed = b.turning = 0; b.dangle = o.dangle; if (b.posed !== o.pose) b.strike(o.pose); b.update(dt); if (['carry', 'hug', 'pet'].includes(m.handsPose)) m.touch = handsOn(b, m.handsPose); return; } b.dangle = 0;
    if (!this.held) { if (this.t < 0 && b.speed < .2 && !b.doing && Math.random() < .4) { const n = pick(['tilt', 'tilt', 'tumble', 'bow', 'spin', 'sneeze', 'yawn', 'scratch']); Emote.play(b, n); this.t = ACTS[n].secs + .3; this.goal = { x: b.x, z: b.z }; }
      if (this.t < 0) { this.t = rand(.8, 2.6); const r = Math.random(), who = r < .55 ? D : Man.b, a = rand(TAU), q = r < .3 ? .55 : rand(1, 4.5); this.goal = { x: who.x + Math.sin(a) * q, z: who.z + Math.cos(a) * q }; if (r > .9) { b.barkKick = 1; Sound.bark(b.x, b.z, .42, .55); } b.strike(r < .12 ? 'bow' : ''); }
      const d = far(b.x, b.z, this.goal.x, this.goal.z), v = d < .3 || (b.doing && !b.doing.d.free) ? 0 : Math.min(4.6, .8 + d * 1.6), tn = clamp(turnGap(b.yaw, headingTo(b.x, b.z, this.goal.x, this.goal.z)) * 8, -7, 7); if (v) b.yaw += tn * dt; if (!b.doing) b.turning = v ? tn * .4 : 0; b.mood.joy = .7; b.lookAt = v || (b.doing && b.doing.d.low) ? null : Dog.headOf(Man.b); b.speed += (v * clamp(Math.cos(tn / 8) * 1.1, .1, 1) - b.speed) * ease(7, dt); if (b.speed < .05) b.speed = 0; if (b.speed) walkTo(b, b.x + Math.sin(b.yaw) * b.speed * dt, b.z + Math.cos(b.yaw) * b.speed * dt, .12, { climb: .5, small: true }); }
    const g = groundY(b.x, b.z); b.y += (g - b.y) * ease(16, dt); b.update(dt);
  },
};
