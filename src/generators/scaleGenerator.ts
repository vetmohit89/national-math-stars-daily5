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
      defaultCam: { yaw: 0.28, pitch: 0.28, dist: 15.5 },
      steps: [
        {
          title: 'Setup · Two Balanced Scales',
          text: `Scale 1 shows 1 Blue Square = ${k1} Amber Circles. Scale 2 shows 1 Square + 1 Circle = ${total1}g.`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: Array.from({ length: k1 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: 'Scale 1',
              },
              {
                z: 2.2,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'sphere', color: PALETTE.amber },
                ],
                right: [{ type: 'weight', val: `${total1}g`, color: PALETTE.slate }],
                label: 'Scale 2',
              },
            ],
          },
        },
        {
          title: `Step 1 · Swap the Square for ${k1} Circles`,
          text: `Because 1 Square weighs the same as ${k1} Circles, swap out the Blue Square on Scale 2. Now ${k1 + 1} Circles balance ${total1}g.`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [{ type: 'cube', color: PALETTE.blue, ghost: true }],
                right: Array.from({ length: k1 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: `1 Square = ${k1} Circles`,
              },
              {
                z: 2.2,
                left: [
                  ...Array.from({ length: k1 }, () => ({ type: 'sphere', color: PALETTE.amber, pop: true })),
                  { type: 'sphere', color: PALETTE.amber },
                ],
                right: [{ type: 'weight', val: `${total1}g`, color: PALETTE.slate }],
                label: `${k1 + 1} Circles = ${total1}g`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Divide ${total1}g Equally Into ${k1 + 1}`,
          text: `Split ${total1} grams evenly across ${k1 + 1} identical Circles: ${total1} ÷ ${k1 + 1} = ${c1} grams each!`,
          data: {
            scales: [
              {
                z: 0,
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
                label: `1 Circle = ${c1}g`,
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
      defaultCam: { yaw: 0.24, pitch: 0.28, dist: 16.5 },
      steps: [
        {
          title: 'Setup · Inspect Both Scales',
          text: `Scale 1: 1 Star + 1 Circle = 1 Square. Scale 2: 2 Squares = 1 Star + ${rightCircles} Circles.`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'sphere', color: PALETTE.teal },
                ],
                right: [{ type: 'cube', color: PALETTE.blue }],
                label: 'Scale 1',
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
                label: 'Scale 2',
              },
            ],
          },
        },
        {
          title: 'Step 1 · Replace Both Squares',
          text: `Swap each Blue Square on Scale 2 for (1 Star + 1 Circle). Left pan now has 2 Stars + 2 Circles.`,
          data: {
            scales: [
              {
                z: 0,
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
                label: `2 Stars + 2 Circles = 1 Star + ${rightCircles} Circles`,
              },
            ],
          },
        },
        {
          title: 'Step 2 · Cancel Matching Shapes',
          text: `Lift off 1 Star and 2 Circles from BOTH pans. What stays balanced is 1 Star = ${m2} Circles = ${m2} × ${c2}g = ${star2}g!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold, badge: `${star2}g` },
                  { type: 'star', color: PALETTE.gold, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                ],
                right: [
                  { type: 'star', color: PALETTE.gold, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  { type: 'sphere', color: PALETTE.teal, lift: true },
                  ...Array.from({ length: m2 }, () => ({
                    type: 'sphere',
                    color: PALETTE.teal,
                    badge: `${c2}g`,
                  })),
                ],
                label: `1 Star = ${star2}g`,
              },
            ],
          },
        },
        {
          title: 'Step 3 · Find 1 Blue Square',
          text: `Back on Scale 1: 1 Square = 1 Star (${star2}g) + 1 Circle (${c2}g) = ${sq2} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold, badge: `${star2}g` },
                  { type: 'sphere', color: PALETTE.teal, badge: `${c2}g` },
                ],
                right: [{ type: 'cube', color: PALETTE.blue, badge: `${sq2}g`, pop: true }],
                label: `1 Square = ${sq2}g`,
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
      defaultCam: { yaw: 0.25, pitch: 0.28, dist: 16 },
      steps: [
        {
          title: 'Setup · Spot What Changed',
          text: `Scale 2 is just Scale 1 with 1 extra Coral Pyramid on the left and a ${pyr3}g block on the right!`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'cube', color: PALETTE.blue },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal },
                  { type: 'cylinder', color: PALETTE.teal },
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
          title: `Step 1 · Prove 1 Pyramid = ${pyr3}g`,
          text: `Lift off the matching Scale 1 weights from both sides of Scale 2. That leaves 1 Pyramid = ${pyr3} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'cube', color: PALETTE.blue, lift: true },
                  { type: 'pyramid', color: PALETTE.coral, lift: true },
                  { type: 'pyramid', color: PALETTE.coral, badge: `${pyr3}g`, pop: true },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal, lift: true },
                  { type: 'cylinder', color: PALETTE.teal, lift: true },
                  { type: 'weight', val: `${pyr3}g`, color: PALETTE.emerald, pop: true },
                ],
                label: `1 Pyramid = ${pyr3}g`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Plug Into Scale 1 → Cube = ${cube3}g`,
          text: `2 Cylinders weigh ${cyl3}g + ${cyl3}g = ${2 * cyl3}g. Since 1 Cube + ${pyr3}g = ${2 * cyl3}g, 1 Cube = ${2 * cyl3} − ${pyr3} = ${cube3}g!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'cube', color: PALETTE.blue, badge: `${cube3}g`, pop: true },
                  { type: 'pyramid', color: PALETTE.coral, badge: `${pyr3}g` },
                ],
                right: [
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                  { type: 'cylinder', color: PALETTE.teal, badge: `${cyl3}g` },
                ],
                label: `${cube3}g + ${pyr3}g = ${2 * cyl3}g`,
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
      defaultCam: { yaw: 0.25, pitch: 0.28, dist: 16.2 },
      steps: [
        {
          title: 'Setup · Spot the Matching Pair',
          text: `Scale 1 shows 2 Pyramids = ${m4} Circles. That exact pair of 2 Pyramids sits on Scale 2!`,
          data: {
            scales: [
              {
                z: -2.4,
                left: [
                  { type: 'pyramid', color: PALETTE.coral },
                  { type: 'pyramid', color: PALETTE.coral },
                ],
                right: Array.from({ length: m4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                label: 'Scale 1',
              },
              {
                z: 2.2,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: [
                  { type: 'pyramid', color: PALETTE.coral },
                  { type: 'pyramid', color: PALETTE.coral },
                  ...Array.from({ length: extra4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                ],
                label: 'Scale 2',
              },
            ],
          },
        },
        {
          title: `Step 1 · Swap 2 Pyramids for ${m4} Circles`,
          text: `Replace the 2 Pyramids on Scale 2 with ${m4} Circles. Now 1 Square balances ${m4} + ${extra4} = ${totalCircles4} Circles!`,
          data: {
            scales: [
              {
                z: 0,
                left: [{ type: 'cube', color: PALETTE.blue }],
                right: [
                  ...Array.from({ length: m4 }, () => ({ type: 'sphere', color: PALETTE.amber, pop: true })),
                  ...Array.from({ length: extra4 }, () => ({ type: 'sphere', color: PALETTE.amber })),
                ],
                label: `1 Square = ${totalCircles4} Circles`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Multiply ${totalCircles4} × ${c4}g = ${sq4}g`,
          text: `Since each Circle weighs ${c4}g, 1 Square = ${totalCircles4} × ${c4}g = ${sq4} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: [{ type: 'cube', color: PALETTE.blue, badge: `${sq4}g`, pop: true }],
                right: Array.from({ length: totalCircles4 }, () => ({
                  type: 'sphere',
                  color: PALETTE.amber,
                  badge: `${c4}g`,
                })),
                label: `1 Square = ${sq4}g`,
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
      defaultCam: { yaw: 0.25, pitch: 0.3, dist: 17.5 },
      steps: [
        {
          title: 'Setup · Three Connected Scales',
          text: `Scale 1: Star + Diamond = ${s1}g. Scale 2: Star + 2 Diamonds = ${s2}g. Scale 3: ${mult5} Stars = 1 Hexagon.`,
          data: {
            scales: [
              {
                z: -3.2,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'diamond', color: PALETTE.pink },
                ],
                right: [{ type: 'weight', val: `${s1}g`, color: PALETTE.slate }],
                label: 'Scale 1',
              },
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold },
                  { type: 'diamond', color: PALETTE.pink },
                  { type: 'diamond', color: PALETTE.pink },
                ],
                right: [{ type: 'weight', val: `${s2}g`, color: PALETTE.slate }],
                label: 'Scale 2',
              },
              {
                z: 3.2,
                left: Array.from({ length: mult5 }, () => ({ type: 'star', color: PALETTE.gold })),
                right: [{ type: 'hexagon', color: PALETTE.emerald }],
                label: 'Scale 3',
              },
            ],
          },
        },
        {
          title: `Step 1 · Find 1 Diamond (${s2} − ${s1} = ${dia5}g)`,
          text: `Scale 2 has 1 extra Diamond and adds ${s2} − ${s1} = ${dia5}g. So 1 Pink Diamond = ${dia5} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold, lift: true },
                  { type: 'diamond', color: PALETTE.pink, lift: true },
                  { type: 'diamond', color: PALETTE.pink, badge: `${dia5}g`, pop: true },
                ],
                right: [
                  { type: 'weight', val: `${s1}g`, color: PALETTE.slate, lift: true },
                  { type: 'weight', val: `${dia5}g`, color: PALETTE.emerald, pop: true },
                ],
                label: `1 Diamond = ${dia5}g`,
              },
            ],
          },
        },
        {
          title: `Step 2 · Find 1 Star (${s1} − ${dia5} = ${star5}g)`,
          text: `Plug 1 Diamond = ${dia5}g back into Scale 1: 1 Star + ${dia5}g = ${s1}g → 1 Gold Star = ${star5} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: [
                  { type: 'star', color: PALETTE.gold, badge: `${star5}g`, pop: true },
                  { type: 'diamond', color: PALETTE.pink, badge: `${dia5}g` },
                ],
                right: [{ type: 'weight', val: `${s1}g`, color: PALETTE.slate }],
                label: `1 Star = ${star5}g`,
              },
            ],
          },
        },
        {
          title: `Step 3 · Weigh the Hexagon (${mult5} × ${star5}g = ${hex5}g)`,
          text: `On Scale 3, 1 Hexagon balances ${mult5} Gold Stars: ${mult5} × ${star5}g = ${hex5} grams!`,
          data: {
            scales: [
              {
                z: 0,
                left: Array.from({ length: mult5 }, () => ({
                  type: 'star',
                  color: PALETTE.gold,
                  badge: `${star5}g`,
                })),
                right: [{ type: 'hexagon', color: PALETTE.emerald, badge: `${hex5}g`, pop: true }],
                label: `1 Hexagon = ${hex5}g`,
              },
            ],
          },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
