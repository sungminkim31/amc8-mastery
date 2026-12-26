import type { DifficultyBand, PillarMeta, TopicId, TopicMeta } from '../types/amc8';

export const PILLARS: PillarMeta[] = [
  {
    id: 'number-theory',
    name: 'Number Theory & Arithmetic',
    shortName: 'Number Theory',
    description: 'Primes, divisibility, GCD/LCM, modular cycles, and proportional reasoning.',
    accentColor: '#2563EB',
    accentBg: '#EFF6FF',
    examShare: '~25% of AMC 8',
  },
  {
    id: 'algebra',
    name: 'Algebra & Word Problems',
    shortName: 'Algebra',
    description: 'Equations, rate-time-distance, arithmetic series, averages, and logical deduction.',
    accentColor: '#D97706',
    accentBg: '#FFFBEB',
    examShare: '~25% of AMC 8',
  },
  {
    id: 'counting',
    name: 'Counting & Probability',
    shortName: 'Counting & Prob',
    description: 'Systematic & complementary counting, combinations, Venn diagrams, and probability.',
    accentColor: '#059669',
    accentBg: '#ECFDF5',
    examShare: '~25% of AMC 8',
  },
  {
    id: 'geometry',
    name: 'Geometry & Spatial Reasoning',
    shortName: 'Geometry',
    description: 'Polygons, Pythagorean triples, similarity, shaded areas, 3D solids, and coordinates.',
    accentColor: '#E11D48',
    accentBg: '#FFF1F2',
    examShare: '~25% of AMC 8',
  },
];

export const TOPICS: TopicMeta[] = [
  // Number Theory
  {
    id: 'nt-primes',
    pillarId: 'number-theory',
    name: 'Primes & Divisors',
    shortDesc: 'Prime factorization, divisor counts, perfect squares, and factorial zeros.',
    keySkills: ['Factor counting', 'Even exponents', 'Legendre’s formula'],
  },
  {
    id: 'nt-gcd-lcm',
    pillarId: 'number-theory',
    name: 'GCD & LCM',
    shortDesc: 'Repeating cycles, product identity, and shared-remainder problems.',
    keySkills: ['Cycle sync', 'ab = gcd × lcm', 'Remainder shifts'],
  },
  {
    id: 'nt-modular',
    pillarId: 'number-theory',
    name: 'Remainders & Mod Cycles',
    shortDesc: 'Divisibility rules, units-digit patterns, and modular arithmetic.',
    keySkills: ['Digit sum mod 9', 'Power cycles', 'Mod reduction'],
  },
  {
    id: 'nt-ratios',
    pillarId: 'number-theory',
    name: 'Ratios, Percents & Mixtures',
    shortDesc: 'Proportional parts, successive percent changes, and weighted averages.',
    keySkills: ['Part-whole ratios', 'Percent multipliers', 'Weighted mixtures'],
  },

  // Algebra
  {
    id: 'alg-equations',
    pillarId: 'algebra',
    name: 'Equations & Identities',
    shortDesc: 'Consecutive integers, 2-variable systems, and symmetric identities.',
    keySkills: ['Middle-term centering', 'Substitution trick', '(x+y)² identity'],
  },
  {
    id: 'alg-rates',
    pillarId: 'algebra',
    name: 'Rates, Speed & Work',
    shortDesc: 'Relative motion, round-trip harmonic mean, and combined work rates.',
    keySkills: ['Closing speed', '2v₁v₂/(v₁+v₂)', 'Reciprocal rates'],
  },
  {
    id: 'alg-sequences',
    pillarId: 'algebra',
    name: 'Sequences & Series',
    shortDesc: 'Arithmetic progressions, Gauss sums, and telescoping fractions.',
    keySkills: ['Fencepost counting', 'Gauss pairing', 'Telescoping sums'],
  },
  {
    id: 'alg-logic',
    pillarId: 'algebra',
    name: 'Averages & Logic',
    shortDesc: 'Weighted test averages, working backwards, and Pigeonhole Principle.',
    keySkills: ['Total = Avg × Count', 'Reverse ops', 'Worst-case + 1'],
  },

  // Counting & Probability
  {
    id: 'cnt-basics',
    pillarId: 'counting',
    name: 'Counting Principles',
    shortDesc: 'Multiplication rule, slot-filling with restrictions, and complementary counting.',
    keySkills: ['Slot method', 'Distinct digits', 'Total − None'],
  },
  {
    id: 'cnt-combos',
    pillarId: 'counting',
    name: 'Combinations & Grid Paths',
    shortDesc: 'Handshakes, unordered committees, and lattice shortest-path counting.',
    keySkills: ['nCr formula', 'Order vs. unordered', 'Lattice paths'],
  },
  {
    id: 'cnt-venn',
    pillarId: 'counting',
    name: 'Venn & Inclusion-Exclusion',
    shortDesc: 'Overlapping sets, outside regions, and counting multiples.',
    keySkills: ['Center-first Venn', 'PIE formula', 'LCM overlap'],
  },
  {
    id: 'cnt-probability',
    pillarId: 'counting',
    name: 'Probability',
    shortDesc: 'Dice sums, draws without replacement, and complementary probability.',
    keySkills: ['Sample space', 'Sequential draws', '1 − P(none)'],
  },

  // Geometry
  {
    id: 'geo-angles',
    pillarId: 'geometry',
    name: 'Angles & Polygons',
    shortDesc: 'Interior/exterior polygon angles and analog clock-hand geometry.',
    keySkills: ['360°/n exterior', 'Reverse side count', '|30H − 5.5M|'],
  },
  {
    id: 'geo-triangles',
    pillarId: 'geometry',
    name: 'Triangles & Similarity',
    shortDesc: 'Pythagorean triples, similar triangle ratios, and triangle inequality.',
    keySkills: ['Golden triples', 'Scale factors', '2a − 1 rule'],
  },
  {
    id: 'geo-area-circles',
    pillarId: 'geometry',
    name: 'Areas & Circles',
    shortDesc: 'Circular sectors, inscribed shaded regions, and area scaling.',
    keySkills: ['Sector fraction', 'Whole − unshaded', 'k² area scaling'],
  },
  {
    id: 'geo-3d-coords',
    pillarId: 'geometry',
    name: '3D Solids & Coordinates',
    shortDesc: 'Prism surface area, coordinate triangles, and painted cubes.',
    keySkills: ['2(lw+wh+lh)', 'Grid base × height', 'Painted cube faces'],
  },
];

