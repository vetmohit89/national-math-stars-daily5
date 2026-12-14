import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

export function generateCubesQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:spatial:q${t}`

  // Q1: Solid Pyramid Stack (3-layer or 4-layer)
  const r1 = new SeededRNG(mkId(1))
  const layers1 = r1.pick([3, 4])
  const total1 = layers1 === 3 ? 14 : 30
  const layerText =
    layers1 === 3
      ? 'Bottom: 3 × 3, Middle: 2 × 2, Top: 1 × 1.'
      : 'Bottom: 4 × 4, Layer 2: 3 × 3, Layer 3: 2 × 2, Top: 1 × 1.'
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'spatial',
    tier: 1,
    subskill: 'Layer Counting',
    title: `The ${layers1}-Layer Cube Pyramid`,
    prompt: `Leo builds a solid ${layers1}-layer pyramid out of unit cubes (with no empty gaps inside):`,
    clues: [layerText, 'Remember to count hidden cubes supporting the upper layers!'],
    ask: 'How many unit cubes did Leo use in total?',
    inputType: 'number',
    unit: 'cubes',
    answer: String(total1),
    hint: 'Find the number of cubes in each flat square layer separately, then add them up!',
    scene: {
      engine: 'cubes3d',
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: layers1 === 3 ? 11.5 : 13.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: 'Setup · Inspect the 3D Pyramid',
          text: 'Spin the pyramid around or slide Explode to see the hidden inner cubes!',
          data: { mode: 'pyramid', layers: layers1, highlight: 'all', explode: 0 },
        },
        {
          title: `Step 1 · Bottom Layer (${layers1} × ${layers1} = ${layers1 * layers1})`,
          text: `The bottom flat square is ${layers1} × ${layers1} = ${layers1 * layers1} unit cubes.`,
          data: { mode: 'pyramid', layers: layers1, highlight: 'layer0', explode: 0.4 },
        },
        {
          title: `Step 2 · Next Layer Up (${layers1 - 1} × ${layers1 - 1} = ${(layers1 - 1) * (layers1 - 1)})`,
          text: `Each layer going up shrinks by 1 on each side: ${layers1 === 3 ? '9, then 4, then 1' : '16, then 9, then 4, then 1'}.`,
          data: { mode: 'pyramid', layers: layers1, highlight: 'layer1', explode: 0.45 },
        },
        {
          title: `Step 3 · Add All Layers → ${total1} Cubes`,
          text:
            layers1 === 3
              ? 'Total cubes = 9 + 4 + 1 = 14 unit cubes!'
              : 'Total cubes = 16 + 9 + 4 + 1 = 30 unit cubes!',
          data: { mode: 'pyramid', layers: layers1, highlight: 'all', explode: 0.45 },
        },
      ],
    },
  }

  // Q2: Painted 3x3x3 Cube (parametrically asks for 2 faces, 1 face, or 3 faces)
  const r2 = new SeededRNG(mkId(2))
  const targetFaces2 = r2.pick([2, 1, 2, 3]) as 1 | 2 | 3
  const ans2 = targetFaces2 === 3 ? 8 : targetFaces2 === 2 ? 12 : 6
  const hl2 = targetFaces2 === 3 ? 'corners' : targetFaces2 === 2 ? 'edges' : 'centers'
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'spatial',
    tier: 2,
    subskill: 'Painted 3×3×3 Cube',
    title: `Painted Cube (${targetFaces2} Blue ${targetFaces2 === 1 ? 'Face' : 'Faces'})`,
    prompt:
      'Maya builds a large 3 × 3 × 3 cube from 27 small white unit cubes. She dips the entire outside into blue paint, lets it dry, and breaks it apart.',
    clues: ['Only faces touching the outside of the big cube turn blue.', 'Try sliding Explode to peek inside!'],
    ask: `How many of the 27 small cubes have EXACTLY ${targetFaces2} blue ${targetFaces2 === 1 ? 'face' : 'faces'}?`,
    inputType: 'number',
    unit: 'cubes',
    answer: String(ans2),
    hint:
      targetFaces2 === 3
        ? 'Which cubes sit on 3 outside sides at once? Think about the corners!'
        : targetFaces2 === 2
          ? 'Corners get 3 faces; face-centers get 1 face. Count the middle cube on each of the 12 edges!'
          : 'A cube has 6 big faces. Only the very middle cube of each big face touches just 1 outside side!',
    scene: {
      engine: 'cubes3d',
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: 11.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: 'Setup · Painted 3 × 3 × 3 Cube',
          text: 'All 6 outside sides of the big cube are painted blue; inside faces stay white.',
          data: { mode: 'paintedPrism', nx: 3, ny: 3, nz: 3, paint: PALETTE.blue, highlight: 'all', explode: 0 },
        },
        {
          title: 'Step 1 · Separate by Position (Corners, Edges, Centers)',
          text: 'Exploding the 27 cubes shows 4 types: 8 corners (3 faces), 12 edge-middles (2 faces), 6 face-centers (1 face), and 1 hidden core (0 faces).',
          data: { mode: 'paintedPrism', nx: 3, ny: 3, nz: 3, paint: PALETTE.blue, highlight: 'all', explode: 0.45 },
        },
        {
          title: `Step 2 · Highlight Only ${targetFaces2}-Face Cubes`,
          text:
            targetFaces2 === 3
              ? 'Only the 8 corner cubes glow gold—each touches 3 outside sides!'
              : targetFaces2 === 2
                ? 'Only the 12 edge-middle cubes glow gold—1 on each of the 12 edges!'
                : 'Only the 6 face-center cubes glow gold—1 right in the middle of each of the 6 faces!',
          data: { mode: 'paintedPrism', nx: 3, ny: 3, nz: 3, paint: PALETTE.blue, highlight: hl2, explode: 0.5 },
        },
      ],
    },
  }

  // Q3: Painted Rectangular Prism (nx x ny x nz) — exact 2-face or 1-face count computed mathematically
  const r3 = new SeededRNG(mkId(3))
  const dims3 = r3.pick([
    { nx: 3, ny: 2, nz: 3 }, // 18 cubes: 8 corners, 8 edges, 2 centers
    { nx: 4, ny: 2, nz: 3 }, // 24 cubes: 8 corners, 12 edges, 4 centers
    { nx: 4, ny: 3, nz: 2 }, // 24 cubes: 8 corners, 12 edges, 4 centers
  ])
  const countFaces = (nx: number, ny: number, nz: number, target: number) => {
    let c = 0
    for (let x = 0; x < nx; x++)
      for (let y = 0; y < ny; y++)
        for (let z = 0; z < nz; z++) {
          const f =
            (x === 0 || x === nx - 1 ? 1 : 0) +
            (y === 0 || y === ny - 1 ? 1 : 0) +
            (z === 0 || z === nz - 1 ? 1 : 0)
          if (f === target) c++
        }
    return c
  }
  const ans3 = countFaces(dims3.nx, dims3.ny, dims3.nz, 2)
  const total3 = dims3.nx * dims3.ny * dims3.nz
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'spatial',
    tier: 3,
    subskill: 'Rectangular Prism Paint',
    title: `The Painted ${dims3.nx} × ${dims3.nz} × ${dims3.ny} Block`,
    prompt: `A solid rectangular block is ${dims3.nx} cubes long, ${dims3.nz} cubes deep, and ${dims3.ny} cubes tall (${total3} small cubes total). The entire outside is painted coral red, then taken apart.`,
    clues: [
      `Dimensions: ${dims3.nx} × ${dims3.nz} × ${dims3.ny}.`,
      'Remember: edges of length 2 have NO middle cubes between their two corners!',
    ],
    ask: 'How many of the small cubes have EXACTLY 2 red faces?',
    inputType: 'number',
    unit: 'cubes',
    answer: String(ans3),
    hint: 'Count the middle cubes along each of the 12 edges! An edge of length L has (L − 2) middle cubes.',
    scene: {
      engine: 'cubes3d',
      defaultCam: { yaw: 0.68, pitch: 0.48, dist: 12.2 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: `Setup · ${dims3.nx} × ${dims3.nz} × ${dims3.ny} Block (${total3} Cubes)`,
          text: `Every outside face is painted coral red. Notice the side lengths: ${dims3.nx}, ${dims3.nz}, and ${dims3.ny}.`,
          data: { mode: 'paintedPrism', ...dims3, paint: PALETTE.coral, highlight: 'all', explode: 0 },
        },
        {
          title: 'Step 1 · Corners Get 3 Faces (8 Cubes)',
          text: 'Just like any box, all 8 corners touch 3 outside sides, so they have 3 red faces.',
          data: { mode: 'paintedPrism', ...dims3, paint: PALETTE.coral, highlight: 'corners', explode: 0.4 },
        },
        {
          title: `Step 2 · Count 2-Face Edge Cubes → ${ans3} Cubes!`,
          text: `Each edge of length L contributes (L − 2) edge cubes: 4×(${dims3.nx}−2) + 4×(${dims3.ny}−2) + 4×(${dims3.nz}−2) = ${ans3} cubes!`,
          data: { mode: 'paintedPrism', ...dims3, paint: PALETTE.coral, highlight: 'edges', explode: 0.5 },
        },
      ],
    },
  }

  // Q4: Missing-Corner Surface Area Invariance (2x2x2 or 3x3x3 minus 1 corner)
  const r4 = new SeededRNG(mkId(4))
  const side4 = r4.pick([2, 3])
  const baseArea4 = 6 * side4 * side4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'spatial',
    tier: 4,
    subskill: 'Surface Area Invariance',
    title: `The Missing Corner (${side4} × ${side4} × ${side4})`,
    prompt: `Start with a solid ${side4} × ${side4} × ${side4} cube (${side4 ** 3} unit cubes). Remove 1 corner cube from the top-front-right, leaving ${side4 ** 3 - 1} cubes.`,
    clues: [
      `A full ${side4} × ${side4} × ${side4} cube has 6 sides × ${side4 * side4} squares = ${baseArea4} outer unit squares.`,
      'Now dip the remaining sculpture in green paint.',
    ],
    ask: 'How many small square faces get painted green?',
    inputType: 'number',
    unit: 'faces',
    answer: String(baseArea4),
    hint: 'Pulling 1 corner cube out removes 3 outer square faces, but how many NEW inside walls appear in the dent?',
    scene: {
      engine: 'cubes3d',
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: side4 === 2 ? 10 : 12 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: `Setup · Full Cube Has ${baseArea4} Outer Faces`,
          text: `Each of the 6 sides has ${side4} × ${side4} = ${side4 * side4} small squares → ${baseArea4} faces total.`,
          data: { mode: 'missingCorner', side: side4, highlight: 'full' },
        },
        {
          title: 'Step 1 · Slide Out 1 Corner Cube (−3 Outer Faces)',
          text: 'Watch the corner cube slide away—we lose its 3 outer green squares...',
          data: { mode: 'missingCorner', side: side4, highlight: 'popCorner' },
        },
        {
          title: `Step 2 · 3 New Inner Walls Appear (+3) → Still ${baseArea4}!`,
          text: `Right inside the hollow dent, 3 brand-new walls are exposed! ${baseArea4} − 3 + 3 = ${baseArea4} painted faces!`,
          data: { mode: 'missingCorner', side: side4, highlight: 'dent' },
        },
      ],
    },
  }

  // Q5: Cross-Tunnel Cube (2 tunnels or 3 tunnels through 3x3x3)
  const r5 = new SeededRNG(mkId(5))
  const tunnelCount = r5.pick([2, 3])
  const removed5 = tunnelCount === 2 ? 5 : 7
  const ans5 = 27 - removed5
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'spatial',
    tier: 5,
    subskill: 'Overlapping 3D Tunnels',
    title: tunnelCount === 2 ? 'The Cross-Tunnel Cube' : 'The Triple-Tunnel Cube',
    prompt: 'Start with a solid 3 × 3 × 3 cube (27 unit cubes).',
    clues:
      tunnelCount === 2
        ? [
            'Poke 1 straight tunnel through the center from Front to Back (removing 3 cubes).',
            'Poke a 2nd straight tunnel through the center from Left to Right.',
          ]
        : [
            'Poke 3 straight tunnels through the exact center of the cube:',
            '1st: Front-to-Back, 2nd: Left-to-Right, 3rd: Top-to-Bottom!',
          ],
    ask: 'How many unit cubes are LEFT in the sculpture?',
    inputType: 'number',
    unit: 'cubes',
    answer: String(ans5),
    hint: 'All tunnels share the EXACT SAME center cube! Only subtract the center cube ONCE.',
    scene: {
      engine: 'cubes3d',
      defaultCam: { yaw: 0.68, pitch: 0.42, dist: 12 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: 'Setup · Solid 27-Cube Block',
          text: 'We start with 3 × 3 × 3 = 27 unit cubes.',
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'solid' },
        },
        {
          title: 'Step 1 · First Tunnel Front-to-Back (−3 Cubes)',
          text: 'Punching straight through removes 3 cubes (front center, inside center, back center), leaving 24.',
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'tunnel1' },
        },
        {
          title:
            tunnelCount === 2
              ? 'Step 2 · Second Tunnel Left-to-Right (−2 More!)'
              : 'Step 2 · 2nd & 3rd Tunnels Only Remove 2 More Each!',
          text:
            tunnelCount === 2
              ? 'The inside center is ALREADY empty! So the second tunnel removes only 2 more cubes (3 + 2 = 5 removed).'
              : 'Since the center is ALREADY empty, Left-to-Right removes 2 more and Top-to-Bottom removes 2 more (3 + 2 + 2 = 7 removed)!',
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'tunnel2' },
        },
        {
          title: `Step 3 · 27 − ${removed5} = ${ans5} Cubes Remain!`,
          text: `Spin the sculpture to peek through the tunnels: exactly ${ans5} unit cubes remain!`,
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'done' },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
