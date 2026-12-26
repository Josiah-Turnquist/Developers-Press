'use strict';
/* What his face and his body say.
   Small things that never stop: a flick of one ear, a few sniffs, brows that follow his eyes. Bigger ones now and then: a yawn, a long stretch, a paw on your knee, over on his back for a belly rub.
   Everything here is something a real Australian shepherd does, and he does it for a reason. */

/* What the face can do, all at rest. brow: both up. inner: only the inner ends up, the look that gets him your dinner. smile: corners of the mouth back. grin: lower lids up. slant: outer corners of the eyes down.
   nose: twitching. lick: the tongue goes up over his nose, tside: to one side. blep: the tip of the tongue left out. */
const FACE = { brow: 0, browL: 0, browR: 0, inner: 0, smile: 0, grin: 0, wide: 0, shut: 0, slant: 0, lx: 0, ly: 0, nose: 0, lick: 0, tside: 0, blep: 0 };
const MOOD = { joy: 0, worry: 0, alert: 0, plead: 0, sleepy: 0, cold: 0, bliss: 0 };       // bliss: somebody is petting him
/* These switch sides when he does the same thing the other way around. */
const SIDED = new Set(['tilt', 'turn', 'bend', 'roll', 'twist', 'lx', 'tside', 'side']), OTHER = { earL: 'earR', earR: 'earL', browL: 'browR', browR: 'browL', fL: 'fR', fR: 'fL', hL: 'hR', hR: 'hL' };
/* A track is a list: time, value, time, value. In between it eases. */
const track = (k, t) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) { const u = (t - k[i - 2]) / (k[i] - k[i - 2]); return lerp(k[i - 1], k[i + 1], u * u * (3 - 2 * u)); } return k[k.length - 1]; };
const swell = (t, a, b, c, d) => smooth(a, b, t) * smooth(d, c, t);       // comes in between a and b, goes out between c and d

