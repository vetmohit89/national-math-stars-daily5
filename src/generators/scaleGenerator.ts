import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

export function generateScaleQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:algebra:q${t}`

  // Q1: Direct Substitution: 1 Square = k Circles; 1 Square + 1 Circle = total -> find Circle
  const r1 = new SeededRNG(mkId(1))
  const c1 = r1.int(3, 8)
  const k1 = r1.pick([2, 3])
  const total1 = (k1 + 1) * c1
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'algebra',
    tier: 1,
    subskill: 'Direct Substitution',
    title: 'Two-Shape Swap',
    prompt: 'Two balance scales are perfectly level:',
    clues: [
      `Scale 1: 1 Blue Square balances ${k1} Amber Circles.`,
      `Scale 2: 1 Blue Square + 1 Amber Circle balances a ${total1}-gram weight.`,
    ],
    ask: 'How many grams does 1 Amber Circle weigh?',
    inputType: 'number',
    unit: 'grams',
    answer: String(c1),
    hint: `On Scale 2, replace the Blue Square with ${k1} Amber Circles from Scale 1. Now ${k1 + 1} Circles equal ${total1} grams!`,
    scene: {
      engine: 'scale3d',
      defaultCam: { yaw: 0.28, pitch: 0.32, dist: 17.5 },
      steps: [
        {
          title: 'Setup · Look at Both Balanced Scales',
          text: `Scale 1 tells us a secret trade: 1 Blue Square weighs the exact same as ${k1} Amber Circles. Scale 2 has 1 Blue Square + 1 Amber Circle balancing ${total1}g.`,
          equation: `1 Square = ${k1} Circles   |   1 Square + 1 Circle = ${total1}g`,
          bullets: [
            `Goal: Make Scale 2 have ONLY Amber Circles so we can divide ${total1}g evenly.`,
          ],
          data: {
            scales: [
              {
                z: -2.4,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: Array.from({ length: k1 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: `Scale 1: 1 Square = ${k1} Circles`,
              },
              {
                z: 2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'sphere', color: PALETTE.amber },
                ],
                right: [{ type: 'weight', val: `${total1}g`, color: PALETTE.slate }],
                label: `Scale 2: 1 Square + 1 Circle = ${total1}g`,
              },
            ],
          },
        },
        {
          title: `Step 1 · New Balance! Replace 1 Blue Square with ${k1} Amber Circles`,
          text: `Watch the NEW green balance scale in front! We lift the Blue Square off Scale 2 and drop ${k1} Amber Circles in its place. The scale stays perfectly level!`,
          equation: `(1 Square) + 1 Circle  →  (${k1} Circles) + 1 Circle = ${k1 + 1} Circles = ${total1}g`,
          bullets: [
            `Back scale (Scale 1): Reminds us 1 Blue Square = ${k1} Amber Circles.`,
            `Middle scale (Scale 2 before): Lifting off the 1 Blue Square.`,
            `Front NEW scale (After swap): ${k1} new Circles + 1 original Circle = ${k1 + 1} Amber Circles balancing ${total1}g!`,
          ],
          data: {
            scales: [
              {
                z: -3.5,
                left: [{ type: 'cube', color: PALETTE.blue, ghost: true }],
                right: Array.from({ length: k1 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: `Scale 1: 1 Square = ${k1} Circles`,
              },
              {
                z: -0.1,
                left: [
                  { type: 'cube', color: PALETTE.blue, lift: true, badge: 'Swap out!' },
                  { type: 'sphere', color: PALETTE.amber },
                ],
                right: [{ type: 'weight', val: `${total1}g`, color: PALETTE.slate }],
                label: 'Scale 2 (Before Swap)',
              },
              {
                z: 3.4,
                highlightNew: true,
                left: [
                  ...Array.from({ length: k1 }, (_, idx) => ({
                    type: 'sphere',
                    color: PALETTE.amber,
                    pop: true,
                    badge: idx === 0 ? 'New!' : undefined,
                  })),
                  { type: 'sphere', color: PALETTE.amber },
                ],
                right: [{ type: 'weight', val: `${total1}g`, color: PALETTE.slate }],
                label: `NEW Scale: ${k1 + 1} Circles = ${total1}g`,
              },
            ],
            swapArrow: { fromZ: -0.1, toZ: 3.4, x: -3.1, label: `1 Square → ${k1} Circles` },
          },
        },
        {
          title: `Step 2 · Split ${total1}g Equally Among ${k1 + 1} Circles → ${c1}g Each!`,
          text: `Now all ${k1 + 1} shapes on the left are identical Amber Circles! Share ${total1} grams equally among them.`,
          equation: `${total1}g ÷ ${k1 + 1} Circles = ${c1} grams per Circle`,
          bullets: [
            `Check: 1 Blue Square = ${k1} × ${c1}g = ${k1 * c1}g.`,
            `Check Scale 2: ${k1 * c1}g (Square) + ${c1}g (Circle) = ${total1}g ✓`,
          ],
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: Array.from({ length: k1 + 1 }, () => ({
                  type: 'sphere',
                  color: PALETTE.amber,
                  badge: `${c1}g`,
                })),
                right: Array.from({ length: k1 + 1 }, () => ({
                  type: 'weight',
                  val: `${c1}g`,
                  color: PALETTE.emerald,
                })),
                label: `Answer: 1 Circle = ${c1}g`,
              },
            ],
          },
        },
      ],
    },
  }

  // Q2: Swap & Cancel: 1 Star + 1 Circle = 1 Square; 2 Squares = 1 Star + (m+2) Circles -> Star = m Circles
  const r2 = new SeededRNG(mkId(2))
  const c2 = r2.int(3, 7)
  const m2 = r2.pick([2, 3, 4])
  const star2 = m2 * c2
  const sq2 = star2 + c2
  const rightCircles = m2 + 2
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'algebra',
    tier: 2,
    subskill: 'Swap & Cancel',
    title: 'Stars, Circles & Squares',
    prompt: 'Two balance scales are perfectly level:',
    clues: [
      'Scale 1: 1 Gold Star + 1 Teal Circle balances 1 Blue Square.',
      `Scale 2: 2 Blue Squares balance 1 Gold Star + ${rightCircles} Teal Circles.`,
      `1 Teal Circle weighs ${c2} grams.`,
    ],
    ask: 'How many grams does 1 Blue Square weigh?',
    inputType: 'number',
    unit: 'grams',
    answer: String(sq2),
    hint: 'Replace each Square on Scale 2 with (1 Star + 1 Circle). Then remove 1 Star and 2 Circles from both sides!',
    scene: {
      engine: 'scale3d',
      defaultCam: { yaw: 0.24, pitch: 0.32, dist: 18 },
      steps: [
        {
          title: 'Setup · Inspect Both Scales',
          text: `Scale 1 tells us every Blue Square can be swapped for (1 Gold Star + 1 Teal Circle). We also know 1 Teal Circle = ${c2}g.`,
          equation: `1 Square = 1 Star + 1 Circle   |   1 Circle = ${c2}g`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'sphere', color: PALETTE.teal, badge: `${c2}g` },
                ],
                right: [{ type: 'cube', color: PALETTE.blue }],
                label: 'Scale 1: 1 Star + 1 Circle = 1 Square',
              },
              {
                z: 2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'cube', color: PALETTE.blue },
                ],
                right: [
                  { type: 'star', color: PALETTE.gold },
                  ...Array.from({ length: rightCircles }, () => ({ type: 'sphere', color: PALETTE.teal })),
                ],
                label: `Scale 2: 2 Squares = 1 Star + ${rightCircles} Circles`,
              },
            ],
          },
        },
        {
          title: 'Step 1 · New Balance! Swap Each Blue Square for (1 Star + 1 Circle)',
          text: `Look at the NEW green scale in front! Replacing BOTH Blue Squares on Scale 2 puts 2 Stars + 2 Circles on the left pan.`,
          equation: `2 Squares  →  2 Stars + 2 Circles = 1 Star + ${rightCircles} Circles`,
          bullets: [
            `Back scale (Scale 2 before): Lifting off the 2 Blue Squares.`,
            `Front NEW scale (After swap): 2 Stars + 2 Circles balance 1 Star + ${rightCircles} Circles!`,
          ],
          data: {
            scales: [
              {
                z: -2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue, lift: true, badge: 'Swap!' },
                  { type: 'cube', color: PALETTE.blue, lift: true },
                ],
                right: [
                  { type: 'star', color: PALETTE.gold },
                  ...Array.from({ length: rightCircles }, () => ({ type: 'sphere', color: PALETTE.teal })),
                ],
                label: 'Scale 2 (Before Swap)',
              },
              {
                z: 2.4,
                highlightNew: true,
                left: [
                  { type: 'star', color: PALETTE.gold, pop: true },
                  { type: 'star', color: PALETTE.gold, pop: true },
                  { type: 'sphere', color: PALETTE.teal, pop: true },
                  { type: 'sphere', color: PALETTE.teal, pop: true },
                ],
                right: [
                  { type: 'star', color: PALETTE.gold },
                  ...Array.from({ length: rightCircles }, () => ({ type: 'sphere', color: PALETTE.teal })),
                ],
                label: `NEW Scale: 2 Stars + 2 Circles = 1 Star + ${rightCircles} Circles`,
              },
            ],
            swapArrow: { fromZ: -2.2, toZ: 2.4, x: -3.1, label: '2 Squares → 2 Stars + 2 Circles' },
          },
        },
        {
          title: `Step 2 · Cancel Matching Shapes → 1 Star = ${m2} Circles (${star2}g)`,
          text: `Take off the SAME shapes from both pans (1 Star and 2 Circles). On the NEW front scale, 1 Star balances ${m2} Circles!`,
          equation: `1 Star = ${m2} Circles = ${m2} × ${c2}g = ${star2}g`,
          bullets: [
            `Remove 1 Star from both sides → 1 Star left on the left.`,
            `Remove 2 Circles from both sides → ${rightCircles} − 2 = ${m2} Circles left on the right.`,
            `So 1 Gold Star = ${m2} × ${c2}g = ${star2} grams!`,
          ],
          data: {
            scales: [
              {
                z: -2.2,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'star', color: PALETTE.gold, lift: true, badge: '−1 Star' },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                ],
                right: [
                  { type: 'star', color: PALETTE.gold, lift: true, badge: '−1 Star' },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  ...Array.from({ length: m2 }, () => ({ type: 'sphere', color: PALETTE.teal })),
                ],
                label: 'Cancel 1 Star & 2 Circles from Both Sides',
              },
              {
                z: 2.4,
                highlightNew: true,
                left: [{ type: 'star', color: PALETTE.gold, badge: `${star2}g`, pop: true }],
                right: Array.from({ length: m2 }, () => ({
                  type: 'sphere',
                  color: PALETTE.teal,
                  badge: `${c2}g`,
                })),
                label: `NEW Scale: 1 Star = ${m2} Circles = ${star2}g`,
              },
            ],
          },
        },
        {
          title: `Step 3 · Plug Back Into Scale 1 → 1 Blue Square = ${sq2}g!`,
          text: `Now go back to Scale 1 and add the known weights: 1 Star (${star2}g) + 1 Circle (${c2}g) = ${sq2} grams!`,
          equation: `1 Square = ${star2}g + ${c2}g = ${sq2} grams`,
          bullets: [
            `Check Scale 2: 2 Squares = 2 × ${sq2}g = ${2 * sq2}g.`,
            `Right pan: ${star2}g + ${rightCircles} × ${c2}g = ${star2 + rightCircles * c2}g ✓`,
          ],
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: [
                  { type: 'star', color: PALETTE.gold, badge: `${star2}g` },
                  { type: 'sphere', color: PALETTE.teal, badge: `${c2}g` },
                ],
                right: [{ type: 'cube', color: PALETTE.blue, badge: `${sq2}g`, pop: true }],
                label: `Answer: 1 Square = ${sq2}g`,
              },
            ],
          },
        },
      ],
    },
  }

  // Q3: Difference Comparison: Cube + Pyr = 2 Cyl; Cube + 2 Pyr = 2 Cyl + p -> Pyr = p; given Cyl, find Cube
  const r3 = new SeededRNG(mkId(3))
  const pyr3 = r3.int(4, 9)
  const cyl3 = r3.int(7, 13)
  const cube3 = 2 * cyl3 - pyr3
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'algebra',
    tier: 3,
    subskill: 'Difference Comparison',
    title: 'The Extra Pyramid',
    prompt: 'Two balance scales are perfectly level:',
    clues: [
      'Scale 1: 1 Blue Cube + 1 Coral Pyramid balances 2 Teal Cylinders.',
      `Scale 2: 1 Blue Cube + 2 Coral Pyramids balances 2 Teal Cylinders + a ${pyr3}-gram weight.`,
      `1 Teal Cylinder weighs ${cyl3} grams.`,
    ],
    ask: 'How many grams does 1 Blue Cube weigh?',
    inputType: 'number',
    unit: 'grams',
    answer: String(cube3),
    hint: `Compare Scale 1 and Scale 2! Scale 2 adds 1 extra Pyramid on the left and ${pyr3} grams on the right.`,
    scene: {
      engine: 'scale3d',
      defaultCam: { yaw: 0.25, pitch: 0.32, dist: 17.5 },
      steps: [
        {
          title: 'Setup · Spot What Changed Between Scale 1 and Scale 2',
          text: `Look closely! Scale 2 has EVERYTHING from Scale 1, PLUS 1 extra Coral Pyramid on the left and a ${pyr3}g weight on the right.`,
          equation: `Scale 2 = (Scale 1) + 1 Extra Pyramid on Left + ${pyr3}g on Right`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                ],
                label: 'Scale 1',
              },
              {
                z: 2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'pyramid', color: PALETTE.coral },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal },
                  { type: 'cylinder', color: PALETTE.teal },
                  { type: 'weight', val: `${pyr3}g`, color: PALETTE.slate },
                ],
                label: 'Scale 2',
              },
            ],
          },
        },
        {
          title: `Step 1 · New Balance! Lift Off Matching Shapes → 1 Pyramid = ${pyr3}g`,
          text: `Remove the balanced Scale 1 group (1 Cube + 1 Pyramid on the left, 2 Cylinders on the right). The NEW green scale shows only what is left!`,
          equation: `1 Coral Pyramid = ${pyr3} grams`,
          bullets: [
            `Back scale: Lifting off matching Scale 1 weights from both pans.`,
            `Front NEW scale: Only 1 Coral Pyramid and the ${pyr3}g weight remain!`,
          ],
          data: {
            scales: [
              {
                z: -2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue, lift: true, badge: 'Remove' },
                  { type: 'pyramid', color: PALETTE.coral, lift: true },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal, lift: true, badge: 'Remove' },
                  { type: 'cylinder', color: PALETTE.teal, lift: true },
                  { type: 'weight', val: `${pyr3}g`, color: PALETTE.slate },
                ],
                label: 'Scale 2 (Lift Off Scale 1 Group)',
              },
              {
                z: 2.4,
                highlightNew: true,
                left: [{ type: 'pyramid', color: PALETTE.coral, badge: `${pyr3}g`, pop: true }],
                right: [{ type: 'weight', val: `${pyr3}g`, color: PALETTE.emerald, pop: true }],
                label: `NEW Scale: 1 Pyramid = ${pyr3}g`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Plug Into Scale 1 → 1 Blue Cube = ${cube3}g!`,
          text: `Two Teal Cylinders weigh ${cyl3}g + ${cyl3}g = ${2 * cyl3}g. Since 1 Cube + 1 Pyramid (${pyr3}g) = ${2 * cyl3}g, subtract ${pyr3}g!`,
          equation: `1 Cube = (${cyl3} + ${cyl3}) − ${pyr3} = ${2 * cyl3} − ${pyr3} = ${cube3} grams`,
          bullets: [
            `Right pan: 2 Cylinders = ${cyl3}g + ${cyl3}g = ${2 * cyl3}g.`,
            `Left pan: 1 Cube + ${pyr3}g = ${2 * cyl3}g → 1 Cube = ${cube3}g ✓`,
          ],
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: [
                  { type: 'cube', color: PALETTE.blue, badge: `${cube3}g`, pop: true },
                  { type: 'pyramid', color: PALETTE.coral, badge: `${pyr3}g` },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                ],
                label: `Answer: ${cube3}g + ${pyr3}g = ${2 * cyl3}g`,
              },
            ],
          },
        },
      ],
    },
  }

  // Q4: Group Substitution: 2 Pyramids = m Circles; 1 Square = 2 Pyramids + extra Circles
  const r4 = new SeededRNG(mkId(4))
  const c4 = r4.pick([4, 6, 8])
  const m4 = r4.pick([3, 4])
  const extra4 = r4.pick([1, 2])
  const totalCircles4 = m4 + extra4
  const sq4 = totalCircles4 * c4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'algebra',
    tier: 4,
    subskill: 'Group Substitution',
    title: 'Chain of Scales',
    prompt: 'Two balance scales are perfectly level:',
    clues: [
      `Scale 1: 2 Coral Pyramids balance ${m4} Amber Circles.`,
      `Scale 2: 1 Blue Square balances 2 Coral Pyramids + ${extra4} Amber ${extra4 === 1 ? 'Circle' : 'Circles'}.`,
      `1 Amber Circle weighs ${c4} grams.`,
    ],
    ask: 'How many grams does 1 Blue Square weigh?',
    inputType: 'number',
    unit: 'grams',
    answer: String(sq4),
    hint: `Do not find 1 Pyramid separately—swap the entire pair of 2 Pyramids on Scale 2 directly for ${m4} Circles!`,
    scene: {
      engine: 'scale3d',
      defaultCam: { yaw: 0.25, pitch: 0.32, dist: 18 },
      steps: [
        {
          title: 'Setup · Spot the Matching Pair (2 Pyramids)',
          text: `Scale 1 shows 2 Coral Pyramids = ${m4} Amber Circles. Notice that EXACT pair of 2 Pyramids sitting together on Scale 2!`,
          equation: `2 Pyramids = ${m4} Circles   |   1 Circle = ${c4}g`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'pyramid', color: PALETTE.coral },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: Array.from({ length: m4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: `Scale 1: 2 Pyramids = ${m4} Circles`,
              },
              {
                z: 2.2,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: [
                  { type: 'pyramid', color: PALETTE.coral },
                  { type: 'pyramid', color: PALETTE.coral },
                  ...Array.from({ length: extra4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                ],
                label: `Scale 2: 1 Square = 2 Pyramids + ${extra4} ${extra4 === 1 ? 'Circle' : 'Circles'}`,
              },
            ],
          },
        },
        {
          title: `Step 1 · New Balance! Swap 2 Pyramids → ${m4} Amber Circles`,
          text: `We don't even need the weight of 1 Pyramid! Lift both Pyramids off Scale 2 and drop ${m4} Amber Circles onto the NEW green scale.`,
          equation: `1 Square = (2 Pyramids) + ${extra4} → (${m4} Circles) + ${extra4} = ${totalCircles4} Circles`,
          bullets: [
            `Back scale (Scale 2 before): Lifting off the pair of 2 Pyramids.`,
            `Front NEW scale (After swap): 1 Blue Square balances ${m4} + ${extra4} = ${totalCircles4} Amber Circles!`,
          ],
          data: {
            scales: [
              {
                z: -2.2,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: [
                  { type: 'pyramid', color: PALETTE.coral, lift: true, badge: 'Swap pair!' },
                  { type: 'pyramid', color: PALETTE.coral, lift: true },
                  ...Array.from({ length: extra4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                ],
                label: 'Scale 2 (Before Group Swap)',
              },
              {
                z: 2.4,
                highlightNew: true,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: [
                  ...Array.from({ length: m4 }, (_, idx) => ({
                    type: 'sphere',
                    color: PALETTE.amber,
                    pop: true,
                    badge: idx === 0 ? 'New!' : undefined,
                  })),
                  ...Array.from({ length: extra4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                ],
                label: `NEW Scale: 1 Square = ${totalCircles4} Circles`,
              },
            ],
            swapArrow: { fromZ: -2.2, toZ: 2.4, x: 3.1, label: `2 Pyramids → ${m4} Circles` },
          },
        },
        {
          title: `Step 2 · Multiply ${totalCircles4} Circles × ${c4}g = ${sq4}g!`,
          text: `Each Amber Circle weighs ${c4} grams, so multiply ${totalCircles4} × ${c4}g to weigh the Blue Square!`,
          equation: `1 Square = ${totalCircles4} × ${c4}g = ${sq4} grams`,
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: [{ type: 'cube', color: PALETTE.blue, badge: `${sq4}g`, pop: true }],
                right: Array.from({ length: totalCircles4 }, () => ({
                  type: 'sphere',
                  color: PALETTE.amber,
                  badge: `${c4}g`,
                })),
                label: `Answer: 1 Square = ${sq4}g`,
              },
            ],
          },
        },
      ],
    },
  }

  // Q5: Three-Scale Chain: Star + Dia = s1; Star + 2 Dia = s2; mult Stars = 1 Hexagon
  const r5 = new SeededRNG(mkId(5))
  const star5 = r5.int(6, 11)
  const dia5 = r5.int(4, 9)
  const s1 = star5 + dia5
  const s2 = star5 + 2 * dia5
  const mult5 = r5.pick([3, 4])
  const hex5 = mult5 * star5
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'algebra',
    tier: 5,
    subskill: 'Three-Scale Chain',
    title: 'The Hexagon Vault',
    prompt: 'Three balance scales are perfectly level:',
    clues: [
      `Scale 1: 1 Gold Star + 1 Pink Diamond balances ${s1} grams.`,
      `Scale 2: 1 Gold Star + 2 Pink Diamonds balances ${s2} grams.`,
      `Scale 3: ${mult5} Gold Stars balance 1 Emerald Hexagon.`,
    ],
    ask: 'How many grams does 1 Emerald Hexagon weigh?',
    inputType: 'number',
    unit: 'grams',
    answer: String(hex5),
    hint: `Subtract Scale 1 from Scale 2 to find 1 Pink Diamond (${s2} − ${s1}). Then find 1 Gold Star, and finally 1 Hexagon!`,
    scene: {
      engine: 'scale3d',
      defaultCam: { yaw: 0.25, pitch: 0.32, dist: 18.5 },
      steps: [
        {
          title: 'Setup · Three Connected Scales',
          text: `Follow the chain step-by-step: compare Scale 1 & Scale 2 to unlock 1 Diamond, then unlock 1 Star, then unlock the Hexagon!`,
          equation: `1) Find Diamond  →  2) Find Star  →  3) Find Hexagon`,
          data: {
            scales: [
              {
                z: -3.4,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'diamond', color: PALETTE.pink },
                ],
                right: [{ type: 'weight', val: `${s1}g`, color: PALETTE.slate }],
                label: `Scale 1 (${s1}g)`,
              },
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'diamond', color: PALETTE.pink },
                  { type: 'diamond', color: PALETTE.pink },
                ],
                right: [{ type: 'weight', val: `${s2}g`, color: PALETTE.slate }],
                label: `Scale 2 (${s2}g)`,
              },
              {
                z: 3.4,
                left: Array.from({ length: mult5 }, () => ({ type: 'star', color: PALETTE.gold })),
                right: [{ type: 'hexagon', color: PALETTE.emerald }],
                label: `Scale 3 (${mult5} Stars = 1 Hexagon)`,
              },
            ],
          },
        },
        {
          title: `Step 1 · New Balance! Subtract Scale 1 → 1 Diamond = ${dia5}g`,
          text: `Scale 2 is just Scale 1 (${s1}g) plus 1 extra Pink Diamond. Lift off the Scale 1 group to isolate 1 Diamond on the NEW green scale!`,
          equation: `1 Diamond = ${s2}g − ${s1}g = ${dia5} grams`,
          bullets: [
            `Left side gained 1 extra Pink Diamond.`,
            `Right side gained ${s2} − ${s1} = ${dia5} grams.`,
          ],
          data: {
            scales: [
              {
                z: -2.2,
                left: [
                  { type: 'star', color: PALETTE.gold, lift: true, badge: '−Scale 1' },
                  { type: 'diamond', color: PALETTE.pink, lift: true },
                  { type: 'diamond', color: PALETTE.pink },
                ],
                right: [
                  { type: 'weight', val: `${s1}g`, color: PALETTE.slate, lift: true, badge: `−${s1}g` },
                  { type: 'weight', val: `${dia5}g`, color: PALETTE.emerald },
                ],
                label: 'Scale 2 (Remove Scale 1)',
              },
              {
                z: 2.4,
                highlightNew: true,
                left: [{ type: 'diamond', color: PALETTE.pink, badge: `${dia5}g`, pop: true }],
                right: [{ type: 'weight', val: `${dia5}g`, color: PALETTE.emerald, pop: true }],
                label: `NEW Scale: 1 Diamond = ${dia5}g`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Plug Into Scale 1 → 1 Gold Star = ${star5}g`,
          text: `Now we know 1 Diamond = ${dia5}g! On Scale 1, 1 Gold Star + ${dia5}g = ${s1}g, so subtract ${dia5}g from ${s1}g.`,
          equation: `1 Star = ${s1}g − ${dia5}g = ${star5} grams`,
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: [
                  { type: 'star', color: PALETTE.gold, badge: `${star5}g`, pop: true },
                  { type: 'diamond', color: PALETTE.pink, badge: `${dia5}g` },
                ],
                right: [{ type: 'weight', val: `${s1}g`, color: PALETTE.slate }],
                label: `Scale 1: ${star5}g + ${dia5}g = ${s1}g`,
              },
            ],
          },
        },
        {
          title: `Step 3 · Weigh the Hexagon → ${mult5} × ${star5}g = ${hex5}g!`,
          text: `On Scale 3, 1 Emerald Hexagon balances ${mult5} Gold Stars (${star5}g each). Multiply to get the final answer!`,
          equation: `1 Hexagon = ${mult5} × ${star5}g = ${hex5} grams`,
          data: {
            scales: [
              {
                z: 0,
                highlightNew: true,
                left: Array.from({ length: mult5 }, () => ({
                  type: 'star',
                  color: PALETTE.gold,
                  badge: `${star5}g`,
                })),
                right: [{ type: 'hexagon', color: PALETTE.emerald, badge: `${hex5}g`, pop: true }],
                label: `Answer: 1 Hexagon = ${hex5}g`,
              },
            ],
          },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
