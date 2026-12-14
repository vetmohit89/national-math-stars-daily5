import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

function computeGridDP(w: number, h: number, block?: [number, number]): number[][] {
  const dp: number[][] = Array.from({ length: w + 1 }, () => Array(h + 1).fill(0))
  for (let x = 0; x <= w; x++) {
    for (let y = 0; y <= h; y++) {
      if (block && block[0] === x && block[1] === y) {
        dp[x][y] = 0
        continue
      }
      if (x === 0 && y === 0) dp[x][y] = 1
      else dp[x][y] = (x > 0 ? dp[x - 1][y] : 0) + (y > 0 ? dp[x][y - 1] : 0)
    }
  }
  return dp
}

export function generateCombinatoricsQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:combinatorics:q${t}`

  // Q1: Multiplication Principle (Robot / Ice-Cream Grid)
  const r1 = new SeededRNG(mkId(1))
  const a1 = r1.int(3, 4)
  const b1 = r1.int(3, 5)
  const ans1 = a1 * b1
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'combinatorics',
    tier: 1,
    subskill: 'Multiplication Principle',
    title: 'Build-a-Robot Factory',
    prompt: 'A toy workshop builds mini-robots by picking 1 base color and 1 head color:',
    clues: [
      `There are ${a1} different base colors to choose from.`,
      `There are ${b1} different head colors to choose from.`,
    ],
    ask: 'How many different 2-part robots can the workshop build?',
    inputType: 'number',
    unit: 'robots',
    answer: String(ans1),
    hint: `Every single one of the ${a1} base colors can pair with all ${b1} head colors!`,
    scene: {
      engine: 'combo3d',
      defaultCam: { yaw: 0.48, pitch: 0.45, dist: 14.5 },
      steps: [
        {
          title: `Setup · ${a1} Bases × ${b1} Heads`,
          text: `Let us arrange every possible pair in a neat 3D ${a1} × ${b1} showcase!`,
          data: { mode: 'gridCombo', rows: a1, cols: b1, revealRows: 1 },
        },
        {
          title: `Step 1 · First Row Gives ${b1} Robots`,
          text: `With the first base color, we can top it with any of the ${b1} head colors → ${b1} robots in Row 1.`,
          data: { mode: 'gridCombo', rows: a1, cols: b1, revealRows: Math.min(2, a1) },
        },
        {
          title: `Step 2 · All ${a1} Rows → ${a1} × ${b1} = ${ans1} Robots!`,
          text: `${a1} rows × ${b1} robots per row = ${ans1} unique robots!`,
          data: { mode: 'gridCombo', rows: a1, cols: b1, revealRows: a1 },
        },
      ],
    },
  }

  // Q2: Shortest Grid Paths (Right & Up only)
  const r2 = new SeededRNG(mkId(2))
  const dim2 = r2.pick([
    { w: 2, h: 2 },
    { w: 3, h: 2 },
    { w: 2, h: 3 },
    { w: 3, h: 3 },
  ])
  const dp2 = computeGridDP(dim2.w, dim2.h)
  const ans2 = dp2[dim2.w][dim2.h]
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'combinatorics',
    tier: 2,
    subskill: 'Pascal Grid Paths',
    title: `Ant on a ${dim2.w} × ${dim2.h} Grid`,
    prompt: `An ant starts at the bottom-left corner of a ${dim2.w} × ${dim2.h} grid and wants to reach the top-right flag.`,
    clues: [
      `The ant must walk ${dim2.w} steps Right and ${dim2.h} steps Up in any order.`,
      'It may ONLY move Right or Up along the grid lines (never Left or Down).',
    ],
    ask: 'How many different shortest paths can the ant take?',
    inputType: 'number',
    unit: 'paths',
    answer: String(ans2),
    hint: 'Write "1" at every corner along the bottom edge and left edge. Every other corner is the SUM of the corner to its left and the corner below it!',
    scene: {
      engine: 'combo3d',
      defaultCam: { yaw: 0.45, pitch: 0.56, dist: 13.5 },
      steps: [
        {
          title: `Setup · ${dim2.w} × ${dim2.h} Stepping-Stone Grid`,
          text: 'The ant walks from Start (front-left) to Flag (back-right) using only Right and Up steps.',
          data: { mode: 'gridPaths', w: dim2.w, h: dim2.h, dp: dp2, stage: 0 },
        },
        {
          title: 'Step 1 · Label the Edges With 1',
          text: 'There is only 1 straight way to reach any corner along the bottom edge or left edge.',
          data: { mode: 'gridPaths', w: dim2.w, h: dim2.h, dp: dp2, stage: 1 },
        },
        {
          title: 'Step 2 · Add Left + Below at Every Junction',
          text: 'Watch the 3D pillars rise! Each corner count equals (ways from left) + (ways from below).',
          data: { mode: 'gridPaths', w: dim2.w, h: dim2.h, dp: dp2, stage: 2 },
        },
        {
          title: `Step 3 · Finish Flag = ${ans2} Shortest Paths!`,
          text: `Adding our way all the way to the top-right flag gives exactly ${ans2} different paths!`,
          data: { mode: 'gridPaths', w: dim2.w, h: dim2.h, dp: dp2, stage: 3 },
        },
      ],
    },
  }

  // Q3: Handshakes Around a Table: N friends -> N*(N-1)/2
  const r3 = new SeededRNG(mkId(3))
  const n3 = r3.pick([4, 5, 6, 7])
  const ans3 = (n3 * (n3 - 1)) / 2
  const sumParts = Array.from({ length: n3 - 1 }, (_, i) => n3 - 1 - i).join(' + ')
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'combinatorics',
    tier: 3,
    subskill: 'Pairing & Handshakes',
    title: `${n3} Friends Shake Hands`,
    prompt: `${n3} friends meet around a circular table. Every friend shakes hands with every other friend exactly ONCE.`,
    clues: [
      'Nobody shakes hands with themselves.',
      'A handshake between Friend 1 and Friend 2 counts as 1 handshake (not 2!).',
    ],
    ask: 'How many handshakes happen in total?',
    inputType: 'number',
    unit: 'handshakes',
    answer: String(ans3),
    hint: `Count one person at a time without double-counting: Friend 1 shakes ${n3 - 1} hands, Friend 2 shakes ${n3 - 2} NEW hands, and so on!`,
    scene: {
      engine: 'combo3d',
      defaultCam: { yaw: 0.3, pitch: 0.56, dist: 14 },
      steps: [
        {
          title: `Setup · ${n3} Friends Around the Table`,
          text: `We want to connect every pair of the ${n3} friends with a golden handshake arc.`,
          data: { mode: 'handshakes', n: n3, uptoPerson: 0 },
        },
        {
          title: `Step 1 · Friend 1 Shakes ${n3 - 1} Hands`,
          text: `Friend 1 shakes hands with all ${n3 - 1} other friends (${n3 - 1} golden arcs).`,
          data: { mode: 'handshakes', n: n3, uptoPerson: 1 },
        },
        {
          title: `Step 2 · Friend 2 Adds ${n3 - 2} New Handshakes`,
          text: `Friend 2 already shook hands with Friend 1, so Friend 2 adds ${n3 - 2} NEW arcs!`,
          data: { mode: 'handshakes', n: n3, uptoPerson: 2 },
        },
        {
          title: `Step 3 · Total = ${sumParts} = ${ans3}!`,
          text: `Adding each person's new handshakes gives ${sumParts} = ${ans3} handshakes!`,
          data: { mode: 'handshakes', n: n3, uptoPerson: n3 },
        },
      ],
    },
  }

  // Q4: Color Towers (Ordered Choices with Constraint)
  const r4 = new SeededRNG(mkId(4))
  const towerCase = r4.pick([
    {
      title: 'No-Touch Color Towers',
      colors: 3,
      height: 3,
      rule: 'adjacent', // 3 * 2 * 2 = 12
      ans: 12,
      clue: 'You may reuse colors, EXCEPT two blocks that touch each other CANNOT be the same color!',
      step1: 'Bottom block: 3 color choices (Red, Blue, or Gold).',
      step2: 'Middle block: 2 choices (different from bottom). Top block: 2 choices (different from middle!).',
      formula: '3 × 2 × 2 = 12 towers',
    },
    {
      title: 'All-Different Color Towers',
      colors: 4,
      height: 3,
      rule: 'distinct', // 4 * 3 * 2 = 24
      ans: 24,
      clue: 'Every block in the 3-block tower must be a DIFFERENT color (no repeats allowed!).',
      step1: 'Bottom block: 4 color choices (Red, Blue, Gold, or Emerald).',
      step2: 'Middle block: 3 remaining colors. Top block: 2 remaining colors.',
      formula: '4 × 3 × 2 = 24 towers',
    },
  ])
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'combinatorics',
    tier: 4,
    subskill: 'Constrained Permutations',
    title: towerCase.title,
    prompt: `You have blocks in ${towerCase.colors} different colors and want to stack a 3-block-tall tower.`,
    clues: [towerCase.clue, 'Order matters (Red-on-Blue is different from Blue-on-Red).'],
    ask: 'How many different 3-block towers can you build?',
    inputType: 'number',
    unit: 'towers',
    answer: String(towerCase.ans),
    hint: 'Count your choices from the bottom block upward, then multiply!',
    scene: {
      engine: 'combo3d',
      defaultCam: { yaw: 0.35, pitch: 0.36, dist: 15.5 },
      steps: [
        {
          title: 'Setup · Build Layer by Layer',
          text: `We have ${towerCase.colors} colors and 3 vertical slots (Bottom, Middle, Top).`,
          data: { mode: 'towers', rule: towerCase.rule, colors: towerCase.colors, revealLevel: 1 },
        },
        {
          title: 'Step 1 · Choose the Bottom & Middle Blocks',
          text: `${towerCase.step1} Then pick the middle block without breaking the rule.`,
          data: { mode: 'towers', rule: towerCase.rule, colors: towerCase.colors, revealLevel: 2 },
        },
        {
          title: `Step 2 · Multiply Choices → ${towerCase.formula}!`,
          text: `${towerCase.step2} Total = ${towerCase.formula}!`,
          data: { mode: 'towers', rule: towerCase.rule, colors: towerCase.colors, revealLevel: 3 },
        },
      ],
    },
  }

  // Q5: Blocked Grid Path (Obstacle Puddle on 3x3 or 4x2 grid!)
  const r5 = new SeededRNG(mkId(5))
  const obsCase = r5.pick([
    { w: 3, h: 3, block: [1, 1] as [number, number] }, // 8 paths
    { w: 3, h: 3, block: [2, 1] as [number, number] }, // 11 paths
    { w: 3, h: 3, block: [1, 2] as [number, number] }, // 11 paths
    { w: 4, h: 2, block: [2, 1] as [number, number] }, // 6 paths
  ])
  const dp5 = computeGridDP(obsCase.w, obsCase.h, obsCase.block)
  const ans5 = dp5[obsCase.w][obsCase.h]
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'combinatorics',
    tier: 5,
    subskill: 'Paths Around Obstacles',
    title: 'Avoid the Puddle!',
    prompt: `An ant walks from Start (0, 0) to the Flag (${obsCase.w}, ${obsCase.h}) on a ${obsCase.w} × ${obsCase.h} grid, moving ONLY Right or Up.`,
    clues: [
      `A giant puddle blocks intersection (${obsCase.block[0]}, ${obsCase.block[1]})—which is ${obsCase.block[0]} steps right and ${obsCase.block[1]} ${obsCase.block[1] === 1 ? 'step' : 'steps'} up from Start.`,
      'The ant CANNOT step on the puddle!',
    ],
    ask: 'How many different shortest paths reach the Flag while avoiding the puddle?',
    inputType: 'number',
    unit: 'paths',
    answer: String(ans5),
    hint: 'Use the exact same corner-adding trick (Left + Below), just write "0" at the puddle corner!',
    scene: {
      engine: 'combo3d',
      defaultCam: { yaw: 0.45, pitch: 0.56, dist: 14 },
      steps: [
        {
          title: `Setup · Blocked Corner at (${obsCase.block[0]}, ${obsCase.block[1]})`,
          text: 'The red hazard cone marks the puddle—0 paths are allowed to pass through it!',
          data: { mode: 'gridPaths', w: obsCase.w, h: obsCase.h, block: obsCase.block, dp: dp5, stage: 0 },
        },
        {
          title: 'Step 1 · Label Outer Edges = 1 & Puddle = 0',
          text: 'Start with 1 along the bottom and left edges, and mark the puddle corner with 0.',
          data: { mode: 'gridPaths', w: obsCase.w, h: obsCase.h, block: obsCase.block, dp: dp5, stage: 1 },
        },
        {
          title: 'Step 2 · Fill Remaining Corners Around the Puddle',
          text: 'Every safe corner still equals (left) + (below), using 0 wherever the puddle sits!',
          data: { mode: 'gridPaths', w: obsCase.w, h: obsCase.h, block: obsCase.block, dp: dp5, stage: 2 },
        },
        {
          title: `Step 3 · Finish Flag = ${ans5} Safe Paths!`,
          text: `Adding around the obstacle gives exactly ${ans5} safe shortest paths!`,
          data: { mode: 'gridPaths', w: obsCase.w, h: obsCase.h, block: obsCase.block, dp: dp5, stage: 3 },
        },
      ],
    },
  }

  // Keep PALETTE imported reference clean if unused directly
  void PALETTE

  return [q1, q2, q3, q4, q5]
}
