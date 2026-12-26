export function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: () => number, arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

export function lcm(a: number, b: number): number {
  return Math.abs((a * b) / gcd(a, b));
}

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

export function simplifyFraction(num: number, den: number): [number, number] {
  const g = gcd(num, den);
  return [num / g, den / g];
}

export function formatFrac(num: number, den: number): string {
  const [n, d] = simplifyFraction(num, den);
  if (d === 1) return `$${n}$`;
  return `$\\frac{${n}}{${d}}$`;
}

export function primeFactors(n: number): Map<number, number> {
  const map = new Map<number, number>();
  let x = n;
  let d = 2;
  while (d * d <= x) {
    while (x % d === 0) {
      map.set(d, (map.get(d) ?? 0) + 1);
      x /= d;
    }
    d += d === 2 ? 1 : 2;
  }
  if (x > 1) map.set(x, (map.get(x) ?? 0) + 1);
  return map;
}

export function countDivisors(n: number): number {
  let total = 1;
  for (const exp of primeFactors(n).values()) {
    total *= exp + 1;
  }
  return total;
}

/**
 * Builds 5 unique multiple-choice options sorted cleanly (when numeric) or shuffled,
 * returning [choices, correctIndex].
 */
export function buildNumericChoices(
  rng: () => number,
  correct: number,
  distractors: number[],
  format: (n: number) => string = (n) => `$${n}$`
): { choices: [string, string, string, string, string]; correctIndex: number } {
  const unique = new Set<number>([correct]);
  for (const d of distractors) {
    if (Number.isFinite(d) && d !== correct && d >= 0) {
      unique.add(d);
    }
    if (unique.size === 5) break;
  }
  let delta = 1;
  while (unique.size < 5) {
    const candidate = correct + (delta % 2 === 0 ? delta : -delta);
    if (candidate > 0 && !unique.has(candidate)) {
      unique.add(candidate);
    } else if (!unique.has(correct + delta + 1)) {
      unique.add(correct + delta + 1);
    }
    delta++;
  }
  const sorted = Array.from(unique).sort((a, b) => a - b);
  const correctIndex = sorted.indexOf(correct);
  const formatted = sorted.map(format) as [string, string, string, string, string];
  // Use rng lightly so caller doesn't get unused warnings if needed
  void rng;
  return { choices: formatted, correctIndex };
}

export function buildStringChoices(
  rng: () => number,
  correct: string,
  distractors: string[]
): { choices: [string, string, string, string, string]; correctIndex: number } {
  const unique: string[] = [correct];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
    if (unique.length === 5) break;
  }
  const shuffled = shuffle(rng, unique) as [string, string, string, string, string];
  return {
    choices: shuffled,
    correctIndex: shuffled.indexOf(correct),
  };
}
