import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

const BEAD_COLORS = [
  { name: 'Red', color: PALETTE.coral },
  { name: 'Blue', color: PALETTE.blue },
  { name: 'Green', color: PALETTE.emerald },
  { name: 'Gold', color: PALETTE.gold },
  { name: 'Pink', color: PALETTE.pink },
]

export function generatePatternsQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:patterns:q${t}`

  // Q1: Growing Block Towers (Arithmetic Sequence: a + (n-1)*d)
  const r1 = new SeededRNG(mkId(1))
  const a1 = r1.int(2, 4)
  const d1 = r1.int(2, 4)
  const targetN1 = r1.int(6, 8)
  const ans1 = a1 + (targetN1 - 1) * d1
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'patterns',
    tier: 1,
    subskill: 'Linear Growth Rule',
    title: 'Growing Block Skyline',
    prompt: 'Maya builds a row of block towers that grow by the same number of blocks every step:',
    clues: [
      `Tower 1 has ${a1} blocks.`,
      `Tower 2 has ${a1 + d1} blocks.`,
      `Tower 3 has ${a1 + 2 * d1} blocks.`,
      `Tower 4 has ${a1 + 3 * d1} blocks.`,
    ],
    ask: `How many blocks will Tower ${targetN1} have?`,
    inputType: 'number',
    unit: 'blocks',
    answer: String(ans1),
    hint: `Each new tower adds +${d1} blocks. From Tower 1 to Tower ${targetN1}, you take ${targetN1 - 1} steps!`,
    scene: {
      engine: 'pattern3d',
      defaultCam: { yaw: 0.25, pitch: 0.28, dist: 17.5 },
      steps: [
        {
          title: 'Setup · Towers 1 to 4',
          text: `Look at the height jump between neighbors: ${a1} → ${a1 + d1} → ${a1 + 2 * d1} → ${a1 + 3 * d1}.`,
          data: { mode: 'towers', a: a1, d: d1, targetN: targetN1, showCount: 4, highlightStep: false },
        },
        {
          title: `Step 1 · Spot the Constant +${d1} Cap`,
          text: `Each tower adds a bright gold cap of +${d1} blocks compared to the tower before it!`,
          data: { mode: 'towers', a: a1, d: d1, targetN: targetN1, showCount: 4, highlightStep: true },
        },
        {
          title: `Step 2 · Extend to Tower ${targetN1} → ${ans1} Blocks!`,
          text: `Start at ${a1} and add ${targetN1 - 1} jumps of ${d1}: ${a1} + (${targetN1 - 1} × ${d1}) = ${ans1} blocks!`,
          data: { mode: 'towers', a: a1, d: d1, targetN: targetN1, showCount: targetN1, highlightStep: true },
        },
      ],
    },
  }

  // Q2: Repeating Bead Necklace (Modulo Cycle)
  const r2 = new SeededRNG(mkId(2))
  const cycleLen = r2.pick([3, 4, 5])
  const cycle = r2.shuffle(BEAD_COLORS).slice(0, cycleLen)
  const beadPos = r2.int(17, 31)
  const fullGroups = Math.floor((beadPos - 1) / cycleLen)
  const remIdx = (beadPos - 1) % cycleLen
  const ansBead = cycle[remIdx]
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'patterns',
    tier: 2,
    subskill: 'Repeating Cycles',
    title: 'The Repeating Bead Necklace',
    prompt: `A bracelet repeats this exact ${cycleLen}-bead color pattern over and over:`,
    clues: [
      `${cycle.map((b) => b.name).join(' → ')} → ${cycle[0].name} → ${cycle[1].name} → ...`,
      `Bead #1 is ${cycle[0].name}, Bead #2 is ${cycle[1].name}, and so on.`,
    ],
    ask: `What color is Bead #${beadPos}?`,
    inputType: 'choice',
    choices: cycle.map((b) => b.name),
    answer: ansBead.name,
    hint: `Group the beads into full trays of ${cycleLen}! How many beads are left over after the last full group of ${cycleLen}?`,
    scene: {
      engine: 'pattern3d',
      defaultCam: { yaw: 0.25, pitch: 0.42, dist: 15.5 },
      steps: [
        {
          title: `Setup · Cycle Length = ${cycleLen} Beads`,
          text: `Every group of ${cycleLen} beads repeats the exact same order: ${cycle.map((b) => b.name).join(', ')}.`,
          data: { mode: 'cycle', cycle, beadPos, fullGroups, remIdx, phase: 0 },
        },
        {
          title: `Step 1 · Pack ${fullGroups} Full Trays (${fullGroups * cycleLen} Beads)`,
          text: `${fullGroups} × ${cycleLen} = ${fullGroups * cycleLen} beads fill ${fullGroups} complete trays!`,
          data: { mode: 'cycle', cycle, beadPos, fullGroups, remIdx, phase: 1 },
        },
        {
          title: `Step 2 · Count ${remIdx + 1} More → Bead #${beadPos} is ${ansBead.name}!`,
          text: `Bead #${beadPos} is position #${remIdx + 1} on the next tray, which is ${ansBead.name}!`,
          data: { mode: 'cycle', cycle, beadPos, fullGroups, remIdx, phase: 2 },
        },
      ],
    },
  }

  // Q3: Triangular Staircase Sum (Gauss 3D Twin-Staircase Proof)
  const r3 = new SeededRNG(mkId(3))
  const n3 = r3.int(5, 8)
  const ans3 = (n3 * (n3 + 1)) / 2
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'patterns',
    tier: 3,
    subskill: 'Triangular Numbers',
    title: `The ${n3}-Step Cube Staircase`,
    prompt: `A 3D staircase is built from columns of unit cubes: Column 1 has 1 cube, Column 2 has 2 cubes, Column 3 has 3 cubes, all the way up to Column ${n3} (${n3} cubes).`,
    clues: [
      `Total cubes = 1 + 2 + 3 + ... + ${n3}.`,
      'Watch the 3D proof to see a shortcut that works for ANY size staircase!',
    ],
    ask: `How many unit cubes are in the ${n3}-step staircase in total?`,
    inputType: 'number',
    unit: 'cubes',
    answer: String(ans3),
    hint: `Pair the first and last columns (1 + ${n3}), or snap an upside-down copy on top to form a ${n3} × ${n3 + 1} rectangle!`,
    scene: {
      engine: 'pattern3d',
      defaultCam: { yaw: 0.35, pitch: 0.32, dist: 15.5 },
      steps: [
        {
          title: `Setup · ${n3}-Column Staircase`,
          text: `The columns have heights 1, 2, 3, ..., ${n3}.`,
          data: { mode: 'staircase', n: n3, phase: 0 },
        },
        {
          title: `Step 1 · Snap an Upside-Down Twin On Top!`,
          text: `Place an identical gold staircase upside-down on top! Together they form a solid ${n3} × ${n3 + 1} rectangle (${n3 * (n3 + 1)} cubes).`,
          data: { mode: 'staircase', n: n3, phase: 1 },
        },
        {
          title: `Step 2 · Divide by 2 → ${n3 * (n3 + 1)} ÷ 2 = ${ans3} Cubes!`,
          text: `Our blue staircase is exactly HALF of that ${n3} × ${n3 + 1} rectangle: ${n3 * (n3 + 1)} ÷ 2 = ${ans3} cubes!`,
          data: { mode: 'staircase', n: n3, phase: 2 },
        },
      ],
    },
  }

  // Q4: Sum of First N Odd Numbers (Growing L-Shells → N^2 Square!)
  const r4 = new SeededRNG(mkId(4))
  const n4 = r4.int(5, 8)
  const lastOdd = 2 * n4 - 1
  const ans4 = n4 * n4
  const oddsList = Array.from({ length: n4 }, (_, i) => 2 * i + 1).join(' + ')
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'patterns',
    tier: 4,
    subskill: 'Odd-Shell Squares',
    title: 'Wrapping Odd L-Shells',
    prompt: 'A tile pattern grows by wrapping odd-numbered L-shaped shells around a corner:',
    clues: [
      'Stage 1: 1 tile (a 1 × 1 square).',
      'Stage 2: add an L-shell of 3 tiles → 1 + 3 = 4 tiles (a 2 × 2 square).',
      'Stage 3: add an L-shell of 5 tiles → 1 + 3 + 5 = 9 tiles (a 3 × 3 square).',
    ],
    ask: `What is the sum of the first ${n4} odd numbers: ${oddsList}?`,
    inputType: 'number',
    unit: 'tiles',
    answer: String(ans4),
    hint: `Every time you wrap the next odd L-shell, it completes the next bigger perfect square! What square does Stage ${n4} make?`,
    scene: {
      engine: 'pattern3d',
      defaultCam: { yaw: 0.48, pitch: 0.58, dist: 14.5 },
      steps: [
        {
          title: 'Setup · First 3 Odd Shells (1 + 3 + 5 = 3 × 3)',
          text: 'Each odd number wraps neatly around the outside as an L-shaped layer!',
          data: { mode: 'oddSquares', n: n4, showShells: 3 },
        },
        {
          title: `Step 1 · Keep Wrapping Up to +${lastOdd}`,
          text: `Adding each next odd shell increases the side length by 1 each time.`,
          data: { mode: 'oddSquares', n: n4, showShells: n4 - 1 },
        },
        {
          title: `Step 2 · Perfect ${n4} × ${n4} Square → ${ans4} Tiles!`,
          text: `The first ${n4} odd numbers snap together into an exact ${n4} × ${n4} square: ${n4} × ${n4} = ${ans4}!`,
          data: { mode: 'oddSquares', n: n4, showShells: n4 },
        },
      ],
    },
  }

  // Q5: Growing Plus-Cross Pattern (1 + 4*(N-1) = 4N - 3)
  const r5 = new SeededRNG(mkId(5))
  const n5 = r5.int(6, 10)
  const ans5 = 1 + 4 * (n5 - 1)
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'patterns',
    tier: 5,
    subskill: 'Center + Arms Formula',
    title: 'The Growing Star Cross',
    prompt: 'A 3D plus-shaped sculpture grows outward equally on all 4 arms:',
    clues: [
      'Stage 1 has 1 center cube (total: 1).',
      'Stage 2 adds 1 cube to each of the 4 sides (total: 5).',
      'Stage 3 adds 1 more cube to the tip of each of the 4 arms (total: 9).',
    ],
    ask: `How many cubes are in Stage ${n5}?`,
    inputType: 'number',
    unit: 'cubes',
    answer: String(ans5),
    hint: `Don't count cube by cube! Keep the 1 gold center cube separate, and see how long each of the 4 arms is at Stage ${n5}!`,
    scene: {
      engine: 'pattern3d',
      defaultCam: { yaw: 0.45, pitch: 0.56, dist: 15.5 },
      steps: [
        {
          title: 'Setup · Stage 3 (1 Center + Four Arms of 2)',
          text: 'At Stage 3, each of the 4 arms has 3 − 1 = 2 cubes, plus 1 center cube → 1 + 4×2 = 9.',
          data: { mode: 'plusCross', stage: 3, targetStage: n5, highlightCenter: false },
        },
        {
          title: `Step 1 · Stage ${n5} Has 4 Arms of Length ${n5 - 1}`,
          text: `At Stage ${n5}, each of the 4 arms grows out to ${n5} − 1 = ${n5 - 1} blue cubes!`,
          data: { mode: 'plusCross', stage: Math.min(n5, 6), targetStage: n5, highlightCenter: true },
        },
        {
          title: `Step 2 · 1 Center + 4 × ${n5 - 1} Arms = ${ans5} Cubes!`,
          text: `4 arms × ${n5 - 1} cubes = ${4 * (n5 - 1)} arm cubes, plus 1 gold center cube = ${ans5} cubes!`,
          data: { mode: 'plusCross', stage: Math.min(n5, 6), targetStage: n5, highlightCenter: true, showFormula: true },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
