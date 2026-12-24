/* Checks that the plant care rules behave like real plants. Run with: npm test */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/data.js';
import '../js/sim.js';

const G = globalThis.Rootmates, S = G.sim, DAY = S.DAY;
const NOON = new Date(2026, 5, 1, 12).getTime();
S.rng = () => 0.99; /* no random pests or surprise cuttings unless a test asks for them */

const bestSpot = sp => ['floor1', 'shelf1', 'sill1'][sp.light.indexOf(Math.max(...sp.light))];
function garden(species, spot) {
  const s = S.newState(NOON);
  const p = S.newPlant(s, species, spot || bestSpot(G.SPECIES[species]));
  return { s, p, at: NOON };
}
/* Live for some days. care(state, plant, day) runs once a day. */
function live(g, days, care) {
  const events = [];
  for (let d = 1; d <= days; d++) {
    g.at += DAY;
    events.push(...S.advance(g.s, g.at));
    care?.(g.s, g.p, d);
  }
  return events;
}
const goodCare = (s, p) => {
  s.supplies = { food: 9, spray: 9, soil: 9 };
  S.check(s, p);
  if (!S.soil(p).ok) S.water(s, p);
  if (p.pest) S.spray(s, p);
  if (S.cramped(p) || p.rot >= 25) S.repot(s, p);
  if (p.food < 15) S.feed(s, p);
};

for (const id of Object.keys(G.SPECIES)) {
  test(`${id}: checking soil daily and watering only when dry grows a healthy plant`, () => {
    const g = garden(id), start = S.leaves(g.p);
    live(g, 30, goodCare);
    assert.ok(g.p.health > 85, `health ${g.p.health}`);
    assert.ok(g.p.rot < 6, `rot ${g.p.rot}`);
    assert.ok(S.leaves(g.p) > start + 3, `leaves ${S.leaves(g.p)}`);
    assert.ok(S.mature(g.p), `grown ${g.p.grown}`);
  });
  test(`${id}: watering every day no matter what is worse than good care`, () => {
    const g = garden(id), sp = G.SPECIES[id];
    let wrong = 0;
    const ev = live(g, 14, (s, p) => { if (S.water(s, p).over) wrong++; });
    const daily = S.dryRate(g.p, S.lightAt(g.s, g.p.spot));
    /* Thirsty plants in bright light really can take a daily drink. For all others it must lead to rot. */
    if (sp.soak - daily > sp.dry + 6) assert.ok(g.p.rot >= 25 || ev.some(e => e.type === 'collapse'), `rot ${g.p.rot}, wrong ${wrong}`);
    else assert.ok(['lily', 'alocasia', 'frydek'].includes(id), `${id} should not enjoy daily water`);
  });
  test(`${id}: never watering makes it droop and suffer, but time away is gentle`, () => {
    const g = garden(id);
    let worst = 0;
    const ev = live(g, 20, (s, p) => { worst = Math.max(worst, S.droop(p)); });
    assert.ok(worst > 0.6, `droop ${worst}`);
    assert.ok(g.p.health < 80 || ev.some(e => e.type === 'collapse'), `health ${g.p.health}`);
    const away = garden(id), had = S.leaves(away.p);
    S.advance(away.s, NOON + 30 * DAY);
    assert.ok(away.p.health >= 35, `health after a month away ${away.p.health}`);
    assert.ok(S.leaves(away.p) >= had);
  });
}

test('too little and too much water do a similar amount of harm', () => {
  const dry = garden('pothos'), wet = garden('pothos');
  live(dry, 6, () => {}); live(wet, 6, (s, p) => S.water(s, p));
  assert.ok(dry.p.health < 75, `dry ${dry.p.health}`);
  assert.ok(wet.p.health < 75, `wet ${wet.p.health}`);
});

test('one mistake with the watering can is forgiven', () => {
  const g = garden('pothos');
  g.p.moisture = 60;
  assert.equal(S.water(g.s, g.p).over, true);
  live(g, 4, goodCare);
  assert.ok(g.p.rot < 6 && g.p.health > 85);
});

test('soil dries slower in low light', () => {
  const g = garden('monstera');
  assert.ok(S.dryRate(g.p, 1) < S.dryRate(g.p, 2) && S.dryRate(g.p, 2) < S.dryRate(g.p, 3));
});

