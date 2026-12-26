import type { DifficultyBand, Problem, TopicId } from '../../types/amc8';
import { buildNumericChoices, buildStringChoices, pick, randInt } from '../mathUtils';

export function generateGeometryProblem(
  topicId: TopicId,
  band: DifficultyBand,
  rng: () => number,
  seedTag: string
): Problem {
  const id = `${topicId}-b${band}-${seedTag}`;

  if (topicId === 'geo-angles') {
    if (band === 1) {
      // Interior angle of a regular n-gon
      const sides = pick(rng, [5, 6, 8, 9, 10, 12]);
      const names: Record<number, string> = {
        5: 'pentagon',
        6: 'hexagon',
        8: 'octagon',
        9: 'nonagon',
        10: 'decagon',
        12: 'dodecagon',
      };
      const ext = 360 / sides;
      const ans = 180 - ext;
      const { choices, correctIndex } = buildNumericChoices(rng, ans, [
        ext,
        ans - 10,
        ans + 12,
        180 - ext / 2,
      ], (n) => `$${n}^\\circ$`);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `What is the measure of one interior angle of a regular ${names[sides]} ($${sides}$ sides)?`,
        diagram: { type: 'polygon-angles', sides, label: 'x°' },
        choices,
        correctIndex,
        hints: [
          `Try finding the EXTERIOR angle first — all exterior angles of any convex polygon always add up to $360^\\circ$!`,
          `Each exterior angle is $\\frac{360^\\circ}{${sides}} = ${ext}^\\circ$, and interior $+$ exterior $= 180^\\circ$.`,
        ],
        solution: `Each exterior angle of a regular $${sides}$-gon is $\\frac{360^\\circ}{${sides}} = ${ext}^\\circ$. Since an interior and exterior angle form a straight line, each interior angle is $180^\\circ - ${ext}^\\circ = ${ans}^\\circ$.`,
        amcTip: 'Using $180^\\circ - \\frac{360^\\circ}{n}$ is much faster and less error-prone than $\\frac{(n-2)\\cdot 180^\\circ}{n}$!',
      };
    }
    if (band === 2) {
      // Sum of interior angles / finding n from interior angle
      const sides = pick(rng, [8, 9, 10, 12, 15, 18, 20]);
      const interior = 180 - 360 / sides;
      const { choices, correctIndex } = buildNumericChoices(rng, sides, [
        sides - 2,
        sides + 2,
        sides - 1,
        Math.max(4, sides / 2),
      ]);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `Each interior angle of a regular polygon measures $${interior}^\\circ$. How many sides does this polygon have?`,
        choices,
        correctIndex,
        hints: [
          `Find the exterior angle first: $180^\\circ - ${interior}^\\circ$.`,
          `Since all $n$ exterior angles add to $360^\\circ$, divide $360^\\circ$ by the exterior angle.`,
        ],
        solution: `Each exterior angle is $180^\\circ - ${interior}^\\circ = ${360 / sides}^\\circ$. Therefore, the number of sides is $n = \\frac{360^\\circ}{${360 / sides}^\\circ} = ${sides}$.`,
        amcTip: 'Whenever a problem gives you an interior angle of a regular polygon, flip to the exterior angle immediately!',
      };
    }
    // Band 3: Angle between clock hands at H:M
    const times: [number, number, number][] = [
      [2, 30, 105],
      [3, 30, 75],
      [4, 20, 10],
      [5, 20, 40],
      [7, 30, 45],
      [8, 20, 130],
      [10, 30, 135],
      [1, 30, 135],
    ];
    const [h, m, ans] = pick(rng, times);
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      ans + 15,
      Math.max(5, ans - 15),
      ans + 10,
      ans + 30,
    ], (n) => `$${n}^\\circ$`);
    return {
      id,
      topicId,
      pillarId: 'geometry',
      band,
      prompt: `What is the smaller angle (in degrees) between the hour hand and the minute hand of a standard analog clock at $${h}{:}${m}$?`,
      choices,
      correctIndex,
      hints: [
        `Remember the hour hand moves too! It moves $30^\\circ$ per hour and $0.5^\\circ$ per minute.`,
        `Minute hand angle $= 6m = ${6 * m}^\\circ$. Hour hand angle $= 30h + 0.5m = ${30 * h + 0.5 * m}^\\circ$. Take the difference!`,
      ],
      solution: `At $${h}{:}${m}$, the minute hand is at $6 \\times ${m} = ${6 * m}^\\circ$ clockwise from $12$. The hour hand is at $30 \\times ${h} + 0.5 \\times ${m} = ${30 * h + 0.5 * m}^\\circ$. The angle between them is $|${30 * h + 0.5 * m}^\\circ - ${6 * m}^\\circ| = ${ans}^\\circ$.`,
      amcTip: 'Clock formula: $|30H - 5.5M|$ (and if $> 180^\\circ$, subtract from $360^\\circ$).',
    };
  }

  if (topicId === 'geo-triangles') {
    if (band === 1) {
      // Pythagorean triple right triangle
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
        [12, 16, 20],
        [7, 24, 25],
      ];
      const [a, b, c] = pick(rng, triples);
      const { choices, correctIndex } = buildNumericChoices(rng, c, [
        a + b,
        c - 1,
        c + 2,
        b + 2,
      ]);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `A right triangle has legs of length $${a}$ and $${b}$. What is the length of its hypotenuse $c$?`,
        diagram: { type: 'right-triangle', a, b, c: 'c', highlight: 'c' },
        choices,
        correctIndex,
        hints: [
          `Apply the Pythagorean Theorem: $a^2 + b^2 = c^2$.`,
          `Compute $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, then take the square root.`,
        ],
        solution: `By the Pythagorean Theorem, $c = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${c}$.`,
        amcTip: 'Memorize the 4 AMC 8 golden triples: $(3,4,5)$, $(5,12,13)$, $(8,15,17)$, $(7,24,25)$ and their multiples!',
      };
    }
    if (band === 2) {
      // Similar triangles
      const smallBase = pick(rng, [3, 4, 5, 6]);
      const smallHeight = pick(rng, [4, 6, 8]);
      const scale = pick(rng, [2, 3, 4]);
      const largeBase = smallBase * scale;
      const largeHeight = smallHeight * scale;
      const { choices, correctIndex } = buildNumericChoices(rng, largeHeight, [
        smallHeight + (largeBase - smallBase),
        largeHeight - smallHeight,
        largeHeight + scale,
        largeHeight + 2,
      ]);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `In the similar triangles shown, the smaller triangle has base $${smallBase}$ and height $${smallHeight}$. If the larger similar triangle has base $${largeBase}$, what is its height $h$?`,
        diagram: {
          type: 'similar-triangles',
          smallBase,
          smallHeight,
          largeBase,
          largeHeight: 'h',
        },
        choices,
        correctIndex,
        hints: [
          `In similar triangles, corresponding sides are in the same ratio (scale factor).`,
          `Find the scale factor $\\frac{${largeBase}}{${smallBase}} = ${scale}$ and multiply the height $${smallHeight}$ by it.`,
        ],
        solution: `The scale factor from the smaller triangle to the larger is $\\frac{${largeBase}}{${smallBase}} = ${scale}$. Thus $h = ${smallHeight} \\times ${scale} = ${largeHeight}$.`,
        amcTip: 'If linear lengths scale by $k$, areas scale by $k^2$ and volumes scale by $k^3$!',
      };
    }
    // Band 3: Triangle Inequality — count integer triangles with two given sides
    const a = randInt(rng, 5, 11);
    const b = randInt(rng, a + 2, a + 7);
    // Strict inequalities: b - a < c < a + b -> count is (a + b - 1) - (b - a + 1) + 1 = 2a - 1
    const ans = 2 * a - 1;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      2 * a,
      2 * a + 1,
      a + b - 1,
      b - a,
    ]);
    return {
      id,
      topicId,
      pillarId: 'geometry',
      band,
      prompt: `How many different integer lengths $c$ can form a valid (non-degenerate) triangle with side lengths $${a}$, $${b}$, and $c$?`,
      choices,
      correctIndex,
      hints: [
        `By the Triangle Inequality, the sum of any two sides must be strictly greater than the third side.`,
        `This means $${b} - ${a} < c < ${a} + ${b}$, so $${b - a} < c < ${a + b}$.`,
      ],
      solution: `By the Triangle Inequality, $${b - a} < c < ${a + b}$. The integer values of $c$ run from $${b - a + 1}$ to $${a + b - 1}$, inclusive. The count is $(${a + b - 1}) - (${b - a + 1}) + 1 = ${ans}$.`,
      amcTip: 'Cool shortcut: if $a \\le b$, the number of valid integer third sides is ALWAYS $2a - 1$!',
    };
  }

  if (topicId === 'geo-area-circles') {
    if (band === 1) {
      // Area of a sector
      const r = pick(rng, [4, 6, 8, 10, 12]);
      const angle = pick(rng, [45, 60, 90, 120]);
      // Ensure r^2 * angle / 360 is an integer
      const num = r * r * angle;
      const isInt = num % 360 === 0;
      const actualR = isInt ? r : 6;
      const actualAngle = isInt ? angle : 60;
      const coeff = (actualR * actualR * actualAngle) / 360;
      const { choices, correctIndex } = buildNumericChoices(rng, coeff, [
        coeff * 2,
        actualR * actualR,
        coeff + actualR,
        Math.max(1, coeff - 2),
      ], (n) => `$${n}\\pi$`);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `What is the area of a circular sector with radius $${actualR}$ and central angle $${actualAngle}^\\circ$?`,
        diagram: { type: 'sector', radius: actualR, angle: actualAngle },
        choices,
        correctIndex,
        hints: [
          `A sector is simply a fraction of the full circle's area $\\pi r^2$.`,
          `Compute $\\frac{${actualAngle}^\\circ}{360^\\circ} \\times \\pi (${actualR})^2$.`,
        ],
        solution: `The sector is $\\frac{${actualAngle}}{360} = \\frac{1}{${360 / actualAngle}}$ of the full circle. Its area is $\\frac{1}{${360 / actualAngle}} \\cdot \\pi (${actualR})^2 = ${coeff}\\pi$.`,
        amcTip: 'Keep $\\pi$ symbolic on AMC 8 unless the question explicitly asks for a decimal approximation.',
      };
    }
    if (band === 2) {
      // Shaded corner area: circle inscribed in a square
      const side = pick(rng, [4, 6, 8, 10, 12]);
      const r = side / 2;
      const sqArea = side * side;
      const cCoeff = r * r;
      const correct = `$${sqArea} - ${cCoeff}\\pi$`;
      const distractors = [
        `$${sqArea} - ${2 * r}\\pi$`,
        `$${sqArea} - ${side * side}\\pi$`,
        `$${sqArea / 2} - ${cCoeff}\\pi$`,
        `$${cCoeff}\\pi$`,
      ];
      const { choices, correctIndex } = buildStringChoices(rng, correct, distractors);
      return {
        id,
        topicId,
        pillarId: 'geometry',
        band,
        prompt: `A circle is inscribed inside a square of side length $${side}$, touching all four sides. What is the area of the shaded region inside the square but outside the circle?`,
        diagram: { type: 'circle-in-square', side, shaded: 'corners' },
        choices,
        correctIndex,
        hints: [
          `Find the area of the whole square, then subtract the area of the inscribed circle.`,
          `Since the circle touches opposite sides of the square, its diameter is $${side}$, so its radius is $r = ${r}$.`,
        ],
        solution: `The square has area $${side}^2 = ${sqArea}$. The inscribed circle has radius $r = \\frac{${side}}{2} = ${r}$ and area $\\pi(${r})^2 = ${cCoeff}\\pi$. Subtracting gives $${sqArea} - ${cCoeff}\\pi$.`,
        amcTip: 'Shaded-region strategy: (Whole Shape) $-$ (Unshaded Piece). Watch diameter vs. radius!',
      };
    }
    // Band 3: Scaling area / Ratio of areas of similar figures or trapezoid
    const k = pick(rng, [2, 3, 4, 5]);
    const smallArea = randInt(rng, 5, 14);
    const ans = smallArea * k * k;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      smallArea * k,
      smallArea * (k + 1),
      ans - smallArea,
      ans + smallArea,
    ]);
    return {
      id,
      topicId,
      pillarId: 'geometry',
      band,
      prompt: `Every side length of a polygon is multiplied by $${k}$ to create a similar larger polygon. If the original polygon has an area of $${smallArea}$ square units, what is the area of the new polygon?`,
      choices,
      correctIndex,
      hints: [
        `Does area scale by $k$ or by $k^2$? Test it on a $1 \\times 1$ square scaled by $${k}$!`,
        `Multiply the original area by $${k}^2 = ${k * k}$.`,
      ],
      solution: `When all linear dimensions are scaled by $k = ${k}$, the area scales by $k^2 = ${k * k}$. Thus the new area is $${smallArea} \\times ${k * k} = ${ans}$ square units.`,
      amcTip: 'Length $\\times k \\implies$ Area $\\times k^2 \\implies$ Volume $\\times k^3$. Tested on almost every AMC 8!',
    };
  }

  // geo-3d-coords: 3D Solids & Coordinate Geometry
  if (band === 1) {
    // Surface area of rectangular prism
    const l = randInt(rng, 3, 7);
    const w = randInt(rng, 2, 5);
    const h = randInt(rng, 2, 6);
    const ans = 2 * (l * w + w * h + l * h);
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      l * w * h,
      l * w + w * h + l * h,
      ans + 2 * l,
      Math.max(4, ans - 2 * w),
    ]);
    return {
      id,
      topicId,
      pillarId: 'geometry',
      band,
      prompt: `What is the total surface area of a rectangular prism with length $${l}$, width $${w}$, and height $${h}$?`,
      diagram: { type: 'rect-prism', l, w, h },
      choices,
      correctIndex,
      hints: [
        `A rectangular prism has $6$ faces: $3$ pairs of identical rectangles.`,
        `Compute $2(lw + wh + lh) = 2(${l}\\cdot${w} + ${w}\\cdot${h} + ${l}\\cdot${h})$.`,
      ],
      solution: `The three distinct face areas are $${l * w}$, $${w * h}$, and $${l * h}$. Summing and doubling gives $2(${l * w} + ${w * h} + ${l * h}) = ${ans}$.`,
      amcTip: 'Don\'t confuse surface area $2(lw+wh+lh)$ with volume $lwh$ — read the last sentence twice!',
    };
  }
  if (band === 2) {
    // Area of triangle on coordinate plane
    const x1 = 1;
    const y1 = 1;
    const base = pick(rng, [4, 5, 6, 7]);
    const height = pick(rng, [4, 5, 6]);
    const x2 = x1 + base;
    const y2 = y1;
    const x3 = x1 + randInt(rng, 1, base - 1);
    const y3 = y1 + height;
    const ans = (base * height) / 2;
    const { choices, correctIndex } = buildNumericChoices(rng, ans, [
      base * height,
      ans + 2,
      Math.max(1, ans - 2),
      base + height,
    ]);
    return {
      id,
      topicId,
      pillarId: 'geometry',
      band,
      prompt: `What is the area of $\\triangle ABC$ with vertices $A(${x1}, ${y1})$, $B(${x2}, ${y2})$, and $C(${x3}, ${y3})$?`,
      diagram: {
        type: 'coordinate-triangle',
        points: [
          [x1, y1],
          [x2, y2],
          [x3, y3],
        ],
        labels: ['A', 'B', 'C'],
      },
      choices,
      correctIndex,
      hints: [
        `Notice that $A$ and $B$ share the same $y$-coordinate ($y = ${y1}$), so segment $AB$ is horizontal!`,
        `Use base $= ${x2} - ${x1} = ${base}$ and height $= ${y3} - ${y1} = ${height}$.`,
      ],
      solution: `Segment $AB$ is horizontal with length $${x2} - ${x1} = ${base}$. The perpendicular height from $C(${x3}, ${y3})$ to $y = ${y1}$ is $${y3} - ${y1} = ${height}$. Area $= \\frac{1}{2}(${base})(${height}) = ${ans}$.`,
      amcTip: 'On a coordinate grid, look for a horizontal or vertical side to use as your base. If none exists, draw a bounding box!',
    };
  }
  // Band 3: Painted n x n x n cube — how many unit cubes have exactly 2 painted faces?
  const n = pick(rng, [4, 5, 6, 7, 8]);
  const ans = 12 * (n - 2);
  const { choices, correctIndex } = buildNumericChoices(rng, ans, [
    6 * (n - 2) * (n - 2),
    8,
    12 * n,
    (n - 2) ** 3,
  ]);
  return {
    id,
    topicId,
    pillarId: 'geometry',
    band,
    prompt: `A large $${n} \\times ${n} \\times ${n}$ cube is made of unit cubes, and its entire outer surface is painted blue. How many of the unit cubes have EXACTLY TWO painted faces?`,
    choices,
    correctIndex,
    hints: [
      `Where on a cube do unit cubes with exactly $2$ painted faces live: corners, edges, faces, or interior?`,
      `They lie along the $12$ edges, excluding the $2$ corner cubes at the ends of each edge!`,
    ],
    solution: `Cubes with $2$ painted faces lie on the $12$ edges, minus the $2$ corners on each edge. Each edge has $${n} - 2 = ${n - 2}$ such cubes, giving $12 \\times ${n - 2} = ${ans}$ cubes.`,
    amcTip: 'Painted $n\\times n\\times n$ cube breakdown: $3$ faces $= 8$ corners, $2$ faces $= 12(n-2)$, $1$ face $= 6(n-2)^2$, $0$ faces $= (n-2)^3$.',
  };
}