export const BAND_META: Record<
  DifficultyBand,
  { label: string; range: string; xp: number; targetSec: number }
> = {
  1: { label: 'Foundation', range: 'AMC #1–10', xp: 15, targetSec: 60 },
  2: { label: 'Intermediate', range: 'AMC #11–18', xp: 25, targetSec: 95 },
  3: { label: 'Challenge', range: 'AMC #19–25', xp: 40, targetSec: 135 },
};

export function getTopicMeta(topicId: TopicId): TopicMeta {
  const found = TOPICS.find((t) => t.id === topicId);
  if (!found) throw new Error(`Unknown topicId: ${topicId}`);
  return found;
}

export function getPillarMeta(pillarId: string): PillarMeta {
  const found = PILLARS.find((p) => p.id === pillarId);
  if (!found) throw new Error(`Unknown pillarId: ${pillarId}`);
  return found;
}

export interface BadgeDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
}

export const BADGES: BadgeDef[] = [
  { id: 'first-solve', name: 'First Spark', desc: 'Solve your first AMC 8 problem', icon: '⚡' },
  { id: 'diagnostic-done', name: 'Mapped Out', desc: 'Complete the 12-question diagnostic', icon: '🧭' },
  { id: 'streak-3', name: '3-Day Streak', desc: 'Practice 3 days in a row', icon: '🔥' },
  { id: 'streak-7', name: 'Math Club Regular', desc: 'Reach a 7-day practice streak', icon: '🏆' },
  { id: 'daily-ace', name: 'Daily Finisher', desc: 'Complete a Daily 5 Challenge', icon: '☀️' },
  { id: 'mistake-slayer', name: 'Mistake Slayer', desc: 'Master a missed problem in the Mistake Notebook', icon: '🛡️' },
  { id: 'honor-roll', name: 'Honor Roll Pace', desc: 'Score 60%+ on a timed Mock Exam', icon: '🥉' },
  { id: 'dhr-pace', name: 'Distinguished Pace', desc: 'Score 80%+ on a timed Mock Exam', icon: '🥇' },
  { id: 'lesson-scholar', name: 'Concept Builder', desc: 'Complete 4 concept mini-lessons', icon: '📘' },
  { id: 'century-club', name: 'Century Club', desc: 'Solve 100 AMC 8 problems total', icon: '💯' },
];
