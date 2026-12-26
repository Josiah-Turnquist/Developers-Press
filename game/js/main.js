'use strict';
/* Starts everything and runs the game, one picture at a time. */

const Game = {
  state: 'load', as: 'man', saved: null, steps: 0,
  dogInfo: { name: 'Scout', sex: 'boy', coat: 'blackTri', eyes: 'brown', spot: [0, 0, 0] },
  run: null, best: 0, held: false,
  options: { sound: .8, song: .7, look: 1, flip: false, detail: '', wolves: true, hints: '', learned: {} },

  /* ---- saving. Some places do not allow it, and then the game just forgets. ---- */
  when: 0,      // when this save was last played
  load() { try { this.adopt(JSON.parse(localStorage.getItem('hard-winter') || 'null')); } catch (_) {} },
  store() { try { localStorage.setItem('hard-winter', JSON.stringify(this.all())); } catch (_) {} },
  all() { return { when: this.when, saved: this.saved, options: this.options, best: this.best, run: this.run, dog: this.dogInfo, papers: this.papers }; },
  papers: [],      // what he has read so far, by name
  adopt(s, options = true) {
    if (!s) return; if (options && s.options) Object.assign(this.options, s.options); this.when = s.when || 0; this.best = Math.max(this.best, s.best || 0); this.run = s.run && s.run.cars ? s.run : null; for (const k of s.papers || []) if (!this.papers.includes(k)) this.papers.push(k); this.saved = null; if (s.dog) Object.assign(this.dogInfo, s.dog);
    if (s.saved && CHAPTERS[s.saved.ch] && CHAPTERS[s.saved.ch].scenes[s.saved.at]) { this.saved = s.saved; Object.assign(this.dogInfo, s.saved.dog); }
  },
  /* played: false when only a setting changed. */
  keep(played = true) { if (played) this.when = Date.now(); this.store(); Account.save(); },

  *boot(view) {
    this.view = view; const forced = this.options.detail; G.detail = DETAIL[forced] || DETAIL[matchMedia('(pointer: coarse)').matches ? 'low' : 'medium']; this.auto = !forced;
    const r = G.renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    G.scene = new THREE.Scene(); G.camera = new THREE.PerspectiveCamera(56, 1, .1, 2600); this.size(); addEventListener('resize', () => this.size()); yield .1;
    Lens.build(); Sky.build(G.scene); Sky.look('winter', 'storm'); FX.build(G.scene); yield .2; buildLand(G.scene); Lens.warm(); yield .35; buildPlants(G.scene); Lens.warm(); yield .5; buildGrass(G.scene, G.detail.grass); Build.make(G.scene); Spots.build(G.scene); this.ways(); Lens.warm(); yield .7; Man.dress('man'); yield .8; Dog.make('pup'); yield .84; Dog.make('grown'); Lens.warm(); yield .88; Hud.build(); Dog.b.tie(true); Booth.dog(Dog.b, 'grown', 'happy'); yield .92; dressSheep('dark'); dressSheep('pale'); yield .97;
    Input.init(view); Input.pause = () => Menu.pause(); Cam.look = this.options.look; Cam.flip = this.options.flip; Sound.level = this.options.sound; Sound.song = this.options.song;
    addEventListener('pointerdown', () => Sound.start(), true); addEventListener('keydown', () => Sound.start(), true); yield 1;
  },
  /* The bigger shapes that turn up later (the men, the wolves, a rabbit, a fire) are built once, while the screen is still black,
     so nothing stands still when they first show up. */
  *ready() {
    if (this.isReady) return; const all = [], x = G.camera.position.x, z = G.camera.position.z;
    for (const n of ['thief1', 'thief2', 'thief3']) { all.push(new Person(n)); yield; }
    for (const n of [0, 1, 2]) { all.push(new DogBody('grown', Wolf.look(n))); yield; }
    const hare = hareBody(), fire = FX.fire(x, groundY(x, z) - 30, z, { ring: true, logs: true }), r = G.renderer; G.scene.add(hare); for (const b of all) G.scene.add(b.root);
    r.setRenderTarget(Lens.main); r.compile(G.scene, G.camera); r.setRenderTarget(null); hare.removeFromParent(); for (const b of all) b.root.removeFromParent(); fire.remove(true); this.spare = [hare, fire, ...all]; this.isReady = true;   // kept, so what was made for them is kept too
  },
  /* The narrow places a path can go through: the bridge and the fallen log. */
  ways() { const b = Build.span; Paths.link(b.x, b.zS + 2.5, b.x, b.zN - 2.5, () => !b.broken); Paths.link(-205, -22.5, -205, -50.5, () => Build.logWay.on, true); const s = Road.span; Paths.link(s.x, s.z + s.L + 2.2, s.x, s.z - s.L - 2.2); },
  size() { const w = innerWidth, h = innerHeight; G.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, G.detail.pixels)); G.renderer.setSize(w, h, false); G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); Lens.size(); Hud.talkBox = null; },
  /* Draw more or less, depending on how fast this machine is. */
  setDetail(name) { if (G.detail.name === name) return; G.detail = DETAIL[name]; this.size(); buildGrass(G.scene, G.detail.grass); const s = Sky.sun.shadow; s.mapSize.set(G.detail.shadow, G.detail.shadow); if (s.map) { s.map.dispose(); s.map = null; } s.camera.left = s.camera.bottom = -G.detail.shadowSpan; s.camera.right = s.camera.top = G.detail.shadowSpan; s.camera.updateProjectionMatrix(); Sky.closeUp(); for (const b of [Dog.b, Little.b]) if (b) b.furry(b.share); },
  pace: 0, slowFor: 0, fastFor: 0,
  watchSpeed(raw) {
    if (!this.auto || this.state !== 'play' || document.hidden) return; this.pace += (raw - this.pace) * .05; const n = G.detail.name;
    if (this.pace > 1 / 34) this.slowFor += raw; else this.slowFor = Math.max(0, this.slowFor - raw * .5); if (this.pace < 1 / 56) this.fastFor += raw; else this.fastFor = 0;
    if (this.slowFor > 3 && n !== 'low') { this.setDetail(n === 'high' ? 'medium' : 'low'); this.slowFor = this.fastFor = 0; this.capped = true; } else if (this.fastFor > 9 && n !== 'high' && !this.capped) { this.setDetail(n === 'low' ? 'medium' : 'high'); this.fastFor = 0; }
  },

  /* ---- menus take the mouse away, playing gives it back ---- */
  enter() { Input.clear(); Input.on = true; Input.lock(); $('pause').hidden = false; Menu.hide(); document.body.classList.add('playing'); },
  free(on) { Input.clear(); Input.on = !on; if (on) Input.unlock(); else if (this.state === 'play') Input.lock(); },
  finish() { Story.gen = null; this.saved = { ...this.saved, ch: 0, at: 0, best: CHAPTERS.length, done: true }; this.keep(); Menu.credits(); },
  title() { Story.clear(); this.held = false; document.body.classList.remove('playing'); this.state = 'title'; Input.on = false; Input.unlock(); $('pause').hidden = true; Hud.show(false); Hud.fade(0); Story.fadeNow = Story.fadeGoal = 0; Music.play('winter'); this.setTitle(); Menu.title(); },
  /* The picture behind the title: the two of them walking up the dead highway, with a low sun behind them and everything
     nobody came back for along the road. At the top of the hill the picture goes dark for a moment and they start over. */
  WALK: { from: -112, to: -262, pace: 1.28 },
  /* Which part of the road he walks on: he goes around the dead cars. */
  lane(z) { const by = (at, w) => smooth(0, 1, 1 - Math.abs(z - at) / w); return -.62 + 1.5 * by(-181, 13) - .55 * by(-222, 12); },
  LOW_SUN: { sun: [0, 12], sunColor: 0xffbd78, sunPower: 6.6, top: 0x5f7f98, mid: 0xb3ab98, low: 0xe8c58c, glow: 0x5a3512, fog: .0052, hemiSky: 0xa9b8d0, hemiGround: 0x8f7650, hemi: 1.75, cloud: .62, cloudLit: 0xffe3b4, cloudDark: 0xa89a90, mist: 0, bright: 1.04, falling: 0, punch: 1.10, depthy: .24, litTint: [.016, .006, -.012], rayTint: [1, .80, .52], glowPower: .5, glowFrom: .84, rays: .7 },
  setTitle() {
    Sky.look('fall', 'golden', 0, this.LOW_SUN); Sky.storm = 0; if (Man.outfit !== 'man') Man.dress('man'); Man.setHat(true); Man.wear(true); if (!Dog.b || Dog.stage !== 'grown' || Dog.madeFor !== JSON.stringify(this.dogInfo)) Dog.make('grown'); Dog.madeFor = JSON.stringify(this.dogInfo); Dog.b.tie(true); Booth.dog(Dog.b, 'grown', 'happy'); Dog.paw = 1; Dog.set('task', {}); Man.b.root.visible = Dog.b.root.visible = true; Man.frozen = false; Man.b.cold = 0; this.titleT = 0; this.startWalk(); Hud.fade(0);
  },
  startWalk() { const W = this.WALK, q = this.lane(W.from), a = Road.at(W.from, q), b = Road.at(W.from - .5, q + this.apart()); Man.put(a.x, a.z, Math.PI + a.turn); Dog.put(b.x, b.z, Math.PI + b.turn); Man.pose(); Man.b.snap(); Man.b.tone_ = 1; this.walkT = 0; this.glance = 5; G.fresh = true; },
  titleStep(dt) {
    this.titleT += dt; this.walkT += dt; const W = this.WALK, m = Man.b, d = Dog.b, wide = clamp(G.camera.aspect / 1.5), left = (m.z - W.to) / W.pace, first = this.walkT <= dt * 1.5; if (left < 1.4) { Hud.fade(clamp(1 - left / 1.2)); if (left <= 0) { this.startWalk(); return; } } else if (this.titleT > this.walkT) Hud.fade(clamp(1 - this.walkT / 1.4));
    const go = (b, off, ahead) => { const p = Road.at(b.z - ahead, this.lane(b.z - ahead) + off); return [p.x, p.z]; }, [mx, mz] = go(m, 0, 2.4); Man.walkTo(dt, mx, mz, W.pace, 0); const [dx, dz] = go(d, this.apart(), 1.8), lead = (d.x - m.x) * Math.sin(m.yaw) + (d.z - m.z) * Math.cos(m.yaw); Dog.go(dt, dx, dz, clamp(W.pace + .06 - (lead - .7) * .7, .5, 2.6), 0);
    // every so often one of them looks at the other
    this.glance -= dt; if (this.glance < -3.4) this.glance = rand(6, 11); const look = this.glance < 0; Dog.happy = .5; if (look && !this.wasLook && Math.random() < .7) Emote.play(d, pick(['hm', 'lick', 'licks'])); this.wasLook = look; m.lookAt = look ? Dog.headOf(d) : null; d.lookAt = look && this.glance < -.7 ? Dog.headOf(m) : null; d.earsGoal = look ? .7 : -.2;
    const s = Math.sin(m.yaw), c = Math.cos(m.yaw), upright = G.camera.aspect < 1, f = upright ? 6.3 : lerp(4.6, 4.3, wide), o = lerp(.2, 1.7, wide), x = upright ? (m.x + d.x) / 2 + s * f : m.x + s * f - c * o, z = upright ? (m.z + d.z) / 2 + c * f : m.z + c * f + s * o, y = Math.max(groundY(x, z) + .5, m.y + .98 + .05 * Math.sin(this.titleT * .7)), C = G.camera; if (first) C.position.set(x, y, z); else { C.position.x += (x - C.position.x) * ease(5, dt); C.position.z += (z - C.position.z) * ease(5, dt); C.position.y += (y - C.position.y) * ease(3, dt); }
    const w = lerp(0, 1.75, wide) + (1.15 - this.apart()) * .5; if (upright) C.lookAt((m.x + d.x) / 2 - c * .50, m.y + .12, (m.z + d.z) / 2 + s * .50); else C.lookAt(m.x - c * w - s * .3, m.y + lerp(1.75, .98, wide), m.z + s * w - c * .3); Cam.setFov(upright ? 50 : lerp(50, 40, wide)); C.updateMatrixWorld(); Cam.yaw = Math.atan2(m.x - x, m.z - z); Sky.now.sun = [Booth.sunFor(Cam.yaw, lerp(-.10, -.34, wide)), this.LOW_SUN.sun[1]]; Sky.apply(Sky.now);
  },

  /* How far apart the two of them walk on the title. In a window that is almost square there is less room beside the menu. */
  apart() { const a = innerWidth / innerHeight; return a < 1 ? .92 : lerp(.82, 1.15, part(1.12, 1.5, a)); },

  /* What the player can do right now, for the list at the bottom right. */
  commands() {
    const c = Story.cmds, L = [], dog = this.as === 'dog'; if (this.state !== 'play' || Man.frozen && !dog || Dog.frozen && dog || Cam.shotNow) return L;
    if (dog) { L.push(['mouse1', 'F', 'Bark']); if (!Story.noSmell) L.push(['smell', 'R', 'Smell']); if (c.has('low')) L.push(['low', 'C', Dog.low ? 'Stand up' : 'Get low']); if (!Dog.pup) L.push(['jump', 'Space', 'Jump']); if (c.has('swap')) L.push(['swap', 'Q', 'Be the man']); return L; }
    if (Man.carrying === 'dog') return L; if (c.has('go')) L.push(['one', '1', this.prey ? 'Get the rabbit' : 'Go there']); if (c.has('bring')) L.push(['two', '2', 'Bring them']); if (c.has('stay')) L.push(['three', '3', 'Stay']); if (c.has('call')) L.push(['call', 'F', 'Whistle']); if (c.has('home') && this.wayHome()) L.push(['home', 'H', 'Take me home']);
    if (Dog.canHug()) L.push(['pet', 'G', Needs.on && Needs.chill(Man.x, Man.z) > .25 ? 'Hold {him} close' : 'Pet {him}']); if (Needs.on && !Story.noPack) L.push(['pack', 'B', 'Pack']); if (c.has('low')) L.push(['low', 'C', Man.low ? 'Stand up' : 'Get low']); if (c.has('swap')) L.push(['swap', 'Q', 'Be {n}']); return L;
  },
  wayHome() { const h = Wild.home; return h && Dog.b.root.visible && far(h.x, h.z, Man.x, Man.z) > 28 && ['follow', 'stay', 'home'].includes(Dog.mode) ? h : null; },
  /* A rabbit close to where the player is looking. */
  findPrey() { const c = G.camera.position; let best = null, near = .2; if (Dog.b.root.visible && !Dog.prize && Dog.mode !== 'hunt') for (const r of Wild.rabbits) { const d = gap(r, Man.b); if (d > 48) continue; const a = Math.abs(turnGap(Cam.yaw, headingTo(c.x, c.z, r.x, r.z))) - (Dog.sees_ === r ? .22 : 0); if (a < near) { near = a; best = r; } } return this.prey = best; },
  /* Orders the man gives. */
  orders(dt) {
    const c = Story.cmds, did = a => { Hud.flash(a); if (Story.onOrder) Story.onOrder(a); };
    if (Man.frozen) return; if (c.has('call') && Input.hit('call') && Man.whistle()) { if (Dog.b.root.visible) Dog.order('follow'); did('call'); if (Story.onCall) Story.onCall(); }
    if (Man.carrying === 'dog') return; if (c.has('go')) { this.findPrey(); if (Input.hit('one') || Input.hit('mouse1')) { if (this.prey) Dog.order('hunt', this.prey); else Dog.order('go', Cam.aim()); Man.b.hands('point'); Man.busy = Math.max(Man.busy, .01); this.pointing = .5; did('one'); Sound.swish(Man.x, Man.z); } } else this.prey = null;
    if (c.has('bring') && Input.hit('two')) { Dog.order('bring'); did('two'); Sound.whistle(Man.x, Man.z, .7, [[0, 1319, .12], [.15, 1760, .2]]); }
    if (c.has('stay') && (Input.hit('three') || Input.hit('mouse2'))) { Dog.order('stay'); did('three'); Sound.whistle(Man.x, Man.z, .6, [[0, 1319, .3]]); }
    if (c.has('home') && Input.hit('home') && this.wayHome()) { Dog.order('home', Wild.home); did('home'); }
    if (Input.is('pet') && Dog.canHug()) { Dog.hug(dt); did('pet'); } else Dog.hugT = 0;
    if (Input.hit('pack') && Needs.on && !Story.noPack) { did('pack'); Camp.open(); }
  },

  step(dt) {
    G.time += dt; U.uTime.value += dt; this.steps++;
    if (this.state === 'play') {
      Story.tick(dt); if (this.state !== 'play') return;
      if (Story.cmds.has('swap') && Input.hit('swap') && !Man.frozen && !Dog.frozen && Man.busy < 1.5) Story.swap(this.as === 'man' ? 'dog' : 'man');
      if (this.pointing > 0) { this.pointing -= dt; if (this.pointing <= 0 && Man.b.handsPose === 'point') Man.b.hands('easy'); }
      if (this.as === 'man') { if (Man.b.root.visible) { Man.control(dt); this.orders(dt); } if (Dog.mode !== 'carried' && Dog.b.root.visible) Dog.think(dt); } else { Dog.control(dt); if (Man.auto) Man.auto(dt); else Man.steer(dt, 0, 0); }
      Acts.update(dt, Story.who, this.as, Man.busy > 0 || Man.frozen && this.as === 'man' || Dog.frozen && this.as === 'dog');
    } else if (this.state === 'title') this.titleStep(dt);
    if (Dog.mode === 'lap') { const m = Man.b, d = Dog.b, o = Dog.spot || {}, q = Story.by(m, o.ahead === undefined ? .3 : o.ahead, o.left || 0); d.x = q.x; d.z = q.z; d.y = m.y + (o.up === undefined ? .3 : o.up); d.yaw = m.yaw + (o.turn === undefined ? 1.4 : o.turn); d.speed = 0; if (d.posed !== (o.pose || 'sleep')) d.strike(o.pose || 'sleep'); if (['carry', 'hug', 'pet'].includes(m.handsPose)) { m.touch = handsOn(d, m.handsPose); m.lookAt = Dog.headOf(d); } }
    if (Dog.mode === 'carried') { const m = Man.b, d = Dog.b, s = Math.sin(m.yaw), c = Math.cos(m.yaw), pup = Dog.pup; d.x = m.x + s * (pup ? .27 : .37); d.z = m.z + c * (pup ? .27 : .37); d.y = m.y + (pup ? 1.02 : .62); m.touch = handsOn(d, 'carry'); d.yaw = m.yaw + Math.PI / 2; d.dangle = 1; d.speed = 0; d.strike(''); d.lookAt = pup ? null : Dog.headOf(m); }
    Man.update(dt); Dog.update(dt); Little.update(dt); Flock.update(dt); Thieves.update(dt); Build.update(dt); Road.update(dt); if (this.state === 'play') { Clock.update(dt); Needs.update(dt); Others.update(dt); } Wild.update(dt);
    if (this.state === 'play') { Build.peekInside(this.as === 'dog' ? Dog.b : Man.b, G.camera.position); Cam.update(dt, Story.who, this.as === 'dog' ? (Dog.pup ? 'pup' : 'dog') : Man.low ? 'low' : 'man'); } else Build.peekInside({ x: 0, z: 0 }, G.camera.position);
  },
  /* Everything that only matters for the picture and the sound. */
  paint(dt, always) {
    const covered = !always && !$('over').hidden, c = G.camera, w = Cam.shotNow || this.state === 'title' ? c.position : Story.who; tmpV.set(w.x, groundY(w.x, w.z), w.z); if (Cam.shotNow || this.state === 'title') { const d = new V3(); c.getWorldDirection(d); tmpV.x += d.x * 9; tmpV.z += d.z * 9; }
    const f = tmpV.clone(); G.grassAt.value.set(f.x + Math.sin(Cam.yaw) * 5, f.z + Math.cos(Cam.yaw) * 5); if (Cam.shotNow || this.state === 'title') G.grassAt.value.set(f.x, f.z);
    const p = U.uPush.value; p[0].set(Man.b.x, Man.b.root.visible ? Man.b.y : -99, Man.b.z); p[1].set(Dog.b.x, Dog.b.root.visible ? Dog.b.y : -99, Dog.b.z); p[2].set(Little.b ? Little.b.x : 0, Little.b ? Little.b.y : -99, Little.b ? Little.b.z : 0);
    // what the sharp shadows and the focus follow: the face in a story shot, otherwise whoever you are playing
    const at = Cam.shotNow ? Cam.seenAt : null, near = at ? new V3(at[0], groundY(at[0], at[2]), at[2]) : new V3(w.x + Math.sin(Cam.yaw) * 1.6, w.y || f.y, w.z + Math.cos(Cam.yaw) * 1.6); if (this.state === 'title') near.set(Man.b.x, Man.b.y, Man.b.z);
    if (at) { const d = Math.hypot(at[0] - c.position.x, at[1] - c.position.y, at[2] - c.position.z); Lens.look(d, clamp(3.4 / (d + 1.2) + .12, .25, 1) * (Cam.shotNow.sharp ? 0 : 1), Cam.shotNow.t < .1); } else if (this.state === 'title') Lens.look(gap(c.position, Man.b), .55); else Lens.look(Cam.dist, 0, Cam.fresh);
    Sky.update(dt, c, f, near); showPlants(c); FX.update(dt, c); Scent.pix = G.renderer.domElement.height / (2 * Math.tan(c.fov * Math.PI / 360)); Scent.update(dt, this.as === 'dog' && this.state === 'play', Dog.sniffing, Dog.b);
    const dir = tmpV; c.getWorldDirection(dir); Sound.update(dt, c.position, Math.atan2(dir.x, dir.z), Build.room);
    if (this.state === 'play') { Hud.commands(this.commands()); Hud.update(dt, c, Story.who); Hud.touchUse(); $('dot').hidden = !(this.as === 'man' && Story.cmds.has('go') && !Cam.shotNow); $('dot').className = this.prey ? 'on' : ''; Hud.clock(Clock.on ? Clock.day : 0, Clock.on ? Clock.words() : '', Needs.on && !Cam.shotNow ? Needs.word() : ''); $('hurt').style.opacity = clamp(Man.hurt * .8 + (Man.hits >= 2 ? .16 : 0)).toFixed(2); }
    if (!this.dark && !covered) Lens.draw(dt);
  },
  dark: false,      // the screen is black for a while: no need to draw what is behind it. The same goes for a page that covers everything
  last: 0,
  frame(now) {
    const raw = Math.min(.25, (now - this.last) / 1000 || .016); this.last = now; Input.poll(raw);
    if (this.state === 'play' || this.state === 'title') { let left = this.held ? 0 : Math.min(raw, .1); while (left > 1e-4) { const dt = Math.min(left, .034); this.step(dt); left -= dt; Input.hits.clear(); Input.lookX = Input.lookY = 0; if (this.held) break; } this.paint(this.held ? 0 : raw); this.watchSpeed(raw); }
    Input.done();
  },
};

