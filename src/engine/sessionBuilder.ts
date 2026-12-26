import type { DifficultyBand, Problem, TopicId } from '../types/amc8';
import { TOPICS } from '../data/curriculum';
import { createRng, hashString, shuffle } from './mathUtils';
import { generateNumberTheoryProblem } from './generators/numberTheory';
import { generateAlgebraProblem } from './generators/algebra';
import { generateCountingProblem } from './generators/counting';
import { generateGeometryProblem } from './generators/geometry';

export function generateProblem(
  topicId: TopicId,
  band: DifficultyBand,
  seed: number
): Problem {
  const rng = createRng(seed);
  const seedTag = seed.toString(36);
  if (topicId.startsWith('nt-')) {
    return generateNumberTheoryProblem(topicId, band, rng, seedTag);
  }
  if (topicId.startsWith('alg-')) {
    return generateAlgebraProblem(topicId, band, rng, seedTag);
  }
  if (topicId.startsWith('cnt-')) {
    return generateCountingProblem(topicId, band, rng, seedTag);
  }
  return generateGeometryProblem(topicId, band, rng, seedTag);
}

/**
 * Generates a fresh non-duplicate set of problems for a single topic drill.
 */
export function buildTopicDrill(
  topicId: TopicId,
  startBand: DifficultyBand,
  count = 6
): Problem[] {
  const baseSeed = Date.now() ^ hashString(`${topicId}-${Math.random()}`);
  const problems: Problem[] = [];
  const seenPrompts = new Set<string>();
  let attempt = 0;

  while (problems.length < count && attempt < count * 12) {
    // Gently step up difficulty during the drill if starting at Band 1 or 2
    const band: DifficultyBand =
      problems.length < 3
        ? startBand
        : startBand < 3
          ? ((startBand + 1) as DifficultyBand)
          : 3;
    const p = generateProblem(topicId, band, baseSeed + attempt * 7919);
    attempt++;
    if (!seenPrompts.has(p.prompt)) {
      seenPrompts.add(p.prompt);
      problems.push(p);
    }
  }
  return problems;
}

/**
 * 12-question diagnostic: 3 questions per pillar (1 Foundation, 1 Intermediate, 1 Challenge).
 */
export function buildDiagnosticSet(): Problem[] {
  const baseSeed = Date.now() ^ 0x51a7c3;
  const pillarGroups: TopicId[][] = [
    ['nt-primes', 'nt-gcd-lcm', 'nt-modular', 'nt-ratios'],
    ['alg-equations', 'alg-rates', 'alg-sequences', 'alg-logic'],
    ['cnt-basics', 'cnt-combos', 'cnt-venn', 'cnt-probability'],
    ['geo-angles', 'geo-triangles', 'geo-area-circles', 'geo-3d-coords'],
  ];
  const rng = createRng(baseSeed);
  const items: Problem[] = [];

  pillarGroups.forEach((topics, pIdx) => {
    const picked = shuffle(rng, topics).slice(0, 3);
    const bands: DifficultyBand[] = [1, 2, 3];
    picked.forEach((topicId, bIdx) => {
      items.push(
        generateProblem(topicId, bands[bIdx], baseSeed + pIdx * 1009 + bIdx * 317)
      );
    });
  });

  // Order by difficulty band so the student warms up smoothly (4 Band 1, 4 Band 2, 4 Band 3)
  return items.sort((a, b) => a.band - b.band);
}

/**
 * Deterministic Daily 5 Challenge seeded by YYYY-MM-DD so everyone gets the same daily set.
 */
export function buildDailyChallenge(dateKey: string): Problem[] {
  const seed = hashString(`amc8-daily-${dateKey}`);
  const rng = createRng(seed);
  const pickedTopics = shuffle(rng, TOPICS.map((t) => t.id)).slice(0, 5);
  const bands: DifficultyBand[] = [1, 1, 2, 2, 3];
  return pickedTopics.map((topicId, idx) =>
    generateProblem(topicId, bands[idx], seed + idx * 4999)
  );
}

/**
 * Builds a realistic Full Mock (25 Q: 10 Band 1, 8 Band 2, 7 Band 3)
 * or Half Mock (12 Q: 5 Band 1, 4 Band 2, 3 Band 3), balanced across all 4 pillars.
 */
export function buildMockExam(mode: 'full' | 'half'): Problem[] {
  const baseSeed = Date.now() ^ hashString(`mock-${mode}-${Math.random()}`);
  const rng = createRng(baseSeed);
  const allTopics = TOPICS.map((t) => t.id);

  const bandCounts: [DifficultyBand, number][] =
    mode === 'full'
      ? [
          [1, 10],
          [2, 8],
          [3, 7],
        ]
      : [
          [1, 5],
          [2, 4],
          [3, 3],
        ];

  const problems: Problem[] = [];
  const seenPrompts = new Set<string>();
  let salt = 1;

  for (const [band, needed] of bandCounts) {
    const topicPool = shuffle(rng, allTopics);
    let idx = 0;
    let added = 0;
    while (added < needed && salt < 500) {
      const topicId = topicPool[idx % topicPool.length];
      idx++;
      const p = generateProblem(topicId, band, baseSeed + salt * 6151);
      salt++;
      if (!seenPrompts.has(p.prompt)) {
        seenPrompts.add(p.prompt);
        problems.push(p);
        added++;
      }
    }
  }

  return problems;
}
