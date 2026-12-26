import type { DifficultyBand, Problem, TopicId } from '../../types/amc8';
import {
  buildNumericChoices,
  countDivisors,
  gcd,
  lcm,
  pick,
  primeFactors,
  randInt,
} from '../mathUtils';

function formatPrimeFactorization(n: number): string {
  const factors = Array.from(primeFactors(n).entries()).sort((a, b) => a[0] - b[0]);
  return factors
    .map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`))
    .join(' \\times ');
}

export function generateNumberTheoryProblem(
  topicId: TopicId,
  band: DifficultyBand,
  rng: () => number,
  seedTag: string
): Problem {
  const id = `${topicId}-b${band}-${seedTag}`;

  if (topicId === 'nt-primes') {
    if (band === 1) {
      // Count positive divisors of a neat composite number
      const candidates = [24, 36, 40, 48, 54, 60, 72, 80, 84, 90, 96, 108, 120];
      const n = pick(rng, candidates);
      const ans = countDivisors(n);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ans - 2,
        ans - 1,
        ans + 2,
        ans + 4,
      ]);
      const pf = formatPrimeFactorization(n);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `How many positive integers are divisors (factors) of $${n}$?`,
        choices,
        correctIndex,
        hints: [
          `Instead of listing every factor one by one, start by writing the prime factorization of $${n}$.`,
          `If $n = p_1^{a_1} p_2^{a_2} \\cdots p_k^{a_k}$, the number of positive divisors is $(a_1+1)(a_2+1)\\cdots(a_k+1)$.`,
        ],
        solution: `Factor $${n}$ into primes: $${n} = ${pf}$. Adding $1$ to each exponent and multiplying gives $${ans}$ positive divisors.`,
        amcTip: 'Always use the prime-exponent formula $(a+1)(b+1)\\cdots$ so you never miss a factor pair under time pressure.',
      };
    }
    if (band === 2) {
      // Smallest positive integer k such that n*k is a perfect square
      const pairs: [number, number][] = [
        [24, 6],
        [40, 10],
        [45, 5],
        [48, 3],
        [54, 6],
        [60, 15],
        [72, 2],
        [75, 3],
        [84, 21],
        [90, 10],
        [98, 2],
        [108, 3],
        [120, 30],
        [126, 14],
        [140, 35],
      ];
      const [n, ans] = pick(rng, pairs);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ans * 2,
        Math.max(2, Math.floor(ans / 2)),
        ans + 2,
        ans * 3,
      ]);
      const pf = formatPrimeFactorization(n);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `What is the smallest positive integer $k$ such that $${n}k$ is a perfect square?`,
        choices,
        correctIndex,
        hints: [
          `In a perfect square, what must be true about every exponent in its prime factorization?`,
          `Write $${n} = ${pf}$. Every prime with an odd exponent needs one more factor of that prime to become even.`,
        ],
        solution: `The prime factorization is $${n} = ${pf}$. For $${n}k$ to be a perfect square, every prime must have an even exponent. Multiplying by each prime that currently has an odd exponent gives $k = ${ans}$.`,
        amcTip: 'Perfect square $\\iff$ all prime exponents are even. Perfect cube $\\iff$ all prime exponents are multiples of $3$.',
      };
    }
    // Band 3: Trailing zeros of n!
    const n = pick(rng, [30, 35, 40, 45, 50, 55, 60, 75, 80, 100, 125]);
    let zeros = 0;
    let p = 5;
    while (p <= n) {
      zeros += Math.floor(n / p);
      p *= 5;
    }
    const naive = Math.floor(n / 5);
    const { choices, correctIndex } = buildNumericChoices(rng, zeros, [
      naive,
      zeros - 1,
      zeros + 1,
      zeros + 2,
    ]);
    return {
      id,
      topicId,
      pillarId: 'number-theory',
      band,
      prompt: `How many trailing zeros are at the end of the product $${n}! = 1 \\times 2 \\times 3 \\times \\cdots \\times ${n}$?`,
      choices,
      correctIndex,
      hints: [
        `Each trailing zero comes from a factor of $10 = 2 \\times 5$. There are plenty of $2$s, so count the factors of $5$.`,
        `Don't forget multiples of $25$ (and $125$ if applicable) — they contribute extra factors of $5$! Use Legendre's formula.`,
      ],
      solution: `By Legendre's formula, the exponent of $5$ in $${n}!$ is $\\lfloor ${n}/5 \\rfloor + \\lfloor ${n}/25 \\rfloor${n >= 125 ? ` + \\lfloor ${n}/125 \\rfloor` : ''} = ${Math.floor(n / 5)} + ${Math.floor(n / 25)}${n >= 125 ? ` + ${Math.floor(n / 125)}` : ''} = ${zeros}$. Thus $${n}!$ ends in $${zeros}$ zeros.`,
      amcTip: 'Multiples of $25$ give TWO factors of $5$, and $125$ gives THREE. Forgetting $\\lfloor n/25 \\rfloor$ is the #1 AMC 8 trap here.',
    };
  }

  if (topicId === 'nt-gcd-lcm') {
    if (band === 1) {
      // Synchronization word problem using LCM
      const a = pick(rng, [6, 8, 9, 10, 12, 14, 15]);
      const bChoices = [8, 9, 10, 12, 14, 15, 16, 18, 20].filter((x) => x !== a && lcm(a, x) <= 180);
      const b = pick(rng, bChoices);
      const ans = lcm(a, b);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        a * b,
        gcd(a, b),
        ans / 2 === Math.floor(ans / 2) ? ans / 2 : ans + a,
        ans + b,
      ]);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `Two robotic beacons flash at regular intervals: Beacon A flashes every $${a}$ seconds and Beacon B flashes every $${b}$ seconds. If they flash together at $12{:}00{:}00$, after how many seconds will they next flash together?`,
        choices,
        correctIndex,
        hints: [
          `They flash together again at the smallest positive multiple shared by both $${a}$ and $${b}$.`,
          `Compute $\\operatorname{lcm}(${a}, ${b}) = \\frac{${a} \\times ${b}}{\\gcd(${a}, ${b})}$.`,
        ],
        solution: `We need $\\operatorname{lcm}(${a}, ${b})$. Since $\\gcd(${a}, ${b}) = ${gcd(a, b)}$, we get $\\operatorname{lcm}(${a}, ${b}) = \\frac{${a} \\times ${b}}{${gcd(a, b)}} = ${ans}$ seconds.`,
        amcTip: 'Whenever events repeat on cycles and start together, think Least Common Multiple (LCM).',
      };
    }
    if (band === 2) {
      // Product = GCD * LCM
      const g = pick(rng, [4, 6, 7, 8, 9, 12]);
      const m1 = pick(rng, [3, 4, 5, 7]);
      const m2 = pick(rng, [5, 7, 8, 9, 11].filter((x) => gcd(m1, x) === 1));
      const a = g * m1;
      const b = g * m2;
      const L = lcm(a, b);
      const { choices, correctIndex } = buildNumericChoices(rng, b, [
        b + g,
        Math.max(1, b - g),
        Math.floor(L / m1),
        a + g,
      ]);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `Two positive integers have a greatest common divisor of $${g}$ and a least common multiple of $${L}$. If one of the integers is $${a}$, what is the other integer?`,
        choices,
        correctIndex,
        hints: [
          `Recall the identity connecting two numbers $a, b$ with their $\\gcd$ and $\\operatorname{lcm}$.`,
          `For any two positive integers, $a \\times b = \\gcd(a, b) \\times \\operatorname{lcm}(a, b)$.`,
        ],
        solution: `Using $a \\cdot b = \\gcd(a, b) \\cdot \\operatorname{lcm}(a, b)$, we have $${a} \\cdot b = ${g} \\cdot ${L} = ${g * L}$, so $b = \\frac{${g * L}}{${a}} = ${b}$.`,
        amcTip: 'Memorize $a \\cdot b = \\gcd(a, b) \\cdot \\operatorname{lcm}(a, b)$ — it turns a hard factoring problem into one division.',
      };
    }
    // Band 3: Smallest n > 1 leaving remainder r when divided by a, b, c
    const triples: [number, number, number][] = [
      [4, 5, 6],
      [3, 4, 5],
      [4, 6, 9],
      [5, 6, 8],
      [6, 8, 9],
      [6, 9, 10],
    ];
    const [a, b, c] = pick(rng, triples);
    const r = pick(rng, [1, 2]);
    const L = lcm(lcm(a, b), c);
    const ans = L + r;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      L - r,
      L,
      2 * L + r,
      L + r + 1,
    ]);
    return {
      id,
      topicId,
      pillarId: 'number-theory',
      band,
      prompt: `What is the smallest integer greater than $${r}$ that leaves a remainder of $${r}$ when divided by $${a}$, $${b}$, or $${c}$?`,
      choices,
      correctIndex,
      hints: [
        `If $N$ leaves a remainder of $${r}$ upon division by $${a}$, $${b}$, and $${c}$, what can you say about $N - ${r}$?`,
        `$N - ${r}$ must be a positive common multiple of $${a}$, $${b}$, and $${c}$.`,
      ],
      solution: `Since $N - ${r}$ is divisible by $${a}$, $${b}$, and $${c}$, the smallest positive value for $N - ${r}$ is $\\operatorname{lcm}(${a}, ${b}, ${c}) = ${L}$. Therefore $N = ${L} + ${r} = ${ans}$.`,
      amcTip: 'Same remainder $r$? Subtract $r$ and take the LCM. Same deficit $d$ (e.g. remainder $a-1$)? Add $d$ and take the LCM!',
    };
  }

  if (topicId === 'nt-modular') {
    if (band === 1) {
      // Divisibility by 9: find missing digit
      const d1 = randInt(rng, 2, 8);
      const d2 = randInt(rng, 1, 9);
      const d3 = randInt(rng, 0, 9);
      const d4 = randInt(rng, 1, 9);
      const sum = d1 + d2 + d3 + d4;
      const missing = (9 - (sum % 9)) % 9;
      const ans = missing === 0 ? 9 : missing;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        (ans + 2) % 9 || 1,
        (ans + 4) % 9 || 2,
        (ans + 6) % 9 || 3,
        (ans + 1) % 9 || 4,
      ]);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `The five-digit number $${d1}${d2}A${d3}${d4}$ is divisible by $9$, where $A$ is a single digit from $1$ to $9$. What is the value of $A$?`,
        choices,
        correctIndex,
        hints: [
          `What is the quick divisibility rule for $9$?`,
          `A number is divisible by $9$ if and only if the sum of its digits is a multiple of $9$.`,
        ],
        solution: `The sum of the digits is $${d1} + ${d2} + A + ${d3} + ${d4} = ${sum} + A$. For $${sum} + A$ to be a multiple of $9$ with $1 \\le A \\le 9$, we must have $A = ${ans}$ (giving a digit sum of $${sum + ans}$).`,
        amcTip: 'Cast out $9$s as you add digits (e.g., $2+7=9 \\to 0$) to compute digit sums in seconds.',
      };
    }
    if (band === 2) {
      // Units digit of a^n
      const base = pick(rng, [2, 3, 7, 8]);
      const exp = randInt(rng, 23, 99);
      const cycles: Record<number, number[]> = {
        2: [2, 4, 8, 6],
        3: [3, 9, 7, 1],
        7: [7, 9, 3, 1],
        8: [8, 4, 2, 6],
      };
      const cycle = cycles[base];
      const rem = exp % 4;
      const ans = cycle[(rem + 3) % 4];
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ...cycle.filter((d) => d !== ans),
        5,
      ]);
      return {
        id,
        topicId,
        pillarId: 'number-theory',
        band,
        prompt: `What is the units (ones) digit of $${base}^{${exp}}$?`,
        choices,
        correctIndex,
        hints: [
          `Compute the units digits of $${base}^1, ${base}^2, ${base}^3, ${base}^4, ${base}^5$ and look for a repeating cycle.`,
          `The units digits repeat every $4$ powers: $${cycle.join(', ')}$. Find the remainder when $${exp}$ is divided by $4$.`,
        ],
        solution: `The units digits of powers of $${base}$ cycle with length $4$: $${cycle.join(', ')}$. Since $${exp} = 4 \\times ${Math.floor(exp / 4)} + ${rem}$, ${rem === 0 ? 'it lands on the 4th term of the cycle' : `it lands on term #${rem} of the cycle`}, which is $${ans}$.`,
        amcTip: 'Units digits of powers always repeat in cycles of length $1$, $2$, or $4$. Never multiply out large powers!',
      };
    }
    // Band 3: Remainder of a^n + b^m mod k (or day-of-week / mod 7 power)
    const exp = randInt(rng, 40, 120);
    // 2^3 = 8 ≡ 1 (mod 7)
    const rem3 = exp % 3;
    const ans = [1, 2, 4][rem3];
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [0, 1, 2, 3, 4, 5, 6].filter((x) => x !== ans));
    return {
      id,
      topicId,
      pillarId: 'number-theory',
      band,
      prompt: `What is the remainder when $2^{${exp}}$ is divided by $7$?`,
      choices,
      correctIndex,
      hints: [
        `Notice that $2^3 = 8$, which is just $1$ more than $7$!`,
        `Write $${exp} = 3q + r$ and replace every $2^3$ with $1 \\pmod{7}$.`,
      ],
      solution: `Since $2^3 = 8 \\equiv 1 \\pmod{7}$, write $${exp} = 3 \\times ${Math.floor(exp / 3)} + ${rem3}$. Then $2^{${exp}} = (2^3)^{${Math.floor(exp / 3)}} \\cdot 2^{${rem3}} \\equiv 1^{${Math.floor(exp / 3)}} \\cdot 2^{${rem3}} = ${ans} \\pmod{7}$.`,
      amcTip: 'Look for a small power that is $\\equiv 1$ or $\\equiv -1$ modulo the divisor — it collapses huge exponents instantly.',
    };
  }

  // nt-ratios: Fractions, Ratios, Percents
  if (band === 1) {
    // Ratio scaling
    const r1 = pick(rng, [2, 3, 4, 5]);
    const r2 = pick(rng, [3, 5, 7, 9].filter((x) => gcd(r1, x) === 1));
    const mult = randInt(rng, 4, 12);
    const total = (r1 + r2) * mult;
    const ans = r2 * mult;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      r1 * mult,
      ans + mult,
      Math.max(1, ans - mult),
      r2 * (mult + 2),
    ]);
    return {
      id,
      topicId,
      pillarId: 'number-theory',
      band,
      prompt: `In a math club of $${total}$ students, the ratio of 6th graders to 7th graders is $${r1} : ${r2}$. How many 7th graders are in the club?`,
      choices,
      correctIndex,
      hints: [
        `Represent the two groups as $${r1}x$ and $${r2}x$.`,
        `Set $${r1}x + ${r2}x = ${total}$ to find one "part" $x$, then multiply by $${r2}$.`,
      ],
      solution: `There are $${r1} + ${r2} = ${r1 + r2}$ equal parts in total. Each part equals $\\frac{${total}}{${r1 + r2}} = ${mult}$ students. Thus there are $${r2} \\times ${mult} = ${ans}$ seventh graders.`,
      amcTip: 'Always double-check WHICH group the question asks for before bubbling your answer!',
    };
  }
  if (band === 2) {
    // Successive percent increase then decrease
    const pct = pick(rng, [10, 20, 25, 30, 40, 50]);
    // Start at 100 -> 100*(1+p)*(1-p) = 100*(1 - p^2)
    const netDrop = (pct * pct) / 100;
    const finalPrice = 100 - netDrop;
    const { choices, correctIndex } = buildNumericChoices(rng, finalPrice, [
      100,
      100 + netDrop,
      finalPrice - 5,
      finalPrice + 2,
    ], (n) => `\\$${n}`);
    return {
      id,
      topicId,
      pillarId: 'number-theory',
      band,
      prompt: `A graphing calculator originally costs $\\$100$. Its price is increased by $${pct}\\%$ and then decreased by $${pct}\\%$. What is the final price of the calculator?`,
      choices,
      correctIndex,
      hints: [
        `Be careful — the $${pct}\\%$ decrease applies to the NEW, higher price, not the original $\\$100$.`,
        `Multiply $\$100 \\times (1 + ${pct / 100}) \\times (1 - ${pct / 100})$.`,
      ],
      solution: `After a $${pct}\\%$ increase, the price is $\\$${100 + pct}$. Decreasing that by $${pct}\\%$ multiplies by $${(100 - pct) / 100}$: $${100 + pct} \\times ${(100 - pct) / 100} = \\$${finalPrice}$.`,
      amcTip: 'Up $p\\%$ then down $p\\%$ ALWAYS ends up lower by $\\frac{p^2}{100}\\%$ (because $(1+r)(1-r) = 1 - r^2$).',
    };
  }
  // Band 3: Weighted average / mixture
  const pA = pick(rng, [10, 20, 25]);
  const pB = pick(rng, [50, 60, 70]);
  const wA = randInt(rng, 2, 5);
  const wB = randInt(rng, 1, 4);
  // Ensure clean integer target percent
  const num = pA * wA + pB * wB;
  const den = wA + wB;
  const isClean = num % den === 0;
  const volA = isClean ? wA * 10 : 30;
  const volB = isClean ? wB * 10 : 20;
  const actualP1 = isClean ? pA : 20;
  const actualP2 = isClean ? pB : 45;
  const ans = (actualP1 * volA + actualP2 * volB) / (volA + volB);
  const { choices, correctIndex } = buildNumericChoices(rng, ans, [
    Math.round((actualP1 + actualP2) / 2),
    ans - 5,
    ans + 5,
    ans + 2,
  ], (n) => `$${n}\\%$`);
  return {
    id,
    topicId,
    pillarId: 'number-theory',
    band,
    prompt: `Maya mixes $${volA}$ mL of a $${actualP1}\\%$ juice solution with $${volB}$ mL of a $${actualP2}\\%$ juice solution. What percent of the resulting mixture is pure juice?`,
    choices,
    correctIndex,
    hints: [
      `Find the total amount of pure juice in milliliters, then divide by the total volume of the mixture.`,
      `Pure juice $= ${actualP1}\\% \\text{ of } ${volA} + ${actualP2}\\% \\text{ of } ${volB}$, and total volume $= ${volA + volB}$ mL.`,
    ],
    solution: `The first solution has $${(actualP1 * volA) / 100}$ mL of juice and the second has $${(actualP2 * volB) / 100}$ mL, for a total of $${(actualP1 * volA + actualP2 * volB) / 100}$ mL of juice in $${volA + volB}$ mL of liquid. Dividing gives $\\frac{${(actualP1 * volA + actualP2 * volB) / 100}}{${volA + volB}} = ${ans}\\%$.`,
    amcTip: 'Never just average the two percentages unless the volumes are equal — always track (pure amount) / (total amount).',
  };
}
