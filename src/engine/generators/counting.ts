import type { DifficultyBand, Problem, TopicId } from '../../types/amc8';
import {
  buildNumericChoices,
  buildStringChoices,
  formatFrac,
  nCr,
  pick,
  randInt,
} from '../mathUtils';

export function generateCountingProblem(
  topicId: TopicId,
  band: DifficultyBand,
  rng: () => number,
  seedTag: string
): Problem {
  const id = `${topicId}-b${band}-${seedTag}`;

  if (topicId === 'cnt-basics') {
    if (band === 1) {
      // Fundamental counting principle
      const a = randInt(rng, 3, 5);
      const b = randInt(rng, 4, 6);
      const c = randInt(rng, 2, 4);
      const ans = a * b * c;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        a + b + c,
        a * b + c,
        ans + a,
        ans - b,
      ]);
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `A lunch combo includes $1$ sandwich, $1$ side, and $1$ drink. If a cafe offers $${a}$ sandwiches, $${b}$ sides, and $${c}$ drinks, how many different lunch combos can be ordered?`,
        choices,
        correctIndex,
        hints: [
          `Are the choices independent (multiply) or mutually exclusive (add)?`,
          `By the Fundamental Counting Principle, multiply the number of options at each stage.`,
        ],
        solution: `Each choice is independent, so there are $${a} \\times ${b} \\times ${c} = ${ans}$ different lunch combos.`,
        amcTip: '"AND" (independent stages) $\\to$ multiply. "OR" (separate cases) $\\to$ add.',
      };
    }
    if (band === 2) {
      // 3-digit numbers with distinct digits from a set
      const digitsCount = pick(rng, [5, 6, 7]);
      const ans = digitsCount * (digitsCount - 1) * (digitsCount - 2);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        digitsCount ** 3,
        nCr(digitsCount, 3),
        ans - digitsCount,
        ans + digitsCount,
      ]);
      const digitList = Array.from({ length: digitsCount }, (_, i) => i + 1).join(', ');
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `How many $3$-digit integers with all distinct digits can be formed using only the digits $\\{${digitList}\\}$?`,
        choices,
        correctIndex,
        hints: [
          `Fill the hundreds, tens, and ones slots one by one, reducing the available choices each time.`,
          `There are $${digitsCount}$ choices for the first digit, $${digitsCount - 1}$ for the second, and $${digitsCount - 2}$ for the third.`,
        ],
        solution: `Since digits cannot repeat and order matters, there are $${digitsCount} \\times ${digitsCount - 1} \\times ${digitsCount - 2} = ${ans}$ possible $3$-digit integers.`,
        amcTip: 'Draw blanks `_ _ _` and write the number of choices above each slot — always fill the most restricted slot first!',
      };
    }
    // Band 3: Complementary counting (at least one even digit in a 3-digit code from 1..6)
    const k = pick(rng, [5, 6]); // digits 1..k
    const oddCount = Math.ceil(k / 2);
    const total = k ** 3;
    const allOdd = oddCount ** 3;
    const ans = total - allOdd;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      allOdd,
      total,
      ans - oddCount,
      (k - oddCount) ** 3,
    ]);
    return {
      id,
      topicId,
      pillarId: 'counting',
      band,
      prompt: `How many $3$-digit codes using digits from $1$ to $${k}$ (repeats allowed) contain AT LEAST ONE even digit?`,
      choices,
      correctIndex,
      hints: [
        `"At least one" is the magic phrase for complementary counting! What is the opposite of "at least one even digit"?`,
        `Count ALL possible $3$-digit codes ($${k}^3$) and subtract the codes with NO even digits (all odd digits).`,
      ],
      solution: `Total $3$-digit codes $= ${k}^3 = ${total}$. There are $${oddCount}$ odd digits in $\\{1, \\dots, ${k}\\}$, so there are $${oddCount}^3 = ${allOdd}$ all-odd codes. Subtracting gives $${total} - ${allOdd} = ${ans}$.`,
      amcTip: 'Whenever you see "at least one", immediately check if (Total $-$ None) is faster than casework!',
    };
  }

  if (topicId === 'cnt-combos') {
    if (band === 1) {
      // Handshakes / pairs
      const n = randInt(rng, 7, 14);
      const ans = nCr(n, 2);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        n * (n - 1),
        nCr(n - 1, 2),
        nCr(n + 1, 2),
        ans + n,
      ]);
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `At a math tournament, each of $${n}$ students shakes hands with every other student exactly once. How many handshakes take place in total?`,
        choices,
        correctIndex,
        hints: [
          `A handshake is just an unordered pair of $2$ students.`,
          `Use $\\binom{${n}}{2} = \\frac{${n} \\times ${n - 1}}{2}$ (divide by $2$ so you don't double-count each handshake).`,
        ],
        solution: `The number of ways to choose $2$ students out of $${n}$ is $\\binom{${n}}{2} = \\frac{${n} \\cdot ${n - 1}}{2} = ${ans}$.`,
        amcTip: 'Handshakes, round-robin games, and chords between $n$ points on a circle are ALL $\\binom{n}{2} = \\frac{n(n-1)}{2}$.',
      };
    }
    if (band === 2) {
      // Committee selection nCr
      const n = randInt(rng, 7, 10);
      const r = pick(rng, [3, 4]);
      const ans = nCr(n, r);
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ans * 2,
        nCr(n - 1, r),
        nCr(n, r - 1),
        ans + n,
      ]);
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `A robotics club has $${n}$ members. In how many ways can the club choose a team of $${r}$ members (where all roles are identical) to attend a regional showcase?`,
        choices,
        correctIndex,
        hints: [
          `Because all $${r}$ roles are identical, the order in which members are chosen does not matter.`,
          `Compute the combination $\\binom{${n}}{${r}} = \\frac{${n}!}{${r}!(${n - r})!}$.`,
        ],
        solution: `Choosing $${r}$ members from $${n}$ without regard to order gives $\\binom{${n}}{${r}} = ${ans}$ teams.`,
        amcTip: 'If roles are identical (committee), divide by $r!$. If roles are distinct (president, VP, secretary), do NOT divide!',
      };
    }
    // Band 3: Grid paths with SVG diagram!
    const cols = pick(rng, [3, 4, 5]);
    const rows = pick(rng, [2, 3, 4]);
    const ans = nCr(cols + rows, rows);
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      cols * rows,
      nCr(cols + rows, rows - 1),
      ans + cols,
      Math.max(2, ans - rows),
    ]);
    return {
      id,
      topicId,
      pillarId: 'counting',
      band,
      prompt: `How many shortest paths along the grid lines lead from $A$ (bottom-left) to $B$ (top-right), moving only right ($R$) and up ($U$)?`,
      diagram: { type: 'grid-paths', cols, rows },
      choices,
      correctIndex,
      hints: [
        `Every shortest path from $A$ to $B$ must take exactly $${cols}$ Right steps and $${rows}$ Up steps.`,
        `Out of $${cols + rows}$ total steps, choose which $${rows}$ steps are Up: $\\binom{${cols + rows}}{${rows}}$.`,
      ],
      solution: `Any shortest path is an arrangement of $${cols}$ $R$'s and $${rows}$ $U$'s, for $${cols + rows}$ steps total. The number of paths is $\\binom{${cols + rows}}{${rows}} = ${ans}$.`,
      amcTip: 'Grid path counting is just choosing where the Up steps go: $\\binom{\\text{width} + \\text{height}}{\\text{height}}$.',
    };
  }

  if (topicId === 'cnt-venn') {
    if (band === 1) {
      // Standard 2-set inclusion-exclusion with Venn diagram
      const onlyA = randInt(rng, 7, 16);
      const both = randInt(rng, 4, 10);
      const onlyB = randInt(rng, 6, 15);
      const setA = onlyA + both;
      const setB = onlyB + both;
      const union = onlyA + both + onlyB;
      const { choices, correctIndex } = buildNumericChoices(rng, union, [
        setA + setB,
        onlyA + onlyB,
        union + both,
        Math.max(1, union - both),
      ]);
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `In a survey of middle schoolers, $${setA}$ students play Soccer, $${setB}$ students play Basketball, and $${both}$ students play BOTH sports. How many students play at least one of the two sports?`,
        diagram: {
          type: 'venn',
          labelA: 'Soccer',
          labelB: 'Basketball',
          onlyA: '?',
          both,
          onlyB: '?',
        },
        choices,
        correctIndex,
        hints: [
          `If you just add $${setA} + ${setB}$, the $${both}$ students who play both are counted twice!`,
          `Use Principle of Inclusion-Exclusion: $|A \\cup B| = |A| + |B| - |A \\cap B|$.`,
        ],
        solution: `By Inclusion-Exclusion, $|\\text{Soccer} \\cup \\text{Basketball}| = ${setA} + ${setB} - ${both} = ${union}$ students.`,
        amcTip: 'Always fill in the CENTER (overlap) of a Venn diagram first, then subtract to find the "only" regions.',
      };
    }
    if (band === 2) {
      // Find overlap given total, neither, A, B
      const onlyA = randInt(rng, 8, 15);
      const both = randInt(rng, 5, 11);
      const onlyB = randInt(rng, 7, 14);
      const neither = randInt(rng, 3, 8);
      const total = onlyA + both + onlyB + neither;
      const setA = onlyA + both;
      const setB = onlyB + both;
      const { choices, correctIndex } = buildNumericChoices(rng, both, [
        both + neither,
        Math.max(1, both - 2),
        both + 3,
        neither,
      ]);
      return {
        id,
        topicId,
        pillarId: 'counting',
        band,
        prompt: `In a class of $${total}$ students, $${setA}$ study Spanish, $${setB}$ study Robotics, and $${neither}$ study neither. How many students study BOTH Spanish and Robotics?`,
        diagram: {
          type: 'venn',
          labelA: 'Spanish',
          labelB: 'Robotics',
          onlyA: '?',
          both: '?',
          onlyB: '?',
          outside: neither,
        },
        choices,
        correctIndex,
        hints: [
          `First find how many students study AT LEAST ONE of the two subjects by subtracting the $${neither}$ outside.`,
          `Then use $|A \\cap B| = |A| + |B| - |A \\cup B|$.`,
        ],
        solution: `Students in at least one group: $${total} - ${neither} = ${total - neither}$. Then the overlap is $${setA} + ${setB} - ${total - neither} = ${both}$ students.`,
        amcTip: 'Don\'t forget the "neither" region outside the circles! Subtract it from the total before applying Inclusion-Exclusion.',
      };
    }
    // Band 3: Multiples of a or b up to N (Inclusion-Exclusion on integers)
    const N = pick(rng, [60, 72, 90, 100, 120]);
    const a = pick(rng, [3, 4]);
    const b = a === 3 ? pick(rng, [5, 7]) : pick(rng, [5, 6]);
    const ab = a === 4 && b === 6 ? 12 : a * b;
    const cA = Math.floor(N / a);
    const cB = Math.floor(N / b);
    const cAB = Math.floor(N / ab);
    const ans = cA + cB - cAB;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      cA + cB,
      ans - cAB,
      ans + 2,
      ans - 1,
    ]);
    return {
      id,
      topicId,
      pillarId: 'counting',
      band,
      prompt: `How many integers from $1$ to $${N}$ inclusive are divisible by $${a}$ or $${b}$ (or both)?`,
      choices,
      correctIndex,
      hints: [
        `Count multiples of $${a}$, add multiples of $${b}$, then subtract the numbers counted twice.`,
        `Numbers divisible by both $${a}$ and $${b}$ are multiples of $\\operatorname{lcm}(${a}, ${b}) = ${ab}$.`,
      ],
      solution: `There are $\\lfloor ${N}/${a} \\rfloor = ${cA}$ multiples of $${a}$, $\\lfloor ${N}/${b} \\rfloor = ${cB}$ multiples of $${b}$, and $\\lfloor ${N}/${ab} \\rfloor = ${cAB}$ multiples of $${ab}$. By Inclusion-Exclusion, the answer is $${cA} + ${cB} - ${cAB} = ${ans}$.`,
      amcTip: 'Always use $\\operatorname{lcm}(a, b)$ — NOT $a \\times b$ — for the overlap when $a$ and $b$ share a factor!',
    };
  }

  // cnt-probability
  if (band === 1) {
    // Two standard 6-sided dice sum
    const targetSum = pick(rng, [5, 6, 7, 8, 9, 10]);
    const ways = targetSum <= 7 ? targetSum - 1 : 13 - targetSum;
    const correct = formatFrac(ways, 36);
    const distractors = [
      formatFrac(ways + 1, 36),
      formatFrac(Math.max(1, ways - 1), 36),
      formatFrac(ways + 2, 36),
      formatFrac(targetSum, 36),
    ];
    const { choices, correctIndex } = buildStringChoices(rng, correct, distractors);
    return {
      id,
      topicId,
      pillarId: 'counting',
      band,
      prompt: `Two standard fair $6$-sided dice are rolled. What is the probability that the sum of the two numbers rolled is $${targetSum}$?`,
      choices,
      correctIndex,
      hints: [
        `There are $6 \\times 6 = 36$ equally likely ordered outcomes $(d_1, d_2)$.`,
        `Count the ordered pairs $(d_1, d_2)$ with $d_1 + d_2 = ${targetSum}$.`,
      ],
      solution: `Out of $36$ equally likely pairs, there are $${ways}$ pairs that sum to $${targetSum}$. Thus the probability is $\\frac{${ways}}{36} = ${correct.slice(1, -1)}$.`,
      amcTip: 'Two-dice sums form a symmetric triangle of counts: sum $7$ has $6$ ways, stepping down by $1$ each step away from $7$.',
    };
  }
  if (band === 2) {
    // Drawing 2 marbles of same color without replacement
    const r = pick(rng, [3, 4, 5]);
    const b = pick(rng, [3, 4, 5, 6]);
    const total = r + b;
    const fav = nCr(r, 2);
    const all = nCr(total, 2);
    const correct = formatFrac(fav, all);
    const distractors = [
      formatFrac(r * r, total * total),
      formatFrac(r, total),
      formatFrac(fav + 1, all),
      formatFrac(r * b, all),
    ];
    const { choices, correctIndex } = buildStringChoices(rng, correct, distractors);
    return {
      id,
      topicId,
      pillarId: 'counting',
      band,
      prompt: `A bag contains $${r}$ red marbles and $${b}$ blue marbles. If two marbles are drawn at random without replacement, what is the probability that BOTH are red?`,
      choices,
      correctIndex,
      hints: [
        `Since there is NO replacement, the total number of marbles drops from $${total}$ to $${total - 1}$ on the second draw.`,
        `Multiply $\\frac{${r}}{${total}} \\times \\frac{${r - 1}}{${total - 1}}$ and simplify.`,
      ],
      solution: `The probability is $\\frac{${r}}{${total}} \\times \\frac{${r - 1}}{${total - 1}} = \\frac{${r * (r - 1)}}{${total * (total - 1)}} = ${correct.slice(1, -1)}$.`,
      amcTip: 'You can solve without-replacement draws either sequentially ($\\frac{r}{n} \\cdot \\frac{r-1}{n-1}$) or via combinations ($\\binom{r}{2}/\\binom{n}{2}$).',
    };
  }
  // Band 3: Complementary probability (at least one head in n coin flips, or at least one 6 in 2 dice)
  const flips = pick(rng, [3, 4, 5]);
  const den = 2 ** flips;
  const num = den - 1;
  const correct = formatFrac(num, den);
  const distractors = [
    formatFrac(1, den),
    formatFrac(flips, den),
    formatFrac(num - 1, den),
    formatFrac(1, 2),
  ];
  const { choices, correctIndex } = buildStringChoices(rng, correct, distractors);
  return {
    id,
    topicId,
    pillarId: 'counting',
    band,
    prompt: `A fair coin is flipped $${flips}$ times. What is the probability of getting AT LEAST ONE heads?`,
    choices,
    correctIndex,
    hints: [
      `Use complementary probability: $P(\\text{at least one H}) = 1 - P(\\text{no H})$.`,
      `The only way to get no heads is to flip all tails: $\\left(\\frac{1}{2}\\right)^{${flips}}$.`,
    ],
    solution: `The probability of flipping all tails is $\\left(\\frac{1}{2}\\right)^{${flips}} = \\frac{1}{${den}}$. Subtracting from $1$ gives $1 - \\frac{1}{${den}} = \\frac{${num}}{${den}}$.`,
    amcTip: 'Complementary probability ($1 - P(\\text{none})$) turns messy multi-case probability into a 1-line calculation.',
  };
}
