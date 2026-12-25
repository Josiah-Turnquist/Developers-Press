'use strict';
/* The printed things along the highway: road signs, a billboard, the gas station. All of them are drawn on one big sheet,
   aged (scratches, rust, bullet holes), and then painted over by whoever came through later. */

const Signs = {
  W: 2048, H: 1536, sheet: null, spots: {}, at: [0, 0, 0],

  /* What stands on each sign. w and h: meters. Later paint: [words, x, y, size, color, tilt], with x and y from 0 to 1. */
  ALL: {
    gone: { w: 3.7, h: 2.5, px: 150, draw: 'towns', rows: [['Mercer', '14'], ['Dunmore', '38'], ['Fort Hale', '61']], paint: [['X', .30, .23, 1.35, 'red', -.1], ['X', .33, .52, 1.35, 'red', .12], ['NO ANSWER', .50, .84, .50, 'white', -.03]] },
    bridge: { w: 2.5, h: 1.25, px: 150, draw: 'yellow', rows: ['BRIDGE MAY', 'BE ICY'], paint: [] },
    limit: { w: 1.25, h: 1.6, px: 150, draw: 'white', rows: ['WEIGHT', 'LIMIT', '12 TONS'], paint: [['TOLL', .48, .84, .50, 'red', -.07]] },
    speed: { w: .95, h: 1.2, px: 170, draw: 'speed', rows: ['SPEED', 'LIMIT', '55'], paint: [], holes: 5 },
    rest: { w: 3.1, h: 1.35, px: 140, draw: 'blue', rows: ['REST AREA', '1 MILE'], paint: [['LOCKED', .60, .80, .46, 'white', .05]] },
    last: { w: 2.9, h: 1.3, px: 140, draw: 'blue', rows: ['LAST GAS', '40 MILES'], paint: [['NO', .15, .36, .80, 'red', -.12]] },
    view: { w: 2.5, h: 1.0, px: 150, draw: 'brown', rows: ['SCENIC VIEW'], paint: [['STILL TRUE', .56, .84, .30, 'white', -.03]] },
    rocks: { w: 1.2, h: 1.2, px: 170, draw: 'diamond', rows: ['ROCK', 'SLIDE'], paint: [], holes: 3 },
    curve: { w: 1.1, h: 1.1, px: 150, draw: 'diamond', rows: ['ICE'], paint: [] },
    stop: { w: 1.05, h: 1.05, px: 180, draw: 'stop', rows: ['STOP'], paint: [['PAY HERE', .5, .785, .165, 'white', -.05]] },
    backStop: { w: 1.05, h: 1.05, px: 90, draw: 'stop', rows: [], paint: [] },
    backDiamond: { w: 1.2, h: 1.2, px: 80, draw: 'diamond', rows: [], paint: [] },
    tunnel: { w: 6.4, h: .72, px: 100, draw: 'carved', rows: ['SUMMIT TUNNEL  1962'], paint: [] },
    board: { w: 9.6, h: 3.4, px: 104, draw: 'billboard', rows: [], paint: [['YOU ARE HERE', .63, .72, .72, 'white', -.04]] },
    gas: { w: 2.5, h: 1.15, px: 160, draw: 'gas', rows: ['SKYLINE'], paint: [] },
    price: { w: 2.0, h: 1.9, px: 130, draw: 'price', rows: [['Regular', ' .19'], ['Plus', '1. 9'], ['Diesel', '1.3 ']], paint: [] },
    store: { w: 6.2, h: .72, px: 100, draw: 'store', rows: ['FOOD   ICE   BAIT'], paint: [] },
    open: { w: .74, h: .42, px: 170, draw: 'card', rows: ['CLOSED'], paint: [] },
    note: { w: .62, h: .8, px: 210, draw: 'paper', rows: ['TAKE WHAT', 'YOU NEED.', 'LEAVE', 'SOMETHING.'], paint: [] },
    ice: { w: .98, h: .5, px: 150, draw: 'frozen', rows: ['ICE'], paint: [] },
    rules: { w: .36, h: .40, px: 300, draw: 'paper', rows: ['EVERYBODY', 'PAYS.', 'NO DOGS.', 'GARY!!!'], paint: [] },
    bus: { w: 2.3, h: .34, px: 170, draw: 'busname', rows: ['MERCER SCHOOLS'], paint: [] },
    pay: { w: 1.6, h: .86, px: 160, draw: 'plywood', rows: [], paint: [['PAY THE MAN', .5, .33, .31, 'black', -.02], ['IN THE CHAIR', .5, .72, .31, 'red', .02]] },
    toll: { w: 2.3, h: 1.25, px: 150, draw: 'plywood', rows: [], paint: [['TOLL ROAD', .5, .34, .42, 'black', -.02], ['FOOD OR FUEL', .5, .72, .34, 'red', .02]] },
    keep: { w: 1.15, h: .72, px: 160, draw: 'plywood', rows: [], paint: [['WRONG WAY', .5, .34, .27, 'black', -.02], ['TURN AROUND', .5, .72, .24, 'red', .02]] },
  },
  COLOR: { red: '#a8231a', white: '#e9e4d6', black: '#15130f' },

  /* Draw the whole sheet once the letters have arrived. */
  make() {
    const c = this.sheet = document.createElement('canvas'); c.width = this.W; c.height = this.H; const x = this.x = c.getContext('2d'); x.fillStyle = '#77736a'; x.fillRect(0, 0, this.W, this.H); this.r = makeRandom(515); this.at = [0, 0, 0];
    const order = Object.keys(this.ALL).sort((a, b) => this.ALL[b].h * this.ALL[b].px - this.ALL[a].h * this.ALL[a].px);
    for (const name of order) { const s = this.ALL[name], w = Math.round(s.w * s.px), h = Math.round(s.h * s.px); if (this.at[0] + w + 8 > this.W) this.at = [0, this.at[1] + this.at[2] + 8, 0]; const [X, Y] = this.at; this.at[0] += w + 8; this.at[2] = Math.max(this.at[2], h); this.spots[name] = [X, Y, w, h]; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); this[s.draw](x, w, h, s); if (s.draw !== 'paper' && s.draw !== 'plywood' && s.draw !== 'carved' && s.draw !== 'frozen') this.age(x, w, h, s); for (const p of s.paint) this.spray(x, w, h, p); x.restore(); }
    if (this.map) { this.map.image = c; this.map.needsUpdate = true; } return c;
  },
  material() {
    if (this.mat) return this.mat; if (!this.sheet) this.make(); const t = this.map = new THREE.CanvasTexture(this.sheet); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    return this.mat = paint(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: .5 }), { key: 'signs', snow: .75, uniforms: { uRustS: { value: TILES.rust() } }, vHead: 'attribute vec4 aEdge; varying vec4 vEdge;', vPlace: 'vEdge = aEdge;', fHead: `uniform sampler2D uRustS; varying vec4 vEdge;`, fNormal: `
      { vec3 q = vGround; vec2 g = vec2(dot(q.xz, vec2(.8,.6)), q.y); vec4 a = texture2D(uRustS, g*.7), b = texture2D(uRustS, g*2.9+.3); float chalk = softNoise(g*1.3)*.6 + a.a*.4; diffuseColor.rgb *= .70 + .42*chalk; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.35,.5,.15))), .16*chalk);
        float rim = min(min(vEdge.x, vEdge.y), min(vEdge.z, vEdge.w)); float eat = softNoise(g*2.1+7.)*.6 + a.b*.35 + b.b*.18 + .10*(1.-smoothstep(0.,.14,rim)) - .13*smoothstep(.04,.26,rim); float r = smoothstep(.72,.80,eat)*step(rim,5.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.085,.026)*(.4+1.1*b.a), r); }` });
  },
  /* A flat printed piece, w by h meters. Turned so that its face looks toward +z before it is placed. */
  board(name, scale = 1) {
    if (!this.sheet) this.make(); const s = this.ALL[name], [X, Y, W, H] = this.spots[name], g = new THREE.PlaneGeometry(s.w * scale, s.h * scale), uv = g.attributes.uv, u0 = (X + 1) / this.W, u1 = (X + W - 1) / this.W, v0 = 1 - (Y + H - 1) / this.H, v1 = 1 - (Y + 1) / this.H;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(u0, u1, uv.getX(i)), lerp(v0, v1, uv.getY(i)));
    // how far each corner is from the four edges: rust starts there and leaves the words alone. Paper and wood do not rust at all
    const e = [], q = s.draw === 'paper' || s.draw === 'plywood' ? 9 : 0, w = s.w * scale, h = s.h * scale, P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + w / 2, y = P.getY(i) + h / 2; e.push(x + q, w - x + q, y + q, h - y + q); } g.setAttribute('aEdge', new THREE.Float32BufferAttribute(e, 4)); const m = new THREE.Mesh(g, this.material()); m.castShadow = m.receiveShadow = true; return m;
  },

  /* ---- how each kind looks ---- */
  words(x, t, X, Y, size, color, o = {}) { x.font = `${o.weight || 800} ${size}px ${o.font || 'Road'}, "Arial Narrow", Arial, sans-serif`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.fillStyle = color; const w = x.measureText(t).width; if (o.max && w > o.max) { x.save(); x.translate(X, Y); x.scale(o.max / w, 1); x.fillText(t, 0, 0); x.restore(); } else x.fillText(t, X, Y); },
  plate(x, w, h, color, edge, inset = .022, round = .05) { const r = h * round * 2, q = h * inset * 1.4; x.clearRect(0, 0, w, h); x.fillStyle = color; x.beginPath(); x.roundRect(0, 0, w, h, r); x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = h * .020 + 1.5; x.beginPath(); x.roundRect(q, q, w - q * 2, h - q * 2, r * .8); x.stroke(); } },
  towns(x, w, h, s) { this.plate(x, w, h, '#1c5a41', '#e6e4d8'); s.rows.forEach(([a, b], i) => { const y = h * (.22 + i * .285); this.words(x, a, w * .085, y, h * .185, '#e9e7db', { align: 'left', max: w * .62 }); this.words(x, b, w * .915, y, h * .185, '#e9e7db', { align: 'right' }); }); },
  blue(x, w, h, s) { this.plate(x, w, h, '#1f4f86', '#e6e4d8'); this.words(x, s.rows[0], w / 2, h * .32, h * .27, '#ece9de', { max: w * .84 }); this.words(x, s.rows[1], w / 2, h * .70, h * .23, '#ece9de', { max: w * .7 }); },
  brown(x, w, h, s) { this.plate(x, w, h, '#5d3a22', '#e6dfcc'); this.words(x, s.rows[0], w / 2, h * .42, h * .32, '#ece4d0', { max: w * .84 }); },
  yellow(x, w, h, s) { this.plate(x, w, h, '#d3a21f', '#1b1914'); this.words(x, s.rows[0], w / 2, h * .33, h * .29, '#1b1914', { max: w * .84 }); this.words(x, s.rows[1], w / 2, h * .69, h * .29, '#1b1914', { max: w * .8 }); },
  white(x, w, h, s) { this.plate(x, w, h, '#dcd9cd', '#1b1914'); s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.18 + i * .20), h * .155, '#1b1914', { max: w * .8 })); },
  speed(x, w, h, s) { this.plate(x, w, h, '#dcd9cd', '#1b1914'); this.words(x, s.rows[0], w / 2, h * .17, h * .145, '#1b1914', { max: w * .8 }); this.words(x, s.rows[1], w / 2, h * .33, h * .145, '#1b1914', { max: w * .8 }); this.words(x, s.rows[2], w / 2, h * .68, h * .46, '#1b1914'); },
  diamond(x, w, h, s) { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(Math.PI / 4); const a = w * .69, bare = !s.rows.length; x.fillStyle = bare ? '#8d9089' : '#d3a21f'; x.beginPath(); x.roundRect(-a / 2, -a / 2, a, a, a * .07); x.fill(); x.strokeStyle = '#1b1914'; x.lineWidth = w * .017; x.beginPath(); x.roundRect(-a / 2 + a * .045, -a / 2 + a * .045, a * .91, a * .91, a * .05); if (!bare) x.stroke(); x.restore(); s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.5 + (i - (s.rows.length - 1) / 2) * .19), h * .19, '#1b1914', { max: w * .62 })); },
  stop(x, w, h, s) { x.clearRect(0, 0, w, h); const oct = r => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.closePath(); }; const bare = !s.rows.length; x.fillStyle = bare ? '#8d9089' : '#e3dfd2'; oct(w * .535); x.fill(); if (bare) return; x.fillStyle = '#9c2119'; oct(w * .495); x.fill(); this.words(x, s.rows[0], w / 2, h * .5, h * .36, '#ece7da', { max: w * .8 }); },
  carved(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2 + 1.5, h * .55 + 2, h * .66, '#a7a296', { max: w * .97 }); this.words(x, s.rows[0], w / 2, h * .55, h * .66, '#35322c', { max: w * .97 }); },
  gas(x, w, h, s) { this.plate(x, w, h, '#b5321f', '#e9dfc4', .02, .16); x.fillStyle = '#d9a437'; x.beginPath(); x.arc(w * .5, h * .66, h * .30, Math.PI, 0); x.fill(); x.fillStyle = '#b5321f'; for (let i = 0; i < 4; i++) x.fillRect(w * .2, h * (.45 + i * .055), w * .6, h * .013); x.fillStyle = '#ece3cb'; x.fillRect(w * .1, h * .60, w * .8, h * .27); this.words(x, s.rows[0], w / 2, h * .74, h * .25, '#8f2115', { max: w * .7 }); },
  price(x, w, h, s) { this.plate(x, w, h, '#ddd6c4', '#8f2115', .02, .03); s.rows.forEach(([a, b], i) => { const y = h * (.19 + i * .31); this.words(x, a, w * .08, y, h * .115, '#26221d', { align: 'left', max: w * .4 }); x.fillStyle = '#1a1814'; x.fillRect(w * .51, y - h * .115, w * .42, h * .23); for (let k = 0; k < 4; k++) if (b[k] !== ' ') this.words(x, b[k], w * (.57 + k * .10), y + h * .008, h * .19, '#d9a437'); }); },
  store(x, w, h, s) { x.fillStyle = '#d8ceb4'; x.fillRect(0, 0, w, h); x.fillStyle = '#b5321f'; x.fillRect(0, h * .84, w, h * .16); x.fillRect(0, 0, w, h * .07); this.words(x, s.rows[0], w / 2, h * .46, h * .56, '#7c2217', { max: w * .92 }); },
  card(x, w, h, s) { x.fillStyle = '#d8d0ba'; x.fillRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .54, h * .5, '#9c2119', { max: w * .84 }); },
  paper(x, w, h, s) { x.fillStyle = '#ddd3b6'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,90,130,.28)'; for (let y = h * .1; y < h; y += h * .075) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.2 + i * .2), h * .17, '#1f1b16', { font: 'Marker', weight: 400, max: w * .84 })); },
  frozen(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .55, h * .92, '#2d5f8c', { max: w * .86 }); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#9fc3d6'; for (let i = 0; i < 40; i++) { const X = i / 39 * w; x.beginPath(); x.ellipse(X, h * .12, w * .03, h * (.04 + .11 * this.r()), 0, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; },
  busname(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .54, h * .86, '#1b1914', { max: w * .97 }); },
  plywood(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a98a5e'); g.addColorStop(1, '#8c7049'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${this.r() < .5 ? '60,42,22' : '205,178,132'},${.05 + this.r() * .12})`; x.lineWidth = 1 + this.r() * 2; x.beginPath(); const y = this.r() * h, k = (this.r() - .5) * 9; x.moveTo(0, y); x.bezierCurveTo(w * .3, y + k, w * .7, y - k, w, y + k * .4); x.stroke(); } },
  /* A vacation ad, bleached by the sun. The paper has come off in strips. */
  billboard(x, w, h) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b9c9c6'); g.addColorStop(.55, '#dcd6bd'); g.addColorStop(1, '#c9bb93'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#d6a95a'; x.beginPath(); x.arc(w * .79, h * .36, h * .20, 0, TAU); x.fill();
    const hills = (base, high, color, seed) => { x.fillStyle = color; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 60; i++) x.lineTo(i / 60 * w, h * (base - high * Math.max(0, layered(i * .11 + seed, seed, 3) + .5))); x.lineTo(w, h); x.fill(); }; hills(.72, .42, '#8fa6a6', 3); hills(.80, .28, '#7d9488', 9); x.fillStyle = '#8db0b4'; x.fillRect(0, h * .78, w, h * .22); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(232,232,216,.45)'; x.fillRect(this.r() * w, h * (.80 + this.r() * .18), 20 + this.r() * 70, 2); }
    this.words(x, 'LAKE HALE', w * .33, h * .27, h * .30, '#7a2f23', { max: w * .52 }); this.words(x, "You're almost there", w * .33, h * .50, h * .135, '#3c4a49', { max: w * .5 });
    for (let i = 0; i < 9; i++) { const X = this.r() * w, W = 14 + this.r() * 62, Y = this.r() < .5 ? 0 : h, L = h * (.18 + this.r() * .5); x.fillStyle = pick(['#a08a62', '#93805c', '#ab9870']); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + W, Y); x.lineTo(X + W * (.5 + this.r() * .4), Y ? h - L * .7 : L * .7); x.lineTo(X + W * this.r() * .5, Y ? h - L : L); x.fill(); }
  },
  /* Years of weather: scratches, runs of rust from the bolts, bleached corners, a few bullet holes. */
  age(x, w, h, s) {
    const r = this.r; for (let i = 0; i < 16; i++) { x.strokeStyle = `rgba(${r() < .55 ? '235,230,215' : '40,30,22'},${.10 + r() * .25})`; x.lineWidth = .6 + r() * 1.3; x.beginPath(); const X = r() * w, Y = r() * h, a = r() * TAU, l = h * (.08 + r() * .4); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l * .6); x.stroke(); }
    const run = (X, Y, l, k) => { const g = x.createLinearGradient(0, Y, 0, Y + l); g.addColorStop(0, `rgba(104,44,16,${k})`); g.addColorStop(1, 'rgba(104,44,16,0)'); x.fillStyle = g; for (let i = 0; i < 4; i++) x.fillRect(X + (r() - .5) * 9, Y, 1.5 + r() * 3, l * (.5 + r() * .5)); };
    const hole = (X, Y, R) => { x.fillStyle = 'rgba(110,48,18,.85)'; x.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = R * (1.5 + r() * .8); x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); x.fillStyle = '#14100c'; x.beginPath(); x.arc(X, Y, R * .8, 0, TAU); x.fill(); run(X, Y, h * (.1 + r() * .18), .55); };
    for (const [a, b] of [[.12, .1], [.88, .1]]) { run(w * a, h * b, h * (.2 + r() * .35), .5); x.fillStyle = '#5b5047'; x.beginPath(); x.arc(w * a, h * b, h * .018 + 1.5, 0, TAU); x.fill(); } for (let i = 0; i < (s.holes || 0); i++) hole(w * (.2 + r() * .6), h * (.2 + r() * .6), 4 + r() * 1.5);
  },
  /* Spray paint: soft edges, uneven, and it runs. */
  spray(x, w, h, [t, X, Y, size, color, tilt]) {
    const c = this.COLOR[color], S = h * size, r = this.r; x.save(); x.translate(w * X, h * Y); x.rotate(tilt); x.font = `400 ${S}px Marker, "Comic Sans MS", cursive`; x.textAlign = 'center'; x.textBaseline = 'middle'; const W = x.measureText(t).width, fit = Math.min(1, w * .96 / W); x.scale(fit, 1); x.fillStyle = x.strokeStyle = c; x.lineJoin = 'round';
    x.globalAlpha = .16; x.lineWidth = S * .16; x.strokeText(t, 0, 0); x.globalAlpha = .30; x.lineWidth = S * .08; x.strokeText(t, 0, 0); x.globalAlpha = .93; x.lineWidth = S * .025; x.strokeText(t, 0, 0); x.fillText(t, 0, 0);
    x.globalAlpha = .8; for (let i = 0; i < 3 + t.length * .4; i++) { const a = (r() - .5) * W * .9, l = S * (.15 + r() * .45); x.fillRect(a, S * .12, 1.2 + r() * 1.6, l); } x.globalAlpha = .4; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((r() - .5) * W * 1.05, (r() - .5) * S * 1.1, .6 + r() * 1.1, 0, TAU); x.fill(); } x.restore();
  },
};
