// A tiny deterministic random generator (mulberry32), so a screenshot staged from a
// seed always shows the same plaza, the same customers and the same numbers.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from a list with the given random source. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

/** An integer in [min, max] from the given random source. */
export function intBetween(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
