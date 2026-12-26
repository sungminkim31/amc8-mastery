import type { DifficultyBand, Problem, TopicId } from '../../types/amc8';
import { buildNumericChoices, pick, randInt } from '../mathUtils';

export function generateAlgebraProblem(
  topicId: TopicId,
  band: DifficultyBand,
  rng: () => number,
  seedTag: string
): Problem {
  const id = `${topicId}-b${band}-${seedTag}`;

  if (topicId === 'alg-equations') {
    if (band === 1) {
      // Consecutive integers sum
      const count = pick(rng, [3, 5, 7]);
      const mid = randInt(rng, 11, 29);
      const sum = count * mid;
      const ans = mid + (count - 1) / 2;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        mid,
        mid - (count - 1) / 2,
        ans + 1,
        ans + 2,
      ]);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `The sum of $${count}$ consecutive integers is $${sum}$. What is the largest of these integers?`,
        choices,
        correctIndex,
        hints: [
          `For an odd number of consecutive integers, the average equals the middle integer!`,
          `Find the middle integer by computing $${sum} \\div ${count} = ${mid}$, then step up to the largest.`,
        ],
        solution: `The middle integer is $\\frac{${sum}}{${count}} = ${mid}$. Since there are $${(count - 1) / 2}$ integers above the middle, the largest integer is $${mid} + ${(count - 1) / 2} = ${ans}$.`,
        amcTip: 'Center consecutive integers around the middle term $m$: $(m-2)+(m-1)+m+(m+1)+(m+2) = 5m$.',
      };
    }
    if (band === 2) {
      // Two-variable system (sum and weighted sum, e.g. coins or tickets)
      const x = randInt(rng, 6, 16);
      const y = randInt(rng, 5, 15);
      const totalItems = x + y;
      const totalVal = 5 * x + 10 * y;
      const { choices, correctIndex } = buildNumericChoices(rng, y, [
        x,
        y + 2,
        Math.max(1, y - 2),
        Math.floor(totalVal / 10),
      ]);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `A jar contains $${totalItems}$ coins consisting only of nickels ($5$¢) and dimes ($10$¢). The total value of the coins is $${totalVal}$ cents. How many dimes are in the jar?`,
        choices,
        correctIndex,
        hints: [
          `Try the "pretend all coins are nickels" trick! What would their total value be?`,
          `If all $${totalItems}$ coins were nickels, they'd be worth $${5 * totalItems}$¢. Each dime adds $5$¢ extra.`,
        ],
        solution: `If all $${totalItems}$ coins were nickels, the value would be $5 \\times ${totalItems} = ${5 * totalItems}$¢. The extra value is $${totalVal} - ${5 * totalItems} = ${totalVal - 5 * totalItems}$¢. Since swapping one nickel for a dime adds $5$¢, there are $\\frac{${totalVal - 5 * totalItems}}{5} = ${y}$ dimes.`,
        amcTip: 'The "assume all are the smaller type" trick solves 2-variable chicken-and-rabbit / coin problems in 10 seconds without algebra.',
      };
    }
    // Band 3: Symmetric system / algebraic identity (a+b and ab -> a^2 + b^2)
    const a = randInt(rng, 3, 9);
    const b = randInt(rng, 2, 8);
    const s = a + b;
    const p = a * b;
    const ans = a * a + b * b;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      s * s,
      s * s - p,
      s * s + 2 * p,
      ans + 4,
    ]);
    return {
      id,
      topicId,
      pillarId: 'algebra',
      band,
      prompt: `Suppose two numbers $x$ and $y$ satisfy $x + y = ${s}$ and $xy = ${p}$. What is the value of $x^2 + y^2$?`,
      choices,
      correctIndex,
      hints: [
        `You don't need to solve for $x$ and $y$ individually! Try squaring $(x + y)$.`,
        `Expand $(x + y)^2 = x^2 + 2xy + y^2$, then subtract $2xy$.`,
      ],
      solution: `Squaring $x + y = ${s}$ gives $x^2 + 2xy + y^2 = ${s * s}$. Subtracting $2xy = 2(${p}) = ${2 * p}$ yields $x^2 + y^2 = ${s * s} - ${2 * p} = ${ans}$.`,
      amcTip: 'Keep $(x+y)^2 - 2xy = x^2 + y^2$ in your toolkit — AMC 8 loves symmetric expressions where you never find $x$ or $y$.',
    };
  }

  if (topicId === 'alg-rates') {
    if (band === 1) {
      // Closing distance (two travelers moving toward each other)
      const v1 = pick(rng, [4, 5, 6, 8, 10]);
      const v2 = pick(rng, [6, 7, 8, 10, 12]);
      const t = randInt(rng, 2, 5);
      const dist = (v1 + v2) * t;
      const { choices, correctIndex } = buildNumericChoices(rng, t, [
        t + 1,
        t + 2,
        Math.max(1, t - 1),
        t * 2,
      ], (n) => `$${n}$ hours`);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `Two cyclists start $${dist}$ miles apart and ride directly toward each other on the same straight path. One rides at $${v1}$ mph and the other rides at $${v2}$ mph. After how many hours will they meet?`,
        choices,
        correctIndex,
        hints: [
          `How fast is the distance between them shrinking each hour?`,
          `Add their speeds to get the combined closing speed: $${v1} + ${v2} = ${v1 + v2}$ mph.`,
        ],
        solution: `Together they close the gap at $${v1} + ${v2} = ${v1 + v2}$ mph. Time to meet is $\\frac{${dist}}{${v1 + v2}} = ${t}$ hours.`,
        amcTip: 'Moving toward each other $\\to$ ADD speeds. Chasing in the same direction $\\to$ SUBTRACT speeds.',
      };
    }
    if (band === 2) {
      // Harmonic mean average speed (round trip)
      const pairs: [number, number, number][] = [
        [20, 30, 24],
        [30, 60, 40],
        [12, 24, 16],
        [15, 30, 20],
        [40, 60, 48],
        [10, 15, 12],
        [20, 60, 30],
      ];
      const [v1, v2, ans] = pick(rng, pairs);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        (v1 + v2) / 2,
        ans - 2,
        ans + 2,
        ans + 4,
      ], (n) => `$${n}$ mph`);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `A car drives uphill to a mountain overlook at $${v1}$ mph and returns along the exact same road downhill at $${v2}$ mph. What is the car's average speed for the entire round trip?`,
        choices,
        correctIndex,
        hints: [
          `Careful! Average speed is NOT $\\frac{${v1}+${v2}}{2}$ because the car spends more time going uphill.`,
          `Pick a convenient one-way distance (like $\\operatorname{lcm}(${v1}, ${v2}) = ${v1 * v2 / 10}$ or simply use $\\frac{2v_1v_2}{v_1+v_2}$).`,
        ],
        solution: `For equal distances at speeds $v_1$ and $v_2$, average speed is the harmonic mean: $\\frac{2 \\cdot ${v1} \\cdot ${v2}}{${v1} + ${v2}} = \\frac{${2 * v1 * v2}}{${v1 + v2}} = ${ans}$ mph.`,
        amcTip: 'Round-trip average speed is ALWAYS $\\frac{2v_1v_2}{v_1+v_2}$, which is always strictly less than the plain average!',
      };
    }
    // Band 3: Combined work rate
    const pairs: [number, number, number][] = [
      [6, 3, 2],
      [12, 4, 3],
      [10, 15, 6],
      [12, 6, 4],
      [20, 30, 12],
      [15, 30, 10],
      [24, 8, 6],
    ];
    const [a, b, ans] = pick(rng, pairs);
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      Math.round((a + b) / 2),
      ans + 1,
      ans + 2,
      Math.max(1, ans - 1),
    ], (n) => `$${n}$ hours`);
    return {
      id,
      topicId,
      pillarId: 'algebra',
      band,
      prompt: `Pipe A alone can fill a swimming pool in $${a}$ hours, and Pipe B alone can fill the same pool in $${b}$ hours. Working together at their constant rates, how many hours will it take both pipes to fill the pool?`,
      choices,
      correctIndex,
      hints: [
        `Don't average the times! Instead, add how much of the pool each pipe fills in $1$ hour.`,
        `In $1$ hour they fill $\\frac{1}{${a}} + \\frac{1}{${b}}$ of the pool together. Take the reciprocal!`,
      ],
      solution: `Pipe A fills $\\frac{1}{${a}}$ pool/hr and Pipe B fills $\\frac{1}{${b}}$ pool/hr. Together their rate is $\\frac{1}{${a}} + \\frac{1}{${b}} = \\frac{${a + b}}{${a * b}} = \\frac{1}{${ans}}$ pool/hr, so it takes $${ans}$ hours.`,
      amcTip: 'For two workers/pipes together, the combined time is $\\frac{ab}{a+b}$ — fast and foolproof.',
    };
  }

  if (topicId === 'alg-sequences') {
    if (band === 1) {
      // Nth term of arithmetic sequence
      const a1 = randInt(rng, 3, 12);
      const d = randInt(rng, 3, 7);
      const n = randInt(rng, 12, 22);
      const ans = a1 + (n - 1) * d;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        a1 + n * d,
        ans - d,
        ans + 2,
        a1 + (n - 2) * d,
      ]);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `In an arithmetic sequence whose first three terms are $${a1}, ${a1 + d}, ${a1 + 2 * d}, \\dots$, what is the $${n}\\text{th}$ term?`,
        choices,
        correctIndex,
        hints: [
          `Each step adds the common difference $d = ${d}$. How many steps does it take to get from term $1$ to term $${n}$?`,
          `Use $a_n = a_1 + (n - 1)d$ with $a_1 = ${a1}$, $d = ${d}$, and $n = ${n}$.`,
        ],
        solution: `The common difference is $d = ${d}$. Thus $a_{${n}} = ${a1} + (${n} - 1)(${d}) = ${a1} + ${(n - 1) * d} = ${ans}$.`,
        amcTip: 'Watch for the fencepost error: from term $1$ to term $n$ is $(n - 1)$ jumps, not $n$ jumps!',
      };
    }
    if (band === 2) {
      // Sum of an arithmetic series
      const n = pick(rng, [10, 12, 15, 16, 20]);
      const a1 = randInt(rng, 2, 10);
      const d = pick(rng, [2, 3, 4, 5]);
      const an = a1 + (n - 1) * d;
      const ans = ((a1 + an) * n) / 2;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ans + an,
        ans - a1,
        ans + n,
        Math.max(10, ans - n),
      ]);
      return {
        id,
        topicId,
        pillarId: 'algebra',
        band,
        prompt: `What is the sum of the arithmetic series $${a1} + ${a1 + d} + ${a1 + 2 * d} + \\cdots + ${an}$?`,
        choices,
        correctIndex,
        hints: [
          `First count how many terms are in the list: $n = \\frac{\\text{last} - \\text{first}}{d} + 1$.`,
          `Use Gauss's formula: $\\text{Sum} = \\frac{\\text{first} + \\text{last}}{2} \\times n$.`,
        ],
        solution: `The common difference is $${d}$, so there are $n = \\frac{${an} - ${a1}}{${d}} + 1 = ${n}$ terms. The sum is $\\frac{${a1} + ${an}}{2} \\times ${n} = ${ans}$.`,
        amcTip: 'Average of first & last $\\times$ count of terms works for EVERY arithmetic series.',
      };
    }
    // Band 3: Telescoping sum 1/(1*2) + 1/(2*3) + ... + 1/(n*(n+1)) -> ask numerator or value
    const n = pick(rng, [19, 24, 29, 39, 49, 99]);
    // Sum = n / (n+1)
    const { choices, correctIndex } = buildNumericChoices(rng, n, [
      n - 1,
      n + 1,
      Math.floor(n / 2),
      n + 2,
    ], (k) => `$\\frac{${k}}{${n + 1}}$`);
    return {
      id,
      topicId,
      pillarId: 'algebra',
      band,
      prompt: `What is the value of the sum $\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\cdots + \\frac{1}{${n} \\cdot ${n + 1}}$?`,
      choices,
      correctIndex,
      hints: [
        `Notice that $\\frac{1}{k(k+1)}$ can be split into the difference of two simpler fractions.`,
        `Use $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$ and watch all the middle terms cancel!`,
      ],
      solution: `Rewrite each term as $\\frac{1}{k} - \\frac{1}{k+1}$: $\\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\cdots + \\left(\\frac{1}{${n}} - \\frac{1}{${n + 1}}\\right) = 1 - \\frac{1}{${n + 1}} = \\frac{${n}}{${n + 1}}$.`,
      amcTip: 'Long sums of fractions on AMC 8 almost always telescope — test the first 2–3 partial sums to spot the pattern!',
    };
  }

  // alg-logic: Word Problems, Averages, Logic
  if (band === 1) {
    // Test score needed to raise average
    const count = pick(rng, [4, 5, 6]);
    const avg = randInt(rng, 80, 88);
    const targetAvg = avg + pick(rng, [2, 3]);
    const ans = targetAvg * (count + 1) - avg * count;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      ans - 2,
      ans + 2,
      targetAvg + 2,
      ans - count,
    ]);
    return {
      id,
      topicId,
      pillarId: 'algebra',
      band,
      prompt: `Leo has an average score of $${avg}$ on his first $${count}$ math quizzes. What score must he earn on his next quiz to raise his average to $${targetAvg}$?`,
      choices,
      correctIndex,
      hints: [
        `Convert averages into TOTAL points: $\\text{Total} = \\text{Average} \\times \\text{Count}$.`,
        `Compare the total needed for $${count + 1}$ quizzes ($${targetAvg} \\times ${count + 1}$) with his current total ($${avg} \\times ${count}$).`,
      ],
      solution: `His current total is $${avg} \\times ${count} = ${avg * count}$. To average $${targetAvg}$ over $${count + 1}$ quizzes, he needs $${targetAvg} \\times ${count + 1} = ${targetAvg * (count + 1)}$ points. The next score must be $${targetAvg * (count + 1)} - ${avg * count} = ${ans}$.`,
      amcTip: 'Shortcut: he needs the new target ($' + targetAvg + '$) PLUS $' + (targetAvg - avg) + '$ extra points for each of the $' + count + '$ previous quizzes: $' + targetAvg + ' + ' + count + '\\times' + (targetAvg - avg) + ' = ' + ans + '$.',
    };
  }
  if (band === 2) {
    // Working backwards word problem
    const end = randInt(rng, 6, 15);
    const gave = randInt(rng, 3, 8);
    // Start with X. Spent half, then gave away `gave`, left with `end`.
    // (X / 2) - gave = end => X = 2 * (end + gave)
    const ans = 2 * (end + gave);
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      2 * end + gave,
      ans - 2,
      ans + 4,
      2 * (end - gave) > 0 ? 2 * (end - gave) : ans + 6,
    ]);
    return {
      id,
      topicId,
      pillarId: 'algebra',
      band,
      prompt: `Sora brought some stickers to school. She gave half of her stickers to her best friend, and then gave $${gave}$ more stickers to her teacher. If she has $${end}$ stickers left, how many stickers did she start with?`,
      choices,
      correctIndex,
      hints: [
        `Work backwards from the $${end}$ stickers she has at the end!`,
        `Undo giving away $${gave}$ stickers first ($+${gave}$), then undo giving away half ($\\times 2$).`,
      ],
      solution: `Working backwards: before giving $${gave}$ stickers to her teacher, Sora had $${end} + ${gave} = ${end + gave}$ stickers. That was half of what she started with, so she began with $2 \\times ${end + gave} = ${ans}$ stickers.`,
      amcTip: 'Working backwards undoes operations in reverse order — always verify your answer by running it forward!',
    };
  }
  // Band 3: Age / Pigeonhole logic problem
  const colors = pick(rng, [4, 5, 6]);
  const target = pick(rng, [3, 4]);
  // Minimum socks to guarantee `target` of the same color: colors * (target - 1) + 1
  const ans = colors * (target - 1) + 1;
  const { choices, correctIndex } = buildNumericChoices(rng, ans, [
    colors * target,
    colors + target,
    ans - 1,
    ans + 1,
  ]);
  return {
    id,
    topicId,
    pillarId: 'algebra',
    band,
    prompt: `A drawer contains $20$ socks of each of $${colors}$ different colors, all mixed together in the dark. What is the minimum number of socks you must pull out without looking to guarantee having at least $${target}$ socks of the same color?`,
    choices,
    correctIndex,
    hints: [
      `Think about the "worst-case scenario": how many socks could you pull out and STILL avoid having $${target}$ of any color?`,
      `In the worst case, you pull $${target - 1}$ socks of each of the $${colors}$ colors. One more sock guarantees a match!`,
    ],
    solution: `By the Pigeonhole Principle, the maximum number of socks you can draw without getting $${target}$ of one color is $${colors} \\times (${target} - 1) = ${colors * (target - 1)}$. The very next sock guarantees $${target}$ of the same color, giving $${colors * (target - 1)} + 1 = ${ans}$.`,
    amcTip: 'Whenever a problem says "minimum number to GUARANTEE", compute (worst-case miss) $+ 1$.',
  };
}