(function start() {
  Game.load(); Account.start(); const box = $('load'), [one, two] = box.firstElementChild.nextElementSibling.children, boot = Game.boot($('view'));
  // it is a cassette being wound back: the tape moves from the right reel to the left one while the valley is being built
  const wound = v => { one.style.setProperty('--r', lerp(27, 45, v).toFixed(1) + '%'); two.style.setProperty('--r', lerp(45, 27, v).toFixed(1) + '%'); }; wound(0);
  const next = () => {
    let r; try { r = boot.next(); } catch (e) { console.error(e); box.querySelector('.rib').replaceWith(...['This browser cannot draw in 3D,', 'so the game cannot start here.', 'Try another one, or a computer.'].map(ribbon)); box.querySelector('.pencil').hidden = true; box.querySelector('.cass').classList.remove('wind'); return; }
    if (!r.done) { wound(r.value); setTimeout(next, 0); return; }
    Game.title(); Game.step(.016); Game.paint(.016); box.style.opacity = 0; setTimeout(() => { box.hidden = true; }, 1000);
    if (!window.__still) { const loop = t => { Game.frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); } window.__ready = true;
  };
  // his handwriting has to be here before the first word is written
  let gone = false; const once = () => { if (!gone) { gone = true; setTimeout(next, 30); } }; try { Promise.all(['Marker', 'Pen', 'Road'].map(f => document.fonts.load(`800 40px ${f}`))).then(once, once); } catch (_) { once(); } setTimeout(once, 2500);
})();
