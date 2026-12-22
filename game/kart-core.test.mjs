// Headless checks for the Neon Drift Kart GP rules in kart-core.js.
// Run: node game/kart-core.test.mjs
import assert from 'node:assert/strict';
import {
  LAPS,
  SECTIONS,
  sectionAt,
  rollItem,
  driftReward,
  addNitro,
  nitroSpeedBonus,
  rankRacers,
  currentLap,
  isFinished,
  finalScore,
  gradeFor,
  rubberBandBonus,
} from './kart-core.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check('six sections cover the whole lap in order', () => {
  assert.equal(SECTIONS.length, 6);
  assert.equal(sectionAt(0).id, 'avenue');
  assert.equal(sectionAt(0.2).id, 'bridge');
  assert.equal(sectionAt(0.5).id, 'tunnel');
  assert.equal(sectionAt(0.99).id, 'night');
  assert.equal(sectionAt(1).id, 'avenue');
  assert.equal(sectionAt(-0.1).id, 'night');
});

check('mountain section climbs, night road descends', () => {
  const mountain = SECTIONS.find((s) => s.id === 'mountain');
  const night = SECTIONS.find((s) => s.id === 'night');
  assert.ok(mountain.grade > 0);
  assert.ok(night.grade < 0);
  assert.ok(mountain.curve > SECTIONS[0].curve);
});

check('item roll is weighted and favours comeback items at the back', () => {
  assert.equal(rollItem(1, () => 0).id, 'mushroom');
  const counts = {};
  let seed = 42;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 4000; i += 1) {
    const id = rollItem(6, rand).id;
    counts[id] = (counts[id] ?? 0) + 1;
  }
  assert.ok(counts.star > counts.shield, 'star should out-roll shield in last place');
  assert.ok(counts.mushroom > 0 && counts.banana > 0);
});

check('short drift earns nothing, long drift pays boost and score', () => {
  assert.deepEqual(driftReward(0.2), { boost: 0, score: 0 });
  const mid = driftReward(0.9);
  assert.ok(mid.boost > 0.6 && mid.score >= 60);
  const full = driftReward(3);
  assert.equal(full.score, 150);
  assert.ok(full.boost > mid.boost);
});

check('nitro tank clamps and only boosts while firing with fuel', () => {
  assert.equal(addNitro(0.9, 0.5), 1);
  assert.equal(addNitro(0.1, -0.5), 0);
  assert.equal(nitroSpeedBonus(0.5, true), 42);
  assert.equal(nitroSpeedBonus(0, true), 0);
  assert.equal(nitroSpeedBonus(0.5, false), 0);
});

check('ranking puts finishers first, then race distance', () => {
  const track = 1000;
  const racers = [
    { name: 'slow', lap: 1, dist: 100, finished: false },
    { name: 'winner', lap: 3, dist: 0, finished: true, finishT: 80 },
    { name: 'leader', lap: 2, dist: 900, finished: false },
    { name: 'second', lap: 3, dist: 0, finished: true, finishT: 84 },
  ];
  assert.deepEqual(
    rankRacers(racers, track).map((r) => r.name),
    ['winner', 'second', 'leader', 'slow'],
  );
});

check('lap counter and finish line agree over three laps', () => {
  const track = 1000;
  assert.equal(currentLap(0, track), 1);
  assert.equal(currentLap(1500, track), 2);
  assert.equal(currentLap(2999, track), 3);
  assert.equal(currentLap(9999, track), LAPS);
  assert.equal(isFinished(2999, track), false);
  assert.equal(isFinished(3000, track), true);
});

check('score rewards place, coins, drift and a fast best lap', () => {
  const win = finalScore({ place: 1, coins: 8, driftScore: 450, bestLap: 25.1 });
  const last = finalScore({ place: 6, coins: 1, driftScore: 60, bestLap: 33 });
  assert.ok(win > last);
  assert.equal(gradeFor(win), 'S');
  assert.equal(gradeFor(100), 'C');
});

check('rubber band helps trailing rivals and eases leaders, capped', () => {
  assert.equal(rubberBandBonus(0.5), 0);
  assert.ok(rubberBandBonus(4) > 0);
  assert.ok(rubberBandBonus(-4) < 0);
  assert.equal(rubberBandBonus(60), 9);
  assert.ok(Math.abs(rubberBandBonus(-60)) < 9);
});

console.log(`\n${passed} checks passed`);
