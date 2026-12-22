// Neon Drift Kart GP — core racing rules.
//
// The playable page (index.html) renders the first-person cockpit and
// the pseudo-3D track; this module holds the rules that decide a race
// as plain, testable functions: the six track sections, the item
// table, drift charging, nitro, lap counting, live ranking and the
// final score. Keeping the rules separate from the artwork means the
// whole race logic can be exercised headlessly under Node.

export const LAPS = 3;
export const RACERS = 6;

// Six sections rotate around one lap. `curve` is the bend strength the
// renderer sweeps across the screen; `grade` is the slope that speeds
// the kart up downhill and slows it uphill; `grip` scales how hard a
// fast, non-drifting kart gets thrown wide in a bend.
export const SECTIONS = [
  { id: 'avenue', name: 'Neon Avenue', curve: 0.6, grade: 0, grip: 1 },
  { id: 'bridge', name: 'Rainbow Sea Bridge', curve: 1.1, grade: 0.02, grip: 0.95 },
  { id: 'mountain', name: 'Mountain Climb', curve: 1.5, grade: 0.09, grip: 0.9 },
  { id: 'tunnel', name: 'Neon Tunnel', curve: 1.2, grade: -0.03, grip: 1 },
  { id: 'beach', name: 'Beach Boardwalk', curve: 0.9, grade: 0, grip: 0.85 },
  { id: 'night', name: 'Neon Night Road', curve: 1.35, grade: -0.05, grip: 0.95 },
];

export function sectionAt(progress) {
  const wrapped = ((progress % 1) + 1) % 1;
  return SECTIONS[Math.floor(wrapped * SECTIONS.length) % SECTIONS.length];
}

// Items rolled from a ? box. Weights favour the comeback items for
// racers at the back: `behind` multiplies the weight by place.
export const ITEMS = [
  { id: 'mushroom', name: 'Mushroom Boost', weight: 30, behind: 1.4 },
  { id: 'nitro', name: 'Full Nitro', weight: 20, behind: 1.2 },
  { id: 'star', name: 'Invincible Star', weight: 10, behind: 2.2 },
  { id: 'shell', name: 'Homing Shell', weight: 18, behind: 1.1 },
  { id: 'banana', name: 'Banana Peel', weight: 14, behind: 0.6 },
  { id: 'shield', name: 'Shield', weight: 8, behind: 0.8 },
];

export function rollItem(place, rand = Math.random) {
  const back = Math.max(0, place - 1) / (RACERS - 1);
  const table = ITEMS.map((item) => ({
    item,
    weight: item.weight * (1 + back * (item.behind - 1)),
  }));
  const total = table.reduce((sum, row) => sum + row.weight, 0);
  let pick = rand() * total;
  for (const row of table) {
    pick -= row.weight;
    if (pick <= 0) return row.item;
  }
  return table[table.length - 1].item;
}

// Drift: holding a slide charges boost; releasing pays it back as a
// burst plus score. A slide shorter than the minimum earns nothing,
// so tapping drift in a straight line cannot farm boost.
export const DRIFT_MIN_SECONDS = 0.45;
export const DRIFT_FULL_SECONDS = 1.6;

export function driftReward(slideSeconds) {
  if (slideSeconds < DRIFT_MIN_SECONDS) return { boost: 0, score: 0 };
  const charge = Math.min(1, slideSeconds / DRIFT_FULL_SECONDS);
  return { boost: 0.6 + charge * 1.1, score: Math.round(60 + charge * 90) };
}

// Nitro is a 0..1 tank. Coins and drift charge fill it; firing drains
// it and adds top speed while any remains.
export function addNitro(tank, amount) {
  return Math.max(0, Math.min(1, tank + amount));
}

export function nitroSpeedBonus(tank, firing) {
  return firing && tank > 0 ? 42 : 0;
}

// A racer's race distance is laps completed plus progress in the lap.
// Ranking is by that single number, finished racers first by time.
export function raceDistance(racer, trackLength) {
  return racer.lap * trackLength + racer.dist;
}

export function rankRacers(racers, trackLength) {
  return [...racers].sort((a, b) => {
    if (a.finished && b.finished) return a.finishT - b.finishT;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return raceDistance(b, trackLength) - raceDistance(a, trackLength);
  });
}

export function currentLap(dist, trackLength) {
  return Math.min(LAPS, Math.floor(dist / trackLength) + 1);
}

export function isFinished(dist, trackLength) {
  return dist >= trackLength * LAPS;
}

// Final score: place pays most, then coins, drift score and a bonus
// for the best lap. Grades mirror the podium screen.
export function finalScore({ place, coins, driftScore, bestLap }) {
  const placePoints = [1000, 800, 650, 500, 380, 280][place - 1] ?? 200;
  const lapBonus = bestLap ? Math.max(0, Math.round((34 - bestLap) * 20)) : 0;
  return placePoints + coins * 25 + driftScore + lapBonus;
}

// Rubber-banding keeps the pack honest: rivals far behind the player
// gain a little pace, rivals far ahead ease off, so a race stays
// contested without ever feeling scripted. The bonus is capped both
// ways and fades to zero inside the dead zone around the player.
export function rubberBandBonus(gapSeconds) {
  const deadZone = 1.2;
  if (Math.abs(gapSeconds) <= deadZone) return 0;
  const beyond = Math.abs(gapSeconds) - deadZone;
  const magnitude = Math.min(9, beyond * 1.6);
  return gapSeconds > 0 ? magnitude : -magnitude * 0.7;
}

export function gradeFor(score) {
  if (score >= 1600) return 'S';
  if (score >= 1250) return 'A';
  if (score >= 900) return 'B';
  return 'C';
}