test('a rotting plant can be nursed back to health', () => {
  const g = garden('monstera');
  Object.assign(g.p, { rot: 60, health: 22, moisture: 90 });
  assert.equal(S.problems(g.s, g.p)[0].id, 'rot');
  assert.equal(S.repot(g.s, g.p).rot, true);
  const ev = live(g, 5, goodCare);
  assert.ok(ev.some(e => e.type === 'recovered'), `health ${g.p.health}`);
  assert.equal(g.s.stats.rotsaved, 1);
});

test('a neglected plant falls back to its roots instead of dying', () => {
  const g = garden('lily');
  g.p.health = 5; g.p.moisture = 0; g.p.dryH = 99;
  const ev = live(g, 1, () => {});
  assert.ok(ev.some(e => e.type === 'collapse'));
  assert.equal(S.leaves(g.p), 1);
  live(g, 10, goodCare);
  assert.ok(S.leaves(g.p) > 3);
});

test('pests need two treatments on different days', () => {
  const g = garden('alocasia');
  g.p.pest = { kind: 'mites', left: 2, day: null };
  assert.equal(S.spray(g.s, g.p).ok, true);
  assert.equal(S.spray(g.s, g.p).ok, false);
  live(g, 1, () => {});
  assert.equal(S.spray(g.s, g.p).cured, true);
  assert.equal(g.p.pest, null);
});

test('good watering does not attract gnats, soggy soil does', () => {
  S.rng = () => 0.1;
  try {
    const good = garden('pothos'), soggy = garden('pothos');
    good.s.xp = soggy.s.xp = 5000;
    live(good, 12, goodCare);
    assert.equal(good.s.stats.pestsgone, 0);
    assert.equal(good.p.pest, null);
    const ev = live(soggy, 4, (s, p) => S.water(s, p));
    assert.ok(ev.some(e => e.type === 'pest'));
    assert.equal(soggy.p.pest.kind, 'gnats');
  } finally { S.rng = () => 0.99; }
});

test('feeding a well fed, dry or sick plant is refused or punished', () => {
  const g = garden('monstera');
  g.p.food = 80;
  assert.equal(S.feed(g.s, g.p).burn, true);
  g.p.burnH = 0; g.p.health = 90; g.p.food = 5; g.p.moisture = 2;
  assert.equal(S.feed(g.s, g.p).ok, false);
  g.p.moisture = 60; g.p.health = 40;
  assert.equal(S.feed(g.s, g.p).ok, false);
});

test('cuttings root in water and need a mature, healthy parent', () => {
  const g = garden('pothos');
  assert.equal(S.cut(g.s, g.p).ok, false);
  g.p.grown = 7;
  assert.equal(S.cut(g.s, g.p).ok, true);
  assert.equal(S.cut(g.s, g.p).ok, false, 'only one jar');
  const ev = live(g, 3, goodCare);
  assert.ok(ev.some(e => e.type === 'rooted'));
});

test('streaks count up, rain checks cover a gap, and a miss trims the streak instead of wiping it', () => {
  const g = garden('snake');
  const round = (s, p) => { S.check(s, p); S.finishRound(s); };
  round(g.s, g.p);
  live(g, 5, round);
  assert.equal(g.s.streak.count, 6);
  live(g, 1, () => {});
  let ev = live(g, 1, round);
  assert.ok(ev.some(e => e.type === 'streaksaved'));
  assert.equal(g.s.streak.count, 7);
  assert.equal(g.s.rain, 1, 'the seventh day earns a rain check back');
  g.s.rain = 0;
  live(g, 1, () => {});
  ev = live(g, 1, round);
  assert.deepEqual(ev.find(e => e.type === 'streakcut'), { type: 'streakcut', from: 7, to: 3 });
  assert.equal(g.s.streak.count, 4);
  assert.equal(g.s.streak.best, 7);
});

test('the daily round only pays once', () => {
  const g = garden('pothos');
  S.check(g.s, g.p);
  assert.ok(S.finishRound(g.s));
  assert.equal(S.finishRound(g.s), null);
  assert.equal(S.check(g.s, g.p).coins, 0);
});

test('levels need more xp each time', () => {
  assert.equal(S.level(0), 1);
  assert.equal(S.level(39), 1);
  assert.equal(S.level(40), 2);
  assert.deepEqual(S.levelInto(45), { level: 2, into: 5, need: 95 });
});

test('every quiz question has three answers and a reason', () => {
  for (const q of G.QUIZ) assert.ok(q.a.length === 3 && q.why);
});