/* secs: how long. low: his head is down, so it does not turn to you. poses: which body pose from when on. hush: he shuts his mouth for it. free: he can do it while walking. finish: he finishes it even when you walk off. cries: sounds at a time. more: anything a track cannot do. */
const ACTS = {
  // what was that? One ear down, wait, then the other
  tilt: { secs: 2.7, hush: 1, free: 1, tilt: [0, 0, .20, .44, 1.20, .42, 1.46, -.38, 2.25, -.36, 2.7, 0], ear: [0, 0, .14, .75, 2.2, .70, 2.7, 0], brow: [0, 0, .16, .85, 1.2, .55, 1.5, .9, 2.2, .6, 2.7, 0], wide: [0, 0, .15, .8, 2.2, .7, 2.6, 0], neck: [0, 0, .25, -.07, 2.2, -.07, 2.7, 0] },
  hm: { secs: 1.5, hush: 1, free: 1, tilt: [0, 0, .18, .38, 1.05, .36, 1.5, 0], ear: [0, 0, .12, .8, 1.0, .7, 1.5, 0], brow: [0, 0, .14, .8, 1.0, .6, 1.5, 0], wide: [0, 0, .14, .7, 1.0, .6, 1.5, 0] },
  lick: { secs: .66, free: 1, lick: [0, 0, .10, .0, .24, 1, .36, 1, .54, .0], tside: [.16, -.9, .46, .9], jaw: [0, 0, .12, .30, .42, .26, .62, 0], shut: [0, 0, .2, .25, .4, .25, .6, 0], cries: [[.2, 'lick']] },
  licks: { secs: 1.9, free: 1, more(o, A, M) { const p = (o.t % .62) / .62, n = Math.floor(o.t / .62) % 2 ? 1 : -1; if (o.t > 1.86) return; M.lick += swell(p, .10, .38, .50, .86); M.tside += lerp(-1, 1, smooth(.2, .8, p)) * n; A.jaw += .34 * swell(p, 0, .22, .55, .95); M.shut += .3; M.grin += .5; }, cries: [[.2, 'lick'], [.8, 'lick'], [1.4, 'lick']] },
  yawn: { secs: 2.5, hush: 1, free: 1, jaw: [0, 0, .40, .16, 1.0, 1.02, 1.55, 1.0, 1.9, .10, 2.05, .02, 2.2, .0], shut: [.25, 0, .85, 1, 1.65, 1, 2.05, 0], ear: [0, 0, .5, -.35, 1.0, -.95, 1.6, -.9, 2.1, 0], neck: [0, 0, .9, -.22, 1.6, -.20, 2.1, 0], head: [0, 0, .5, -.05, 1.0, -.34, 1.6, -.30, 2.1, 0], smile: [.4, 0, 1.0, .9, 1.6, .9, 2.0, 0], brow: [.5, 0, 1.0, .8, 1.6, .7, 2.0, 0], blep: [.5, 0, 1.0, .46, 1.55, .5, 1.85, 0], lick: [.6, 0, 1.05, .16, 1.55, .20, 1.8, 0], cries: [[.62, 'yawn']] },
  sneeze: { secs: 1.25, hush: 1, free: 1, finish: 1, head: [0, 0, .34, -.30, .44, -.32, .54, .46, .72, .30, 1.15, 0], neck: [0, 0, .34, -.16, .44, -.16, .54, .52, .74, .3, 1.15, 0], shut: [.1, 0, .36, .6, .5, 1, .8, 1, 1.0, 0], ear: [0, 0, .4, -.5, .54, .2, .9, 0], jaw: [.40, 0, .50, .24, .62, .02], nose: [0, 1, .45, 1, .5, 0], cries: [[.47, 'sneeze']], more(o, A) { A.shakeH += .26 * swell(o.t, .56, .62, .82, 1.1) * Math.sin(o.t * 38); } },
  whiff: { secs: 2.1, hush: 1, free: 1, head: [0, 0, .4, -.30, 1.5, -.28, 2.1, 0], neck: [0, 0, .4, -.12, 1.5, -.10, 2.1, 0], shut: [0, 0, .5, .52, 1.5, .5, 1.9, 0], ear: [0, 0, .4, .25, 1.6, .2, 2.1, 0], turn: [.3, 0, .9, .25, 1.5, -.2, 2.1, 0], more(o, A, M) { M.nose += swell(o.t, .2, .35, 1.5, 1.8) * (Math.sin(o.t * 7.5) > -.5 ? 1 : .1); }, cries: [[.35, 'sniff'], [1.05, 'sniff']] },
  // from head to tail, the way he does it wet or when he just got up
  shake: { secs: 1.8, hush: 1, finish: 1, cries: [[.08, 'shake']], more(o, A, M, b, dt) {
    const t = o.t, h = swell(t, .02, .16, .90, 1.22), c = swell(t, .14, .30, 1.08, 1.42), p = swell(t, .28, .46, 1.26, 1.68), f = 31;
    A.shakeH += h * .70 * Math.sin(t * f); A.shakeC += c * .36 * Math.sin(t * f - 1.0); A.shakeP += p * .42 * Math.sin(t * f - 2.1); A.spread += .032 * c; A.neck += .42 * h; A.head += .24 * h; A.chest -= .022 * c; A.hip -= .012 * p; A.ear -= .25 * h; M.shut = Math.max(M.shut, h, c * .7); A.tail += .3 * p;
    if (b.tone.uWetDog.value > .12 && Math.random() < dt * 46 * c) { const s = Math.sin(b.yaw), k = Math.cos(b.yaw), f1 = rand(-.25, .35) * b.size, l = pick([-1, 1]) * rand(.1, .3) * b.size; FX.splash(b.x + s * f1 + k * l, b.y + rand(.3, .6) * b.size, b.z + k * f1 - s * l, 1, .5); } } },
  // front end down, back end up and wiggling: play with me
  bow: { secs: 2.5, poses: [[0, 'bow'], [2.05, '']], ear: [0, 0, .2, .35, 2.0, .3, 2.4, 0], smile: [0, 0, .3, 1, 2.0, 1, 2.5, 0], wide: [0, 0, .2, .5, 2.0, .4, 2.4, 0], brow: [0, 0, .2, .6, 2.0, .4, 2.4, 0], cries: [[.55, 'bark'], [1.5, 'boof']], more(o, A, M, b) { const w = swell(o.t, .1, .4, 1.9, 2.2), j = Math.max(0, Math.sin((o.t - .75) * 7.4)) * swell(o.t, .75, .85, 1.55, 1.7); b.mouthPlay = w; A.bend += .30 * w * Math.sin(o.t * 15); A.side += .03 * j * o.s; A.chest += .035 * j; A.hip += .012 * j; A.tilt += .2 * o.s * swell(o.t, .8, 1.0, 1.7, 2.0); } },
  // just up: front end long, then the back legs one after the other
  stretch: { secs: 5.0, hush: 1, poses: [[0, 'bow'], [2.25, '']], neck: [0, 0, .7, -.42, 1.9, -.46, 2.5, .10, 3.6, -.10, 4.3, 0], head: [0, 0, .8, -.34, 1.8, -.34, 2.5, 0], shut: [.3, 0, .8, .95, 1.9, .95, 2.3, .2, 3.0, .6, 3.8, .5, 4.4, 0], jaw: [.7, 0, 1.15, .8, 1.6, .78, 1.95, 0], ear: [0, 0, .7, -.75, 1.9, -.7, 2.5, 0], smile: [.7, 0, 1.1, .8, 1.7, .7, 2.0, 0], blep: [.8, 0, 1.15, .40, 1.6, .42, 1.9, 0], fwd: [2.3, 0, 2.9, .075, 4.0, .07, 4.5, 0], hip: [2.3, 0, 2.9, -.035, 4.0, -.03, 4.5, 0], chest: [2.3, 0, 2.9, .012, 4.0, .01, 4.5, 0], cries: [[.95, 'yawn']], more(o, A, M, b) { const t = o.t, L = A.legs, a = swell(t, 2.4, 2.75, 3.1, 3.4), c = swell(t, 3.2, 3.55, 3.95, 4.35), q = Math.sin(t * 40) * .006; if (a > .002) L[o.s > 0 ? 'hL' : 'hR'] = [a, 0, .085 + q, -.235, 1.45]; if (c > .002) L[o.s > 0 ? 'hR' : 'hL'] = [c, 0, .085 + q, -.235, 1.45]; A.chest -= .02 * swell(t, .5, .9, 1.7, 2.1); A.bend += .10 * Math.sin(t * 6) * swell(t, .9, 1.2, 1.7, 2.1); } },
  // a hind leg behind the ear, in bursts, with a very serious face
  scratch: { secs: 3.7, hush: 1, poses: [[0, 'sit']], more(o, A, M) { const t = o.t, w = swell(t, .15, .6, 3.1, 3.55), on = w * Math.max(swell(t, .55, .65, 1.55, 1.65), swell(t, 1.95, 2.05, 2.95, 3.05)), j = Math.sin(t * 40); A.legs[o.s > 0 ? 'hL' : 'hR'] = [w, .030, .54 + .034 * j * on, .455 + .020 * j * on, -.55]; A.tilt -= o.s * (.52 + .03 * j * on) * w; A.turn += o.s * .62 * w; A.bend += o.s * .42 * w; A.roll -= o.s * .16 * w; A.hip -= .01 * w; A.chest -= .045 * w; A.neck += .52 * w; A.head += .10 * w; A[o.s > 0 ? 'earL' : 'earR'] += (-.2 + .5 * j) * on; M.shut += .62 * w; M.smile += .5 * w; M.grin += .4 * w; A.shakeC += .012 * j * on; } },
  // sits and offers a paw
  paw: { secs: 3.2, hush: 1, poses: [[0, 'sit']], inner: [0, 0, .5, .9, 2.6, .9, 3.2, 0], brow: [0, 0, .4, .4, 2.6, .4, 3.1, 0], wide: [0, 0, .4, .5, 2.6, .5, 3.1, 0], ear: [0, 0, .4, -.10, 2.6, -.1, 3.1, 0], tilt: [.2, 0, .6, .16, 2.5, .14, 3.1, 0], neck: [0, 0, .5, -.05, 2.6, -.05, 3.1, 0], roll: [.1, 0, .5, -.06, 2.6, -.06, 3.0, 0], more(o, A) { const w = swell(o.t, .15, .5, 2.6, 3.0), up = .325 + .022 * Math.sin(o.t * 6.5) * swell(o.t, .5, .7, 1.4, 1.7); A.legs[o.s > 0 ? 'fL' : 'fR'] = [w, .004, up, .175, 1.05]; } },
  // sits against your leg, leans on it and looks up at you
  lean: { secs: 8, hush: 1, poses: [[0, 'sit']], roll: [.3, 0, 1.2, .21, 7.0, .21, 7.8, 0], ear: [0, 0, 1.0, -.35, 7, -.3, 8, 0], smile: [.6, 0, 1.4, .8, 7, .7, 8, 0], grin: [.8, 0, 1.6, .7, 7, .6, 8, 0], cries: [[1.3, 'sigh']], more(o, A, M) { const w = swell(o.t, 1.0, 1.8, 6.6, 7.4), q = Math.sin(o.t * 1.5); M.shut += (.24 + .20 * Math.max(0, q)) * w; A.roll += o.s * .02 * q * w; A.tilt += o.s * .16 * w; A.side -= o.s * .02 * w; } },
  // pokes you with his nose, twice
  boop: { secs: 1.5, hush: 1, fwd: [0, 0, .26, .015, .40, .055, .62, .02, .82, .058, 1.2, 0], neck: [0, 0, .24, .10, .42, -.20, .62, .02, .84, -.20, 1.3, 0], head: [0, 0, .22, .16, .42, -.34, .62, .08, .84, -.32, 1.3, 0], inner: [0, 0, .2, .8, 1.1, .8, 1.5, 0], nose: [0, .3, .3, 1, .9, 1, 1.2, 0], brow: [0, 0, .9, .1, 1.1, .7, 1.5, 0], cries: [[.36, 'sniff']] },
  // over on his back, all four feet in the air
  belly: { secs: 7.2, low: 1, poses: [[0, 'lie'], [6.7, 'lie']], roll: [0, 0, .45, .10, 1.00, 1.45, 1.45, 2.95, 5.4, 2.95, 5.95, 1.45, 6.5, .06, 7.0, 0], belly: [.35, 0, .95, .8, 1.35, 1, 5.4, 1, 6.0, .55, 6.4, 0], neck: [.4, 0, 1.0, .35, 1.45, .92, 5.4, .92, 6.0, .35, 6.6, 0], head: [.4, 0, 1.0, .1, 1.45, .52, 5.4, .52, 6.0, .1, 6.6, 0], hip: [.4, 0, 1.0, .03, 1.4, .035, 5.4, .035, 6.4, 0], chest: [.4, 0, 1.0, .0, 1.4, -.012, 5.4, -.012, 6.4, 0], smile: [.6, 0, 1.3, 1, 5.6, 1, 6.5, 0], shut: [1.2, 0, 1.78, .27, 2.6, .15, 3.4, .6, 4.6, .3, 5.4, 0], ear: [.8, 0, 1.3, -.5, 5.4, -.5, 6.2, 0],
    more(o, A, M, b) { if (o.t > 4.7 && o.t < 5 && Dog.b === b && G.time - Dog.petAt < .3) o.t -= 2.9224; const w = swell(o.t, 1.35, 1.7, 4.9, 5.3), q = o.t * 4.3; b.mouthPlay = Math.max(b.mouthPlay || 0, w * .8); A.roll += o.s * .20 * w * Math.sin(q); A.bend += .26 * w * Math.sin(q + .7); A.turn += .26 * w * Math.sin(q * .5) + o.s * .25 * w; A.kick = w; M.lick += .62 * w; M.tside += o.s * 1.2 * w; } },
  // so glad to see you that the whole back half goes along
  greet: { secs: 3.4, finish: 1, smile: [0, 0, .2, 1, 3, 1, 3.4, 0], grin: [0, 0, .3, .8, 3, .7, 3.4, 0], ear: [0, 0, .2, -.55, 3, -.45, 3.4, 0], cries: [[.1, 'whine'], [1.7, 'whine']], more(o, A, M, b) { const w = swell(o.t, 0, .25, 2.9, 3.35), q = o.t * 12; b.mouthPlay = w; A.bend += .50 * w * Math.sin(q); A.turn -= .30 * w * Math.sin(q - .5); A.tilt += .14 * w * Math.sin(q * .5); A.taps += .9 * w * swell(o.t % 1.5, .1, .25, .9, 1.1); A.hip -= .018 * w; A.neck += .12 * w * (1 + Math.sin(q * .5)); A.tail += .35 * w; } },
  // his feet will not hold still
  dance: { secs: 1.7, ear: [0, 0, .2, .45, 1.4, .4, 1.7, 0], brow: [0, 0, .2, .7, 1.4, .5, 1.7, 0], smile: [0, 0, .2, .9, 1.4, .9, 1.7, 0], wide: [0, 0, .2, .4, 1.4, .4, 1.7, 0], more(o, A, M, b) { const w = swell(o.t, 0, .16, 1.4, 1.65); b.mouthPlay = w; A.taps += w; A.bend += .24 * w * Math.sin(o.t * 15); A.neck -= .06 * w; } },
  // once around, after a tail he does not have
  spin: { secs: 1.5, ear: [0, 0, .2, .2, 1.2, .2, 1.5, 0], smile: [0, 0, .2, 1, 1.3, 1, 1.5, 0], more(o, A, M, b, dt) { const w = swell(o.t, 0, .22, 1.15, 1.42); b.mouthPlay = w; b.yaw += o.s * w * dt * 5.55; b.turning = o.s * 4.4 * w; A.bend += o.s * .62 * w; A.turn += o.s * .55 * w; A.hip -= .02 * w; } },
  // two snaps at the snow coming down
  snap: { secs: 1.8, hush: 1, neck: [0, 0, .3, -.34, .62, -.42, .8, -.2, 1.1, -.42, 1.35, -.2, 1.8, 0], head: [0, 0, .3, -.40, .62, -.50, .8, -.2, 1.1, -.52, 1.35, -.15, 1.8, 0], chest: [.3, 0, .55, .030, .75, 0, .95, 0, 1.12, .034, 1.35, 0], jaw: [.25, 0, .50, .72, .62, .70, .69, 0, .92, 0, 1.06, .72, 1.14, .7, 1.21, 0], ear: [0, 0, .3, .5, 1.4, .4, 1.8, 0], wide: [0, 0, .3, .8, 1.4, .6, 1.8, 0], brow: [0, 0, .3, .8, 1.4, .8, 1.8, 0], lick: [1.4, 0, 1.52, 1, 1.62, .9, 1.76, 0], cries: [[.68, 'snap'], [1.2, 'snap']] },
  // a long breath out, and his head goes down on his paws
  sigh: { secs: 2.6, hush: 1, chest: [0, 0, .8, .016, 1.1, .016, 1.9, -.006, 2.6, 0], neck: [0, 0, .8, -.05, 1.9, .06, 2.6, 0], shut: [.4, 0, 1.0, .7, 1.7, .8, 2.3, 0], jaw: [1.0, 0, 1.25, .05, 1.8, 0], ear: [0, 0, 1.1, -.2, 2.6, 0], cries: [[1.0, 'sigh']] },
  // chin on his paws. Only his eyes and his brows still follow you around
  chin: { secs: 8.5, hush: 1, low: 1, neck: [0, 0, 1.2, 1.60, 7.4, 1.60, 8.5, 0], reach: [0, 0, 1.2, .30, 7.4, .30, 8.5, 0], chest: [0, 0, 1.2, -.011, 7.4, -.011, 8.5, 0], ear: [0, 0, 1.1, .3, 7.4, .3, 8.5, 0], cries: [[.8, 'sigh']], more(o, A, M) { const p = swell(o.t, 0, .8, 7.7, 8.4); A.legs.fL = A.legs.fR = [p, -.050, 0, .285, -1.05]; const w = swell(o.t, .9, 1.4, 7.1, 7.6), q = Math.sin(o.t * 1.9 + o.s); M.ly -= .26 * w; M.lx += .16 * w * clamp(q * 3, -1, 1); M.inner += .5 * w; M.browL += w * Math.max(0, q) * 1.0; M.browR += w * Math.max(0, -q) * 1.0; M.shut += .16 * w; } },
  // running in his sleep
  dream: { secs: 3.2, more(o, A, M) { const w = swell(o.t, .1, .5, 2.6, 3.1), n = (f, p) => Math.max(0, noise(o.t * f, p)) * 1.7; for (const [L, p] of [['fL', 1], ['fR', 5], ['hL', 9], ['hR', 13]]) A.legs[L] = [w, 0, .030 * n(5, p), .040 * noise(o.t * 6, p + 3), .5 * n(7, p), 1]; A.earL += .7 * w * n(4, 21); A.earR += .7 * w * n(4, 25); M.nose += w * n(3, 31); M.browL += w * n(4, 35); M.browR += w * n(4, 37); A.jaw += .05 * w * n(5, 41); M.smile += .4 * w * n(3, 43); A.tail += .4 * w * noise(o.t * 9, 47); }, cries: [[.9, 'dream'], [2.0, 'dream']] },
  // a pup who forgot he has four feet
  tumble: { secs: 2.6, low: 1, poses: [[0, ''], [.35, 'lie'], [2.1, '']], roll: [.12, 0, .70, 1.5, 1.05, 2.9, 1.55, 4.8, 1.95, 6.2832, 2.6, 6.2832], belly: [.2, 0, .6, 1, 1.5, 1, 2.0, 0], neck: [.2, 0, .8, .6, 1.4, .6, 2.0, 0], head: [.2, 0, .8, .3, 1.4, .3, 2.0, 0], hip: [.2, 0, .8, .03, 1.4, .03, 2.0, 0], wide: [0, 0, .2, 1, 2.2, .8, 2.6, 0], ear: [0, 0, .3, .4, 2.2, .4, 2.6, 0], more(o, A) { A.kick = swell(o.t, .5, .8, 1.5, 1.9); } },
};

