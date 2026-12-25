'use strict';
/* The printed things along the highway: road signs, a billboard, the gas station. All of them are drawn on one big sheet,
   with the notes that people taped to them on their way out. */

const Signs = {
  W: 2048, H: 1536, sheet: null, spots: {}, at: [0, 0, 0],

  /* What stands on each sign. w and h: meters. notes: paper taped on later, as [rows, x, y, width, height, tilt], with x and y from 0 to 1 and the size as a part of the height.
     paint: painted by hand, as [words, x, y, size, color, tilt]. */
  ALL: {
    gone: { w: 4.5, h: 2.5, px: 150, draw: 'towns', rows: [['Mercer', '14'], ['Dunmore', '38'], ['Fort Hale', '61']], notes: [[['NOBODY LEFT', 'IN MERCER.', 'WE WENT SOUTH.', 'THE CARVERS'], .664, .40, .50, .34, .05]] },
    bridge: { w: 2.5, h: 1.25, px: 150, draw: 'yellow', rows: ['BRIDGE MAY', 'BE ICY'] },
    limit: { w: 1.25, h: 1.6, px: 150, draw: 'white', rows: ['WEIGHT', 'LIMIT', '12 TONS'] },
    speed: { w: .95, h: 1.2, px: 170, draw: 'speed', rows: ['SPEED', 'LIMIT', '55'] },
    rest: { w: 3.1, h: 1.35, px: 140, draw: 'blue', rows: ['REST AREA', '1 MILE'], notes: [[['LOCKED.', 'SORRY.'], .86, .74, .42, .32, .07]] },
    last: { w: 2.9, h: 1.3, px: 140, draw: 'blue', rows: ['LAST GAS', '40 MILES'], notes: [[['NO GAS', 'EITHER'], .13, .72, .44, .34, -.08]] },
    view: { w: 2.5, h: 1.0, px: 150, draw: 'brown', rows: ['SCENIC VIEW'], notes: [[['STILL TRUE'], .74, .82, .74, .22, -.03]] },
    rocks: { w: 1.2, h: 1.2, px: 170, draw: 'diamond', rows: ['ROCK', 'SLIDE'] },
    curve: { w: 1.1, h: 1.1, px: 150, draw: 'diamond', rows: ['ICE'] },
    work: { w: 1.2, h: 1.2, px: 170, draw: 'diamond', rows: ['BRIDGE', 'WORK'], color: '#f47b20' },
    stop: { w: 1.05, h: 1.05, px: 180, draw: 'stop', rows: ['STOP'], notes: [[['AND PAY'], .5, .84, .56, .19, -.04]] },
    backStop: { w: 1.05, h: 1.05, px: 90, draw: 'stop', rows: [] },
    backDiamond: { w: 1.2, h: 1.2, px: 80, draw: 'diamond', rows: [] },
    tunnel: { w: 9.2, h: 1.1, px: 92, draw: 'carved', rows: ['SUMMIT TUNNEL  1962'] },
    board: { w: 9.6, h: 3.4, px: 104, draw: 'billboard', rows: [] },
    gas: { w: 2.5, h: 1.15, px: 160, draw: 'gas', rows: ['SKYLINE'] },
    price: { w: 2.0, h: 1.9, px: 130, draw: 'price', rows: [['Regular', '3.19'], ['Plus', '3.49'], ['Diesel', '3.85']] },
    store: { w: 6.2, h: .72, px: 100, draw: 'store', rows: ['FOOD   ICE   BAIT'] },
    open: { w: .74, h: .42, px: 170, draw: 'card', rows: ['CLOSED'] },
    note: { w: .62, h: .8, px: 210, draw: 'paper', rows: ['TAKE WHAT', 'YOU NEED.', 'LEAVE', 'SOMETHING.'] },
    ice: { w: .98, h: .5, px: 150, draw: 'frozen', rows: ['ICE'] },
    rules: { w: .36, h: .40, px: 300, draw: 'paper', rows: ['EVERYBODY', 'PAYS.', 'NO DOGS.', 'GARY!!!'] },
    bus: { w: 2.3, h: .34, px: 170, draw: 'busname', rows: ['MERCER SCHOOLS'] },
    pay: { w: 1.6, h: .86, px: 160, draw: 'plywood', rows: [], paint: [['PAY THE MAN', .5, .33, .31, 'black', -.02], ['IN THE CHAIR', .5, .72, .31, 'red', .02]] },
    toll: { w: 2.3, h: 1.25, px: 150, draw: 'plywood', rows: [], paint: [['TOLL ROAD', .5, .34, .42, 'black', -.02], ['FOOD OR FUEL', .5, .72, .34, 'red', .02]] },
    keep: { w: 1.15, h: .72, px: 160, draw: 'plywood', rows: [], paint: [['WRONG WAY', .5, .34, .27, 'black', -.02], ['TURN AROUND', .5, .72, .24, 'red', .02]] },
  },
  COLOR: { red: '#d62d20', white: '#fdfbf2', black: '#1b222d' },
  FLAT: ['paper', 'plywood', 'carved', 'frozen', 'busname', 'billboard', 'card', 'store'],      // these have no bolts

  /* Draw the whole sheet once the letters have arrived. */
  make() {
    const c = this.sheet = document.createElement('canvas'); c.width = this.W; c.height = this.H; const x = this.x = c.getContext('2d'); x.fillStyle = '#8f9498'; x.fillRect(0, 0, this.W, this.H); this.r = makeRandom(515); this.at = [0, 0, 0];
    const order = Object.keys(this.ALL).sort((a, b) => this.ALL[b].h * this.ALL[b].px - this.ALL[a].h * this.ALL[a].px);
    for (const name of order) { const s = this.ALL[name], w = Math.round(s.w * s.px), h = Math.round(s.h * s.px); if (this.at[0] + w + 8 > this.W) this.at = [0, this.at[1] + this.at[2] + 8, 0]; const [X, Y] = this.at; this.at[0] += w + 8; this.at[2] = Math.max(this.at[2], h); this.spots[name] = [X, Y, w, h]; x.save(); x.translate(X, Y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); this[s.draw](x, w, h, s); if (!this.FLAT.includes(s.draw)) this.bolts(x, w, h, s); for (const p of s.paint || []) this.brush(x, w, h, p); for (const n of s.notes || []) this.taped(x, w, h, n); x.restore(); }
    if (this.map) { this.map.image = c; this.map.needsUpdate = true; } return c;
  },
  material() {
    if (this.mat) return this.mat; if (!this.sheet) this.make(); const t = this.map = new THREE.CanvasTexture(this.sheet); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    return this.mat = paint(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, alphaTest: .5 }), { key: 'signs', snow: .75, fNormal: `
      { vec3 q = vGround; vec2 g = vec2(dot(q.xz, vec2(.8,.6)), q.y); diffuseColor.rgb *= .95 + .06*softNoise(g*1.3); }` });      // a sign that has stood outside is never one flat color
  },
  /* A flat printed piece, w by h meters. Turned so that its face looks toward +z before it is placed. */
  board(name, scale = 1) {
    if (!this.sheet) this.make(); const s = this.ALL[name], [X, Y, W, H] = this.spots[name], g = new THREE.PlaneGeometry(s.w * scale, s.h * scale), uv = g.attributes.uv, u0 = (X + 1) / this.W, u1 = (X + W - 1) / this.W, v0 = 1 - (Y + H - 1) / this.H, v1 = 1 - (Y + 1) / this.H;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(u0, u1, uv.getX(i)), lerp(v0, v1, uv.getY(i)));
    const m = new THREE.Mesh(g, this.material()); m.castShadow = m.receiveShadow = true; return m;
  },

  /* ---- how each kind looks ---- */
  words(x, t, X, Y, size, color, o = {}) { x.font = `${o.weight || 800} ${size}px ${o.font || 'Road'}, "Arial Narrow", Arial, sans-serif`; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.fillStyle = color; const w = x.measureText(t).width; if (o.max && w > o.max) { x.save(); x.translate(X, Y); x.scale(o.max / w, 1); x.fillText(t, 0, 0); x.restore(); } else x.fillText(t, X, Y); },
  plate(x, w, h, color, edge, inset = .022, round = .05) { const r = h * round * 2, q = h * inset * 1.4; x.clearRect(0, 0, w, h); x.fillStyle = color; x.beginPath(); x.roundRect(0, 0, w, h, r); x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = h * .020 + 1.5; x.beginPath(); x.roundRect(q, q, w - q * 2, h - q * 2, r * .8); x.stroke(); } },
  towns(x, w, h, s) { this.plate(x, w, h, '#0c6b49', '#f7f6ef'); s.rows.forEach(([a, b], i) => { const y = h * (.22 + i * .285); this.words(x, a, w * .07, y, h * .185, '#f7f6ef', { align: 'left', max: w * .62 }); this.words(x, b, w * .93, y, h * .185, '#f7f6ef', { align: 'right' }); }); },
  blue(x, w, h, s) { this.plate(x, w, h, '#1a5cad', '#f7f6ef'); this.words(x, s.rows[0], w / 2, h * .32, h * .27, '#f7f6ef', { max: w * .84 }); this.words(x, s.rows[1], w / 2, h * .70, h * .23, '#f7f6ef', { max: w * .7 }); },
  brown(x, w, h, s) { this.plate(x, w, h, '#6d4124', '#f7f1e2'); this.words(x, s.rows[0], w / 2, h * .42, h * .32, '#f7f1e2', { max: w * .84 }); },
  yellow(x, w, h, s) { this.plate(x, w, h, '#ffc01f', '#1b1e23'); this.words(x, s.rows[0], w / 2, h * .33, h * .29, '#1b1e23', { max: w * .84 }); this.words(x, s.rows[1], w / 2, h * .69, h * .29, '#1b1e23', { max: w * .8 }); },
  white(x, w, h, s) { this.plate(x, w, h, '#f6f5f0', '#1b1e23'); s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.24 + i * .26), h * .195, '#1b1e23', { max: w * .8 })); },
  speed(x, w, h, s) { this.plate(x, w, h, '#f6f5f0', '#1b1e23'); this.words(x, s.rows[0], w / 2, h * .17, h * .145, '#1b1e23', { max: w * .8 }); this.words(x, s.rows[1], w / 2, h * .33, h * .145, '#1b1e23', { max: w * .8 }); this.words(x, s.rows[2], w / 2, h * .68, h * .46, '#1b1e23'); },
  diamond(x, w, h, s) { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(Math.PI / 4); const a = w * .69, bare = !s.rows.length; x.fillStyle = bare ? '#aeb5b9' : s.color || '#ffc01f'; x.beginPath(); x.roundRect(-a / 2, -a / 2, a, a, a * .07); x.fill(); x.strokeStyle = '#1b1e23'; x.lineWidth = w * .017; x.beginPath(); x.roundRect(-a / 2 + a * .045, -a / 2 + a * .045, a * .91, a * .91, a * .05); if (!bare) x.stroke(); x.restore(); s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.5 + (i - (s.rows.length - 1) / 2) * .19), h * .19, '#1b1e23', { max: w * .62 })); },
  stop(x, w, h, s) { x.clearRect(0, 0, w, h); const oct = r => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.closePath(); }; const bare = !s.rows.length; x.fillStyle = bare ? '#aeb5b9' : '#f7f6ef'; oct(w * .535); x.fill(); if (bare) return; x.fillStyle = '#cf2a1e'; oct(w * .495); x.fill(); this.words(x, s.rows[0], w / 2, h * .5, h * .36, '#fdfcf6', { max: w * .8 }); },
  carved(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2 + 2, h * .55 + 2.5, h * .76, '#dcd9cf', { max: w * .97 }); this.words(x, s.rows[0], w / 2, h * .55, h * .76, '#39404a', { max: w * .97 }); },
  gas(x, w, h, s) { this.plate(x, w, h, '#d8321f', '#fbf4e0', .02, .16); x.fillStyle = '#ffc02e'; x.beginPath(); x.arc(w * .5, h * .66, h * .30, Math.PI, 0); x.fill(); x.fillStyle = '#d8321f'; for (let i = 0; i < 4; i++) x.fillRect(w * .2, h * (.45 + i * .055), w * .6, h * .013); x.fillStyle = '#fbf4e0'; x.fillRect(w * .1, h * .60, w * .8, h * .27); this.words(x, s.rows[0], w / 2, h * .74, h * .25, '#c02617', { max: w * .7 }); },
  price(x, w, h, s) { this.plate(x, w, h, '#f8f3e6', '#c02617', .02, .03); s.rows.forEach(([a, b], i) => { const y = h * (.19 + i * .31); this.words(x, a, w * .08, y, h * .115, '#1b1e23', { align: 'left', max: w * .4 }); x.fillStyle = '#1b222d'; x.fillRect(w * .51, y - h * .115, w * .42, h * .23); for (let k = 0; k < 4; k++) if (b[k] !== ' ') this.words(x, b[k], w * (.57 + k * .10), y + h * .008, h * .19, '#ffc02e'); }); },
  store(x, w, h, s) { x.fillStyle = '#f8f0dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8321f'; x.fillRect(0, h * .84, w, h * .16); x.fillRect(0, 0, w, h * .07); this.words(x, s.rows[0], w / 2, h * .46, h * .56, '#a8271a', { max: w * .92 }); },
  card(x, w, h, s) { x.fillStyle = '#f8f3e6'; x.fillRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .54, h * .5, '#cf2a1e', { max: w * .84 }); },
  paper(x, w, h, s) { x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,90,130,.28)'; for (let y = h * .1; y < h; y += h * .075) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } s.rows.forEach((t, i) => this.words(x, t, w / 2, h * (.2 + i * .2), h * .17, '#1b222d', { font: 'Marker', weight: 400, max: w * .84 })); },
  frozen(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .55, h * .92, '#1f6db5', { max: w * .86 }); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#cfe8f4'; for (let i = 0; i < 40; i++) { const X = i / 39 * w; x.beginPath(); x.ellipse(X, h * .12, w * .03, h * (.04 + .11 * this.r()), 0, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; },
  busname(x, w, h, s) { x.clearRect(0, 0, w, h); this.words(x, s.rows[0], w / 2, h * .54, h * .86, '#1b1e23', { max: w * .97 }); },
  plywood(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dcb983'); g.addColorStop(1, '#cba56d'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${this.r() < .5 ? '140,98,52' : '246,222,178'},${.05 + this.r() * .12})`; x.lineWidth = 1 + this.r() * 2; x.beginPath(); const y = this.r() * h, k = (this.r() - .5) * 9; x.moveTo(0, y); x.bezierCurveTo(w * .3, y + k, w * .7, y - k, w, y + k * .4); x.stroke(); } },
  /* A vacation ad. */
  billboard(x, w, h) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb2e6'); g.addColorStop(.6, '#fdeec4'); g.addColorStop(1, '#fbdc93'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb92e'; x.beginPath(); x.arc(w * .79, h * .36, h * .20, 0, TAU); x.fill();
    const hills = (base, high, color, seed) => { x.fillStyle = color; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 60; i++) x.lineTo(i / 60 * w, h * (base - high * Math.max(0, layered(i * .11 + seed, seed, 3) + .5))); x.lineTo(w, h); x.fill(); }; hills(.72, .42, '#5d9db4', 3); hills(.80, .28, '#2f7a72', 9); x.fillStyle = '#2f94b8'; x.fillRect(0, h * .78, w, h * .22); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(this.r() * w, h * (.80 + this.r() * .18), 20 + this.r() * 70, 2); }
    this.words(x, 'LAKE HALE', w * .33, h * .27, h * .30, '#d62d20', { max: w * .52 }); this.words(x, "You're almost there", w * .33, h * .50, h * .135, '#17344a', { max: w * .5 });
  },
  /* The bolts that hold a sign on its post. */
  bolts(x, w, h, s) { if (s.draw === 'diamond' || s.draw === 'stop') return; for (const [a, b] of w > h * 1.4 ? [[.25, .075], [.75, .075], [.25, .925], [.75, .925]] : [[.5, .045], [.5, .955]]) { const X = w * a, Y = h * b, R = Math.min(w, h) * .016 + 1.6; x.fillStyle = 'rgba(20,28,36,.35)'; x.beginPath(); x.arc(X + 1, Y + 1.5, R * 1.15, 0, TAU); x.fill(); x.fillStyle = '#c9ced1'; x.beginPath(); x.arc(X, Y, R, 0, TAU); x.fill(); } },
  /* A sheet of paper with a few words in marker, held on by two strips of blue tape. */
  taped(x, w, h, [rows, X, Y, W, H, tilt]) {
    const pw = h * W, ph = h * H, r = this.r; x.save(); x.translate(w * X, h * Y); x.rotate(tilt); x.fillStyle = 'rgba(15,22,30,.28)'; x.fillRect(-pw / 2 + 3, -ph / 2 + 4, pw, ph); x.fillStyle = '#fbf6e6'; x.fillRect(-pw / 2, -ph / 2, pw, ph); const n = rows.length, line = ph * .86 / n; rows.forEach((t, i) => this.words(x, t, 0, (i - (n - 1) / 2) * line, Math.min(line * 1.06, ph * .62), '#1b222d', { font: 'Marker', weight: 400, max: pw * .88 }));
    x.fillStyle = '#3f86c4'; for (const s of [-1, 1]) { x.save(); x.translate(s * pw * .47, -ph * .46); x.rotate(s * .72 + (r() - .5) * .2); x.globalAlpha = .94; x.fillRect(-ph * .16, -ph * .05, ph * .32, Math.max(ph * .10, 6)); x.restore(); } x.restore();
  },
  /* Painted by hand with a wide brush: solid, and never quite even. */
  brush(x, w, h, [t, X, Y, size, color, tilt]) {
    const S = h * size; x.save(); x.translate(w * X, h * Y); x.rotate(tilt); x.font = `400 ${S}px Marker, "Comic Sans MS", cursive`; x.textAlign = 'center'; x.textBaseline = 'middle'; const W = x.measureText(t).width; x.scale(Math.min(1.12, w * .92 / W), 1); x.fillStyle = x.strokeStyle = this.COLOR[color]; x.lineJoin = 'round'; x.lineWidth = S * .035; x.strokeText(t, 0, 0); x.fillText(t, 0, 0); x.restore();
  },
};
