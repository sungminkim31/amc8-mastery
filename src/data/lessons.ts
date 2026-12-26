import type { LessonContent, TopicId } from '../types/amc8';

export const LESSONS: Record<TopicId, LessonContent> = {
  'nt-primes': {
    topicId: 'nt-primes',
    title: 'Primes, Divisors & Factorials',
    hook: 'Prime factorization is the DNA of every integer — once you see a number’s primes, divisor counts and perfect squares become instant.',
    coreIdea:
      'Every integer greater than $1$ factors uniquely into prime powers: $n = p_1^{a_1} p_2^{a_2} \\cdots p_k^{a_k}$. To build any divisor of $n$, you independently choose how many copies of each prime to include (from $0$ up to $a_i$, which gives $a_i + 1$ choices).',
    keyFormulas: [
      { label: 'Number of positive divisors', formula: '$(a_1 + 1)(a_2 + 1)\\cdots(a_k + 1)$' },
      { label: 'Perfect square test', formula: 'Every prime exponent $a_i$ is even' },
      { label: 'Trailing zeros of $n!$', formula: '$\\lfloor n/5 \\rfloor + \\lfloor n/25 \\rfloor + \\lfloor n/125 \\rfloor + \\cdots$' },
    ],
    amcShortcuts: [
      'Never list factors manually for numbers like $72$ or $120$ — factor into primes and multiply $(a_i + 1)$.',
      'For trailing zeros of $n!$, there are always more $2$s than $5$s, so just count factors of $5$ (remembering $25$ contributes two $5$s!).',
    ],
    workedExample: {
      prompt: 'How many positive divisors does $72$ have?',
      steps: [
        'Factor $72$ into primes: $72 = 8 \\times 9 = 2^3 \\times 3^2$.',
        'Add $1$ to each exponent: $(3 + 1)$ and $(2 + 1)$.',
        'Multiply: $4 \\times 3 = 12$ positive divisors.',
      ],
      checkQuestion: 'What is the smallest positive integer $k$ such that $18k$ is a perfect square?',
      checkOptions: ['$2$', '$3$', '$6$', '$9$'],
      checkAnswerIndex: 0,
      checkExplanation: 'Since $18 = 2^1 \\times 3^2$, the exponent of $2$ is odd. Multiplying by $k = 2$ makes $18k = 2^2 \\times 3^2 = 36 = 6^2$.',
    },
  },

  'nt-gcd-lcm': {
    topicId: 'nt-gcd-lcm',
    title: 'GCD, LCM & Repeating Cycles',
    hook: 'Flashing lights, orbiting planets, and shared remainders are all disguised LCM problems.',
    coreIdea:
      'In prime factorizations, $\\gcd(a, b)$ takes the **minimum** exponent of each prime, while $\\operatorname{lcm}(a, b)$ takes the **maximum** exponent. Because $\\min(x,y) + \\max(x,y) = x + y$, their product always equals $a \\times b$.',
    keyFormulas: [
      { label: 'Product identity', formula: '$a \\times b = \\gcd(a, b) \\times \\operatorname{lcm}(a, b)$' },
      { label: 'Same remainder $r$', formula: '$N = k \\cdot \\operatorname{lcm}(a, b, c) + r$' },
    ],
    amcShortcuts: [
      'If two events repeat every $a$ and $b$ minutes, they sync every $\\operatorname{lcm}(a, b)$ minutes.',
      'If $N$ leaves remainder $r$ when divided by $a, b, c$, subtract $r$ first: $N - r$ is a common multiple!',
    ],
    workedExample: {
      prompt: 'Find the smallest integer $> 2$ that leaves remainder $2$ when divided by $4$, $6$, and $9$.',
      steps: [
        'If $N$ leaves remainder $2$, then $N - 2$ is divisible by $4$, $6$, and $9$.',
        'Compute $\\operatorname{lcm}(4, 6, 9) = \\operatorname{lcm}(2^2, 2\\cdot 3, 3^2) = 2^2 \\cdot 3^2 = 36$.',
        'Add back the remainder: $N = 36 + 2 = 38$.',
      ],
      checkQuestion: 'If $\\gcd(a, b) = 6$, $\\operatorname{lcm}(a, b) = 90$, and $a = 18$, what is $b$?',
      checkOptions: ['$15$', '$24$', '$30$', '$45$'],
      checkAnswerIndex: 2,
      checkExplanation: 'Using $a \\cdot b = \\gcd \\cdot \\operatorname{lcm}$, we get $18b = 6 \\times 90 = 540$, so $b = 30$.',
    },
  },

  'nt-modular': {
    topicId: 'nt-modular',
    title: 'Remainders & Modular Cycles',
    hook: 'How do you find the last digit of $7^{2025}$ without a calculator? Look for the cycle!',
    coreIdea:
      'Modular arithmetic tracks only the remainder after division. When multiplying or taking powers, you can replace any number with its remainder at every step — keeping the math tiny.',
    keyFormulas: [
      { label: 'Divisibility by $9$', formula: 'Sum of digits is a multiple of $9$' },
      { label: 'Units digit cycles', formula: 'Powers of $2, 3, 7, 8$ repeat every $4$ steps' },
      { label: 'Power reduction', formula: 'Find $a^k \\equiv 1 \\pmod m$ to shrink huge exponents' },
    ],
    amcShortcuts: [
      'When finding units digits of $a^n$, divide $n$ by $4$. Remainder $1, 2, 3$ picks the 1st, 2nd, 3rd digit; remainder $0$ picks the 4th!',
      'Cast out $9$s as you sum digits so you never add large numbers.',
    ],
    workedExample: {
      prompt: 'What is the units digit of $3^{42}$?',
      steps: [
        'List the units digits of $3^1, 3^2, 3^3, 3^4$: $3, 9, 7, 1$ (cycle length $4$).',
        'Divide the exponent by $4$: $42 = 4 \\times 10 + 2$, remainder $2$.',
        'The 2nd term in the cycle is $9$, so $3^{42}$ ends in $9$.',
      ],
      checkQuestion: 'What is the remainder when $2^{10}$ is divided by $7$?',
      checkOptions: ['$1$', '$2$', '$4$', '$6$'],
      checkAnswerIndex: 1,
      checkExplanation: 'Since $2^3 = 8 \\equiv 1 \\pmod 7$, $2^{10} = (2^3)^3 \\cdot 2^1 \\equiv 1^3 \\cdot 2 = 2 \\pmod 7$.',
    },
  },

  'nt-ratios': {
    topicId: 'nt-ratios',
    title: 'Ratios, Percents & Mixtures',
    hook: 'Up $20\\%$ then down $20\\%$ does NOT return to where you started — multipliers reveal why.',
    coreIdea:
      'Think of every percent change as a single multiplication: $+p\\%$ multiplies by $(1 + p/100)$ and $-p\\%$ multiplies by $(1 - p/100)$. For mixtures, always track the actual amount of pure ingredient divided by total volume.',
    keyFormulas: [
      { label: 'Successive $+p\\%$ then $-p\\%$', formula: '$1 - (p/100)^2$ (always less than $1$!)' },
      { label: 'Mixture concentration', formula: '$\\frac{\\text{pure}_1 + \\text{pure}_2}{\\text{vol}_1 + \\text{vol}_2}$' },
    ],
    amcShortcuts: [
      'For ratio $a:b$ with total $T$, find one part $= T/(a+b)$ first.',
      'If no starting price is given in a percent problem, test with $\\$100$!',
    ],
    workedExample: {
      prompt: 'A jacket is marked up $20\\%$ and then discounted $20\\%$. What is the net percent change?',
      steps: [
        'Start with $\\$100$.',
        'Up $20\\%$: $100 \\times 1.20 = \\$120$.',
        'Down $20\\%$: $120 \\times 0.80 = \\$96$, which is a $4\\%$ decrease overall.',
      ],
      checkQuestion: 'A ratio of boys to girls is $3:5$ in a room of $40$ students. How many girls are there?',
      checkOptions: ['$15$', '$20$', '$24$', '$25$'],
      checkAnswerIndex: 3,
      checkExplanation: 'There are $3 + 5 = 8$ parts. Each part is $40/8 = 5$, so girls $= 5 \\times 5 = 25$.',
    },
  },

  'alg-equations': {
    topicId: 'alg-equations',
    title: 'Equations & Symmetric Identities',
    hook: 'AMC 8 algebra rewards clever framing — often you can solve without ever finding individual variables.',
    coreIdea:
      'Choose variables symmetrically (like $m-1, m, m+1$ for consecutive integers) so terms cancel automatically. When given $x + y$ and $xy$, use algebraic identities to jump straight to $x^2 + y^2$.',
    keyFormulas: [
      { label: 'Sum of squares', formula: '$x^2 + y^2 = (x + y)^2 - 2xy$' },
      { label: 'Difference of squares', formula: '$x^2 - y^2 = (x - y)(x + y)$' },
    ],
    amcShortcuts: [
      'The average of an odd number of consecutive integers is ALWAYS the middle integer.',
      'For 2-type coin/ticket problems, pretend all items are the cheaper type and divide the extra value by the price difference!',
    ],
    workedExample: {
      prompt: 'If $x + y = 9$ and $xy = 14$, find $x^2 + y^2$.',
      steps: [
        'Square the sum: $(x + y)^2 = 9^2 = 81$.',
        'Expand: $x^2 + 2xy + y^2 = 81$.',
        'Subtract $2xy = 28$: $x^2 + y^2 = 81 - 28 = 53$.',
      ],
      checkQuestion: 'The sum of $5$ consecutive integers is $75$. What is the middle integer?',
      checkOptions: ['$13$', '$15$', '$17$', '$19$'],
      checkAnswerIndex: 1,
      checkExplanation: 'For $5$ consecutive integers, the middle integer equals the average: $75 \\div 5 = 15$.',
    },
  },

  'alg-rates': {
    topicId: 'alg-rates',
    title: 'Rates, Relative Speed & Work',
    hook: 'Average speed is total distance divided by total time — almost never the average of the two speeds!',
    coreIdea:
      'Use $d = rt$ and combine rates when two objects act together. For moving toward each other, add speeds; for chasing, subtract speeds. For work/pipes, add fractions of the job done per hour.',
    keyFormulas: [
      { label: 'Round-trip average speed', formula: '$v_{\\text{avg}} = \\frac{2v_1v_2}{v_1 + v_2}$' },
      { label: 'Two workers together', formula: '$t_{\\text{together}} = \\frac{ab}{a + b}$' },
    ],
    amcShortcuts: [
      'When a round-trip problem doesn’t give the distance, pick $\\operatorname{lcm}(v_1, v_2)$ as the one-way distance!',
      'Combined work time is always LESS than the faster worker’s individual time.',
    ],
    workedExample: {
      prompt: 'Pipe A fills a tank in $6$ hours and Pipe B fills it in $3$ hours. How long together?',
      steps: [
        'Pipe A fills $\\frac{1}{6}$ tank/hr; Pipe B fills $\\frac{1}{3} = \\frac{2}{6}$ tank/hr.',
        'Together they fill $\\frac{1}{6} + \\frac{2}{6} = \\frac{3}{6} = \\frac{1}{2}$ tank/hr.',
        'Taking the reciprocal: $2$ hours.',
      ],
      checkQuestion: 'You bike out at $10$ mph and back along the same road at $15$ mph. What is your average speed?',
      checkOptions: ['$12$ mph', '$12.5$ mph', '$13$ mph', '$14$ mph'],
      checkAnswerIndex: 0,
      checkExplanation: 'Using $\\frac{2(10)(15)}{10 + 15} = \\frac{300}{25} = 12$ mph.',
    },
  },

  'alg-sequences': {
    topicId: 'alg-sequences',
    title: 'Sequences, Gauss Sums & Telescoping',
    hook: 'Young Carl Friedrich Gauss summed $1$ to $100$ in seconds by pairing the ends. You can do the same on AMC 8.',
    coreIdea:
      'In an arithmetic sequence, consecutive terms differ by a constant $d$. Pair the first and last terms to sum the whole list in one multiplication. For weird fraction sums, check if each term splits and cancels (telescopes).',
    keyFormulas: [
      { label: '$n$-th term', formula: '$a_n = a_1 + (n - 1)d$' },
      { label: 'Number of terms', formula: '$n = \\frac{a_n - a_1}{d} + 1$' },
      { label: 'Arithmetic sum', formula: '$S = \\frac{a_1 + a_n}{2} \\times n$' },
    ],
    amcShortcuts: [
      'Always check the $+1$ when counting terms from $a$ to $b$ inclusive: $b - a + 1$.',
      'For $\\frac{1}{k(k+1)}$, rewrite as $\\frac{1}{k} - \\frac{1}{k+1}$ so all interior terms cancel!',
    ],
    workedExample: {
      prompt: 'Find the sum $5 + 8 + 11 + \\cdots + 32$.',
      steps: [
        'Common difference $d = 3$. Count terms: $n = \\frac{32 - 5}{3} + 1 = 10$.',
        'Average of first and last: $\\frac{5 + 32}{2} = 18.5$.',
        'Multiply: $18.5 \\times 10 = 185$.',
      ],
      checkQuestion: 'What is $\\frac{1}{1\\cdot 2} + \\frac{1}{2\\cdot 3} + \\frac{1}{3\\cdot 4}$?',
      checkOptions: ['$\\frac{2}{3}$', '$\\frac{3}{4}$', '$\\frac{4}{5}$', '$\\frac{5}{6}$'],
      checkAnswerIndex: 1,
      checkExplanation: 'It telescopes to $(1 - \\frac{1}{2}) + (\\frac{1}{2} - \\frac{1}{3}) + (\\frac{1}{3} - \\frac{1}{4}) = 1 - \\frac{1}{4} = \\frac{3}{4}$.',
    },
  },

  'alg-logic': {
    topicId: 'alg-logic',
    title: 'Averages, Working Backwards & Pigeonhole',
    hook: 'The strongest AMC 8 problem solvers don’t brute-force — they flip the problem around.',
    coreIdea:
      'Turn averages into totals ($\\text{Total} = \\text{Avg} \\times \\text{Count}$). Undo multi-step stories from the end back to the start. For "minimum to guarantee" questions, maximize how unlucky you can be and add $1$.',
    keyFormulas: [
      { label: 'Total points', formula: '$\\text{Total} = \\text{Average} \\times \\text{Count}$' },
      { label: 'Pigeonhole guarantee', formula: '$(\\text{worst-case without match}) + 1$' },
    ],
    amcShortcuts: [
      'To raise a $4$-test average by $+2$ points, the 5th test needs the new average PLUS $4 \\times 2 = 8$ extra points.',
      'Whenever you see the word "guarantee", think Pigeonhole Principle!',
    ],
    workedExample: {
      prompt: 'A box has red, blue, and green pens. Minimum draws to guarantee $3$ of the same color?',
      steps: [
        'Worst-case miss: draw $2$ red, $2$ blue, and $2$ green ($6$ pens, still no triple).',
        'The very next pen MUST complete a triple of one color.',
        'Minimum draws $= 6 + 1 = 7$.',
      ],
      checkQuestion: 'After spending half his money and then $\\$4$, Ben has $\\$10$ left. How much did he start with?',
      checkOptions: ['$\\$24$', '$\\$28$', '$\\$30$', '$\\$32$'],
      checkAnswerIndex: 1,
      checkExplanation: 'Undo $-\\$4 \\to \\$14$, then undo $\\div 2 \\to \\$28$.',
    },
  },

  'cnt-basics': {
    topicId: 'cnt-basics',
    title: 'Fundamental & Complementary Counting',
    hook: 'When counting directly feels messy, count what you DON’T want and subtract from the total!',
    coreIdea:
      'If a choice happens in independent stages, multiply the options at each stage. Fill the most restricted slot first. When a problem says "at least one", subtract the "none" case from all possibilities.',
    keyFormulas: [
      { label: 'Multiplication Rule', formula: '$n_1 \\times n_2 \\times \\cdots \\times n_k$' },
      { label: 'Complementary Counting', formula: '$\\text{Desired} = \\text{Total} - \\text{Unwanted}$' },
    ],
    amcShortcuts: [
      'Draw slots `_ _ _` for digit problems and write the available count above each slot.',
      'Spot the trigger phrase "at least one" $\\to$ immediately try Total $-$ None.',
    ],
    workedExample: {
      prompt: 'How many $2$-digit codes from $\\{1, 2, 3, 4\\}$ (repeats allowed) have at least one even digit?',
      steps: [
        'Total $2$-digit codes $= 4 \\times 4 = 16$.',
        'Codes with NO even digits (only $1$ or $3$): $2 \\times 2 = 4$.',
        'Subtract: $16 - 4 = 12$ codes.',
      ],
      checkQuestion: 'How many $3$-digit numbers with distinct digits can be made from $\\{1, 2, 3, 4, 5\\}$?',
      checkOptions: ['$30$', '$60$', '$100$', '$125$'],
      checkAnswerIndex: 1,
      checkExplanation: 'Fill the 3 slots without repeats: $5 \\times 4 \\times 3 = 60$.',
    },
  },

  'cnt-combos': {
    topicId: 'cnt-combos',
    title: 'Combinations & Grid Paths',
    hook: 'Handshakes, committees, and shortest paths on a city grid are all powered by the exact same formula: $\\binom{n}{r}$.',
    coreIdea:
      'When order does NOT matter, divide the ordered permutations by $r!$ to remove duplicates. On a grid of width $w$ and height $h$, every shortest path has $w + h$ steps and you simply choose which $h$ steps go Up.',
    keyFormulas: [
      { label: 'Combinations', formula: '$\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$' },
      { label: 'Pairs / Handshakes', formula: '$\\binom{n}{2} = \\frac{n(n-1)}{2}$' },
      { label: 'Shortest Grid Paths', formula: '$\\binom{w + h}{h}$' },
    ],
    amcShortcuts: [
      'Always ask: "If I swap two picked people, is it a different outcome?" No $\\to$ Combination! Yes $\\to$ Permutation!',
      'Use symmetry: $\\binom{10}{8} = \\binom{10}{2} = 45$.',
    ],
    workedExample: {
      prompt: 'How many shortest paths lead from bottom-left to top-right on a $3 \\times 2$ grid?',
      steps: [
        'Every path takes $3$ Right steps and $2$ Up steps ($5$ steps total).',
        'Choose which $2$ of the $5$ steps are Up: $\\binom{5}{2}$.',
        '$\\binom{5}{2} = \\frac{5 \\times 4}{2} = 10$ paths.',
      ],
      checkQuestion: 'In a $6$-team league, every pair of teams plays once. How many games are played?',
      checkOptions: ['$12$', '$15$', '$18$', '$30$'],
      checkAnswerIndex: 1,
      checkExplanation: 'Each game is an unordered pair of $2$ teams: $\\binom{6}{2} = \\frac{6 \\times 5}{2} = 15$.',
    },
  },

  'cnt-venn': {
    topicId: 'cnt-venn',
    title: 'Venn Diagrams & Inclusion-Exclusion',
    hook: 'Adding two overlapping groups double-counts the middle — subtract the overlap once to fix it!',
    coreIdea:
      'The Principle of Inclusion-Exclusion (PIE) prevents double-counting both for survey Venn diagrams and for counting multiples of $a$ or $b$. Always fill in the center intersection first.',
    keyFormulas: [
      { label: 'Two-Set PIE', formula: '$|A \\cup B| = |A| + |B| - |A \\cap B|$' },
      { label: 'Multiples of $a$ or $b$', formula: '$\\lfloor N/a \\rfloor + \\lfloor N/b \\rfloor - \\lfloor N/\\operatorname{lcm}(a,b) \\rfloor$' },
    ],
    amcShortcuts: [
      'Watch for "neither" students outside both circles — subtract them from the class total first.',
      'For multiples of $4$ or $6$, the overlap is multiples of $\\operatorname{lcm}(4,6) = 12$, NOT $24$!',
    ],
    workedExample: {
      prompt: 'How many integers from $1$ to $30$ are divisible by $2$ or $3$?',
      steps: [
        'Multiples of $2$: $\\lfloor 30/2 \\rfloor = 15$. Multiples of $3$: $\\lfloor 30/3 \\rfloor = 10$.',
        'Overlap (multiples of $\\operatorname{lcm}(2,3) = 6$): $\\lfloor 30/6 \\rfloor = 5$.',
        'PIE: $15 + 10 - 5 = 20$.',
      ],
      checkQuestion: 'If $12$ kids like pizza, $10$ like tacos, and $4$ like both, how many like at least one?',
      checkOptions: ['$14$', '$18$', '$22$', '$26$'],
      checkAnswerIndex: 1,
      checkExplanation: '$12 + 10 - 4 = 18$ kids.',
    },
  },

  'cnt-probability': {
    topicId: 'cnt-probability',
    title: 'Probability & Complement Tricks',
    hook: 'Probability is just counting in disguise: favorable outcomes divided by total equally likely outcomes.',
    coreIdea:
      'Make sure every outcome in your denominator is equally likely (for two dice, treat them as ordered pairs so there are $36$ equally likely outcomes). For "without replacement", shrink the denominator after each draw.',
    keyFormulas: [
      { label: 'Basic Probability', formula: '$P(E) = \\frac{\\text{favorable outcomes}}{\\text{total equally likely outcomes}}$' },
      { label: 'Complement Rule', formula: '$P(\\text{at least one}) = 1 - P(\\text{none})$' },
    ],
    amcShortcuts: [
      'Two-dice sum counts: $7$ has $6$ ways, $6$ and $8$ have $5$, $5$ and $9$ have $4$, stepping down by $1$.',
      'Whenever you see "at least one" in probability, compute $1 - P(\\text{none})$.',
    ],
    workedExample: {
      prompt: 'A fair coin is flipped $3$ times. What is the probability of getting at least one heads?',
      steps: [
        'Complement: getting NO heads means flipping $TTT$.',
        '$P(TTT) = \\frac{1}{2} \\times \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{8}$.',
        '$P(\\text{at least one H}) = 1 - \\frac{1}{8} = \\frac{7}{8}$.',
      ],
      checkQuestion: 'Two fair $6$-sided dice are rolled. What is the probability their sum is $7$?',
      checkOptions: ['$\\frac{1}{12}$', '$\\frac{1}{9}$', '$\\frac{1}{6}$', '$\\frac{7}{36}$'],
      checkAnswerIndex: 2,
      checkExplanation: 'There are $6$ pairs summing to $7$ out of $36$: $\\frac{6}{36} = \\frac{1}{6}$.',
    },
  },

  'geo-angles': {
    topicId: 'geo-angles',
    title: 'Polygons & Clock Angles',
    hook: 'Forget memorizing giant polygon angle tables — every convex polygon’s exterior angles sum to $360^\\circ$!',
    coreIdea:
      'Walking all the way around any polygon turns you $360^\\circ$. So for a regular $n$-gon, each exterior angle is simply $360^\\circ/n$, and each interior angle is $180^\\circ - 360^\\circ/n$.',
    keyFormulas: [
      { label: 'Regular $n$-gon interior angle', formula: '$180^\\circ - \\frac{360^\\circ}{n}$' },
      { label: 'Analog clock angle at $H:M$', formula: '$|30H - 5.5M|$' },
    ],
    amcShortcuts: [
      'Given an interior angle like $150^\\circ$? Immediately find exterior $= 30^\\circ$, then $n = 360/30 = 12$!',
      'On a clock, the hour hand moves $0.5^\\circ$ every minute — never freeze it on the hour mark.',
    ],
    workedExample: {
      prompt: 'Find one interior angle of a regular octagon ($8$ sides).',
      steps: [
        'Each exterior angle is $360^\\circ \\div 8 = 45^\\circ$.',
        'Interior $+$ exterior $= 180^\\circ$.',
        'Interior angle $= 180^\\circ - 45^\\circ = 135^\\circ$.',
      ],
      checkQuestion: 'How many sides does a regular polygon have if each interior angle is $144^\\circ$?',
      checkOptions: ['$8$', '$9$', '$10$', '$12$'],
      checkAnswerIndex: 2,
      checkExplanation: 'Exterior angle $= 180^\\circ - 144^\\circ = 36^\\circ$, so $n = 360/36 = 10$.',
    },
  },

  'geo-triangles': {
    topicId: 'geo-triangles',
    title: 'Pythagorean Triples, Similarity & Inequalities',
    hook: 'Spotting a $5$-$12$-$13$ triple or a hidden pair of similar triangles can save you two full minutes on exam day.',
    coreIdea:
      'Right triangles obey $a^2 + b^2 = c^2$. Similar triangles have identical angles and proportional sides with a scale factor $k$. Every valid triangle obeys the Triangle Inequality: any two sides sum to strictly more than the third.',
    keyFormulas: [
      { label: 'AMC 8 Golden Triples', formula: '$(3,4,5),\\; (5,12,13),\\; (8,15,17),\\; (7,24,25)$' },
      { label: 'Triangle Inequality', formula: '$|b - a| < c < a + b$' },
    ],
    amcShortcuts: [
      'Check if legs share a common factor — e.g. $(9, 12, ?)$ is just $3 \\times (3, 4, 5) = (9, 12, 15)$!',
      'Integer third sides for sides $a \\le b$: there are ALWAYS $2a - 1$ valid triangles.',
    ],
    workedExample: {
      prompt: 'A right triangle has legs $8$ and $15$. What is its hypotenuse?',
      steps: [
        'Apply $a^2 + b^2 = c^2$: $8^2 + 15^2 = 64 + 225 = 289$.',
        'Take the square root: $\\sqrt{289} = 17$.',
        'Even faster: recognize the $(8, 15, 17)$ triple directly!',
      ],
      checkQuestion: 'How many integer lengths $c$ can form a triangle with sides $4$ and $9$?',
      checkOptions: ['$5$', '$7$', '$8$', '$9$'],
      checkAnswerIndex: 1,
      checkExplanation: '$9 - 4 < c < 9 + 4 \\implies 5 < c < 13$, giving $6,7,8,9,10,11,12$ ($7$ values $= 2(4)-1$).',
    },
  },

  'geo-area-circles': {
    topicId: 'geo-area-circles',
    title: 'Sectors, Shaded Regions & Area Scaling',
    hook: 'Almost every scary shaded-region problem on AMC 8 is just (Big Clean Shape) $-$ (Unshaded Piece).',
    coreIdea:
      'Break unfamiliar regions into squares, triangles, and circle sectors. When a shape is scaled by factor $k$ in every direction, its perimeter scales by $k$, but its **area** scales by $k^2$.',
    keyFormulas: [
      { label: 'Sector area', formula: '$\\frac{\\theta}{360^\\circ} \\cdot \\pi r^2$' },
      { label: 'Area scaling', formula: '$\\text{Length} \\times k \\implies \\text{Area} \\times k^2$' },
    ],
    amcShortcuts: [
      'When a circle is inscribed in a square of side $s$, its radius is $s/2$ (not $s$!).',
      'Leave $\\pi$ in your answer — AMC 8 choices keep exact $\\pi$ expressions.',
    ],
    workedExample: {
      prompt: 'A circle is inscribed in a square of side $8$. Find the area inside the square but outside the circle.',
      steps: [
        'Square area $= 8^2 = 64$.',
        'Circle radius $= 8/2 = 4$, so circle area $= \\pi(4^2) = 16\\pi$.',
        'Shaded corners $= 64 - 16\\pi$.',
      ],
      checkQuestion: 'If all sides of a triangle are tripled, its area is multiplied by what factor?',
      checkOptions: ['$3$', '$6$', '$9$', '$27$'],
      checkAnswerIndex: 2,
      checkExplanation: 'Area scales by the square of the linear scale factor: $3^2 = 9$.',
    },
  },

  'geo-3d-coords': {
    topicId: 'geo-3d-coords',
    title: '3D Solids, Painted Cubes & Coordinates',
    hook: 'Visualize 3D solids by slicing them into faces, edges, and corners — no guessing required.',
    coreIdea:
      'A rectangular prism has $3$ pairs of opposite faces. On the coordinate plane, align your base along a horizontal or vertical edge. For painted $n \\times n \\times n$ cubes, classify unit cubes by location: corners ($3$ faces), edges ($2$), face-centers ($1$), interior ($0$).',
    keyFormulas: [
      { label: 'Prism surface area', formula: '$2(lw + wh + lh)$' },
      { label: 'Painted cube ($2$ faces)', formula: '$12(n - 2)$ edge cubes' },
    ],
    amcShortcuts: [
      'Check that your painted-cube counts sum to $n^3$: $8 + 12(n-2) + 6(n-2)^2 + (n-2)^3 = n^3$.',
      'On coordinate grids, horizontal length is $|x_2 - x_1|$ and vertical height is $|y_3 - y_1|$.',
    ],
    workedExample: {
      prompt: 'A $5 \\times 5 \\times 5$ cube is painted outside. How many unit cubes have exactly $2$ painted faces?',
      steps: [
        'Unit cubes with $2$ painted faces sit on the $12$ edges, excluding the $2$ corner cubes on each edge.',
        'Each edge contributes $5 - 2 = 3$ cubes.',
        'Total $= 12 \\times 3 = 36$ cubes.',
      ],
      checkQuestion: 'What is the surface area of a $2 \\times 3 \\times 4$ rectangular prism?',
      checkOptions: ['$24$', '$26$', '$48$', '$52$'],
      checkAnswerIndex: 3,
      checkExplanation: '$2(2\\cdot 3 + 3\\cdot 4 + 2\\cdot 4) = 2(6 + 12 + 8) = 2(26) = 52$.',
    },
  },
};