const Emote = {
  start(b) { b.A = { ...CALM, legs: {} }; b.M = { ...FACE }; b.mood = { ...MOOD }; b.felt = { ...MOOD }; b.doing = null; b.mouthPlay = 0; b.flick = { t: rand(1, 5), at: 9, s: 1, n: 1 }; b.whiff = { t: rand(3, 8), at: 9 }; b.browT = { t: 2, L: 0, R: 0, l: 0, r: 0 }; },
  /* Do one of the things above. o.s: which side, o.after: what to do when it is over. */
  play(b, name, o = {}) { const d = ACTS[name]; if (!d) return false; if (b.doing) this.end(b); b.doing = { name, d, t: 0, w: 1, s: o.s || pick([-1, 1]), cry: 0, after: o.after || null, held: d.poses ? b.posed : null, quiet: o.quiet }; return true; },
  /* Stop early, but softly. */
  stop(b) { if (b.doing && !b.doing.off) b.doing.off = true; },
  end(b) { const o = b.doing; b.doing = null; if (o && o.d.poses) b.strike(b.posed || ''); if (o && o.after && !o.off) o.after(); },
  cry(b, what) {
    const near = far(b.x, b.z, Sound.ear.x, Sound.ear.z) < 26; if (!near) return; const z = b.stage === 'pup' ? .5 : 1;
    if (what === 'bark') { b.barkKick = 1; Sound.bark(b.x, b.z, z, .7); } else if (what === 'boof') { b.barkKick = .5; Sound.huff(b.x, b.z, z, .8, true); } else if (what === 'whine') Sound.whine(b.x, b.z, z, .35); else if (what === 'shake') Sound.shake(b.x, b.z); else if (what === 'sniff') Sound.sniff(b.x, b.z); else if (what === 'lick') Sound.lick(b.x, b.z); else if (what === 'yawn') Sound.yawn(b.x, b.z, z); else if (what === 'sneeze') { Sound.huff(b.x, b.z, z, 1.1); FX.breath(b.x + Math.sin(b.yaw) * .5 * b.size, b.y + .5 * b.size, b.z + Math.cos(b.yaw) * .5 * b.size, b.yaw, 1); } else if (what === 'sigh') Sound.huff(b.x, b.z, z, .5); else if (what === 'snap') Sound.snap(b.x, b.z); else if (what === 'dream') Sound.dream(b.x, b.z, z);
  },

  /* Once per picture, before the body moves. Fills b.A (body) and b.M (face). */
  run(b, dt) {
    const A = b.A, M = b.M, F = b.posing ? { ...MOOD, ...b.posing } : b.felt, G_ = b.mood; for (const k in CALM) if (k !== 'legs') A[k] = 0; for (const k in A.legs) A.legs[k] = null; for (const k in FACE) M[k] = 0; b.mouthPlay = 0;
    if (!b.posing) for (const k in MOOD) F[k] += (clamp(G_[k]) - F[k]) * ease(k === 'alert' ? 10 : 3.2, dt);
    const { joy, worry, alert, plead, sleepy, cold, bliss } = F, awake = 1 - clamp(b.pose.sleep), glad = joy * (1 - worry);
    // what he feels, all the time, in small amounts
    M.brow = alert * .75 + plead * .35 + worry * .15 - sleepy * .35 - glad * .10; M.inner = Math.max(plead, worry * .9); M.smile = glad * .85 + clamp(b.mouth) * .35 - worry * .25; M.grin = glad * .55 + clamp(b.mouth - .3) * .35; M.wide = Math.max(alert * .55, worry * .85, plead * .45); M.slant = Math.max(plead, worry) * .24; M.shut = sleepy * .42 * awake + glad * .06; M.ly = -plead * .15;
    A.ear = -glad * .42 - plead * .70 - worry * .75 + alert * .55 - sleepy * .25; A.neck = plead * .07 + worry * .16; A.head = plead * .15 + worry * .05; A.tail = glad * .28 - worry * .5; A.tremble = Math.max(worry * .75, cold * .8); if (worry > .02) { let up = 1; for (const n in b.pose) up -= b.pose[n]; up = clamp(up) * worry; A.hip -= .050 * up; A.chest -= .042 * up; A.neck += .30 * up; A.head -= .10 * up; }      // scared: he makes himself small
    if (bliss > .01) { const w = bliss * (1 - clamp(b.pose.sleep)); M.shut += (.40 + .14 * Math.sin(b.t * 1.9)) * w; M.grin += .35 * w; M.smile += .3 * w; A.ear -= .25 * w; A.head -= .09 * w; A.neck -= .05 * w; A.tilt += .13 * w * Math.sin(b.t * 1.35); A.roll += .035 * w * Math.sin(b.t * 1.35); }      // he pushes his head up into the hand
    if (!b.posing) this.little(b, dt, A, M, F, awake);
    // the big one, if he is doing one
    const o = b.posing ? null : b.doing; if (o) {
      o.t += dt; o.w += ((o.off ? 0 : 1) - o.w) * ease(9, dt); const d = o.d, w = o.w;
      if (o.t >= d.secs || (o.off && w < .03)) this.end(b);
      else {
        for (const k in d) { const v = d[k]; if (!Array.isArray(v) || k === 'poses' || k === 'cries') continue; const q = track(v, o.t) * w, n = o.s < 0 && OTHER[k] ? OTHER[k] : k; if (n in A) A[n] += SIDED.has(n) ? q * o.s : q; else if (n in M) M[n] += SIDED.has(n) ? q * o.s : q; }
        if (d.more) { d.more(o, A, M, b, dt); if (w < .98) { for (const k of ['roll', 'bend', 'turn', 'tilt', 'belly', 'kick', 'taps', 'shakeH', 'shakeC', 'shakeP', 'spread']) A[k] *= w; for (const k in A.legs) if (A.legs[k]) A.legs[k][0] *= w; } }
        if (d.poses && !o.off) { let p = ''; for (const [t, n] of d.poses) if (o.t >= t) p = n; for (const n in b.poseGoal) b.poseGoal[n] = n === p ? 1 : 0; } else if (d.poses && o.off) for (const n in b.poseGoal) b.poseGoal[n] = n === b.posed ? 1 : 0;
        if (d.cries && !o.quiet && !o.off) while (o.cry < d.cries.length && o.t >= d.cries[o.cry][0]) this.cry(b, d.cries[o.cry++][1]);
        if (d.hush) b.mouth *= Math.exp(-9 * dt * (1 + w)); else if (b.mouthPlay) b.mouth = Math.max(b.mouth, b.mouth + (.70 * b.mouthPlay - b.mouth) * ease(10, dt));
      } }
    M.smile = clamp(M.smile, -.4, 1.25); M.grin = clamp(M.grin); M.wide = clamp(M.wide) * (1 - clamp(M.shut)); M.shut = clamp(M.shut); M.lick = clamp(M.lick); M.blep = clamp(M.blep); return M;
  },
  /* The things he does without thinking. */
  little(b, dt, A, M, F, awake) {
    // one ear flicks, now and then twice
    const f = b.flick; f.t -= dt; f.at += dt; if (f.t < 0) { f.t = Math.random() < .25 ? .32 : rand(2.6, 8); f.s = pick([1, -1]); f.at = 0; f.n = rand(.7, 1.2); } if (f.at < .24) A[f.s > 0 ? 'earL' : 'earR'] -= f.n * Math.sin(f.at / .24 * Math.PI);
    // an ear turns toward a sound on its own
    const e = b.browT; e.t -= dt; if (e.t < 0) { e.t = rand(.9, 3.4); e.L = Math.random() < .4 ? rand(.2, .55) : 0; e.R = Math.random() < .4 ? rand(.2, .55) : 0; e.l = rand(-.22, .22); e.r = rand(-.22, .22); } e.la = (e.la || 0) + (e.l - (e.la || 0)) * ease(5, dt); e.ra = (e.ra || 0) + (e.r - (e.ra || 0)) * ease(5, dt); e.a = (e.a || 0) + (e.L - (e.a || 0)) * ease(9, dt); e.b = (e.b || 0) + (e.R - (e.b || 0)) * ease(9, dt);
    A.earL += e.la * awake; A.earR += e.ra * awake; M.browL += e.a * awake; M.browR += e.b * awake;
    // a few quick sniffs
    const s = b.whiff, nosy = b.pose.sniff > .4 || b.speed < .2 && F.alert > .5; s.t -= dt; s.at += dt; if (s.t < 0) { s.t = nosy ? rand(.9, 1.5) : rand(4, 12); s.at = 0; s.n = rand(.5, .95); } if (s.at < s.n) { const w = swell(s.at, 0, .08, s.n - .15, s.n); M.nose += w; if (!nosy) A.head -= .04 * w; }
  },
};
