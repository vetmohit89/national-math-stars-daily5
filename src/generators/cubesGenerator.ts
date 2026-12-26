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
  const pyramidSteps = [
    {
      title: 'Setup · Inspect the 3D Pyramid',
      text: 'Spin the pyramid around or slide Explode to peek at the hidden cubes underneath the top layers!',
      equation: layers1 === 3 ? '3 layers: 3×3, 2×2, 1×1' : '4 layers: 4×4, 3×3, 2×2, 1×1',
      data: { mode: 'pyramid', layers: layers1, highlight: 'all', explode: 0 },
    },
    ...Array.from({ length: layers1 }, (_, ly) => {
      const n = layers1 - ly
      const layerName =
        ly === 0
          ? 'Bottom Layer'
          : ly === layers1 - 1
            ? 'Top Layer'
            : `Layer ${ly + 1}`
      return {
        title: `Step ${ly + 1} · Count ${layerName} (${n} × ${n} = ${n * n})`,
        text: `Look at this flat square slice all by itself: ${n} rows of ${n} cubes = ${n * n} unit cubes.`,
        equation: `${layerName}: ${n} × ${n} = ${n * n} cubes`,
        data: { mode: 'pyramid', layers: layers1, highlight: `layer${ly}`, explode: 0.48 },
      }
    }),
    {
      title: `Final Step · Add Every Layer Together → ${total1} Cubes!`,
      text: 'Now add the cubes from every flat layer together to get the grand total!',
      equation:
        layers1 === 3
          ? '9 + 4 + 1 = 14 unit cubes'
          : '16 + 9 + 4 + 1 = 30 unit cubes',
      bullets:
        layers1 === 3
          ? ['Bottom (Blue): 3 × 3 = 9 cubes', 'Middle (Teal): 2 × 2 = 4 cubes', 'Top (Amber): 1 × 1 = 1 cube']
          : [
              'Bottom (Blue): 4 × 4 = 16 cubes',
              'Layer 2 (Teal): 3 × 3 = 9 cubes',
              'Layer 3 (Amber): 2 × 2 = 4 cubes',
              'Top (Green): 1 × 1 = 1 cube',
            ],
      data: {
        mode: 'pyramid',
        layers: layers1,
        highlight: 'all',
        explode: 0.52,
        showLayerCounts: true,
        summaryLabel: `Total = ${total1} cubes!`,
      },
    },
  ]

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
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: layers1 === 3 ? 12.2 : 14.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: pyramidSteps,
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
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: 12.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: 'Setup · Painted 3 × 3 × 3 Cube (27 Small Cubes)',
          text: 'Every outside square turns blue, while faces hidden inside stay white. Let us sort all 27 cubes by how many painted faces they touch!',
          equation: '3 × 3 × 3 = 27 small cubes total',
          data: { mode: 'paintedPrism', nx: 3, ny: 3, nz: 3, paint: PALETTE.blue, highlight: 'all', explode: 0 },
        },
        {
          title: 'Step 1 · Color-Code Every Cube by How Many Painted Faces It Has!',
          text: 'Watch the 3D cube explode into 4 color groups! Where a small cube sits decides how many outside faces get painted:',
          equation: '8 Corners + 12 Edges + 6 Centers + 1 Hidden Core = 27 cubes',
          legend: [
            { label: '3 faces · 8 Corners', color: PALETTE.coral },
            { label: '2 faces · 12 Edges', color: PALETTE.gold },
            { label: '1 face · 6 Face Centers', color: PALETTE.emerald },
            { label: '0 faces · 1 Hidden Core', color: PALETTE.slate },
          ],
          data: {
            mode: 'paintedPrism',
            nx: 3,
            ny: 3,
            nz: 3,
            paint: PALETTE.blue,
            highlight: 'byCount',
            explode: 0.52,
          },
        },
        {
          title: `Step 2 · Count ONLY the ${targetFaces2}-Face Cubes (Numbered 1 to ${ans2}!)`,
          text:
            targetFaces2 === 3
              ? 'Only the 8 corner cubes glow gold—spin the cube to count #1 through #8 (4 on top + 4 on bottom)!'
              : targetFaces2 === 2
                ? 'Only the 12 edge-middle cubes glow gold—spin the cube to count #1 through #12 (1 middle cube on each of the 12 edges)!'
                : 'Only the 6 face-center cubes glow gold—spin the cube to count #1 through #6 (1 center cube on each of the 6 faces)!',
          equation:
            targetFaces2 === 3
              ? '4 top corners + 4 bottom corners = 8 cubes'
              : targetFaces2 === 2
                ? '12 edges × 1 middle cube each = 12 cubes'
                : '6 big faces × 1 center cube each = 6 cubes',
          bullets:
            targetFaces2 === 3
              ? ['Top layer has 4 corners; bottom layer has 4 corners.', 'Each corner touches 3 outside faces (e.g., Top + Front + Right).']
              : targetFaces2 === 2
                ? ['4 top edges + 4 middle vertical edges + 4 bottom edges = 12 edges.', 'Each edge-middle cube touches exactly 2 outside faces!']
                : ['Front, Back, Left, Right, Top, and Bottom — 6 big faces total.', 'The single center cube on each face touches just 1 outside face!'],
          data: {
            mode: 'paintedPrism',
            nx: 3,
            ny: 3,
            nz: 3,
            paint: PALETTE.blue,
            highlight: hl2,
            explode: 0.56,
            showNumbers: true,
            summaryLabel: `${ans2} cubes with ${targetFaces2} blue ${targetFaces2 === 1 ? 'face' : 'faces'}!`,
          },
        },
      ],
    },
  }

  // Q3: Painted Rectangular Prism (nx x ny x nz) — exact 2-face count computed mathematically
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
  const corners3 = countFaces(dims3.nx, dims3.ny, dims3.nz, 3)
  const ans3 = countFaces(dims3.nx, dims3.ny, dims3.nz, 2)
  const centers3 = countFaces(dims3.nx, dims3.ny, dims3.nz, 1)
  const core3 = countFaces(dims3.nx, dims3.ny, dims3.nz, 0)
  const total3 = dims3.nx * dims3.ny * dims3.nz
  const ex = Math.max(0, dims3.nx - 2)
  const ey = Math.max(0, dims3.ny - 2)
  const ez = Math.max(0, dims3.nz - 2)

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
      defaultCam: { yaw: 0.68, pitch: 0.48, dist: 13.2 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: `Setup · ${dims3.nx} × ${dims3.nz} × ${dims3.ny} Block (${total3} Cubes)`,
          text: `Every outside face is painted coral red. Notice the 3 side lengths: length = ${dims3.nx}, depth = ${dims3.nz}, height = ${dims3.ny}.`,
          equation: `${dims3.nx} × ${dims3.nz} × ${dims3.ny} = ${total3} total cubes`,
          data: { mode: 'paintedPrism', ...dims3, paint: PALETTE.coral, highlight: 'all', explode: 0 },
        },
        {
          title: 'Step 1 · Color-Code All Cubes by Painted Face Count!',
          text: 'Exploding the block shows every group by color so you can tell corners (3 faces), edges (2 faces), and centers (1 face) apart instantly!',
          equation: `${corners3} Corners + ${ans3} Edges + ${centers3} Centers${core3 > 0 ? ` + ${core3} Core` : ''} = ${total3} cubes`,
          legend: [
            { label: `3 faces · ${corners3} Corners`, color: PALETTE.coral },
            { label: `2 faces · ${ans3} Edges`, color: PALETTE.gold },
            { label: `1 face · ${centers3} Centers`, color: PALETTE.emerald },
          ],
          data: { mode: 'paintedPrism', ...dims3, paint: PALETTE.coral, highlight: 'byCount', explode: 0.52 },
        },
        {
          title: `Step 2 · Count ONLY the 2-Face Edge Cubes (#1 to #${ans3})!`,
          text: `Spin the 3D block to count every numbered gold edge cube (#1 through #${ans3})! On an edge of length L, remove the 2 corners to leave (L − 2) edge cubes:`,
          equation: `4×(${dims3.nx}−2) + 4×(${dims3.nz}−2) + 4×(${dims3.ny}−2) = ${4 * ex} + ${4 * ez} + ${4 * ey} = ${ans3} cubes`,
          bullets: [
            `4 Length edges (size ${dims3.nx}): 4 × ${ex} = ${4 * ex} edge cubes`,
            `4 Depth edges (size ${dims3.nz}): 4 × ${ez} = ${4 * ez} edge cubes`,
            `4 Height edges (size ${dims3.ny}): 4 × ${ey} = ${4 * ey} edge cubes`,
          ],
          data: {
            mode: 'paintedPrism',
            ...dims3,
            paint: PALETTE.coral,
            highlight: 'edges',
            explode: 0.58,
            showNumbers: true,
            summaryLabel: `${ans3} cubes with 2 red faces!`,
          },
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
      defaultCam: { yaw: 0.65, pitch: 0.45, dist: side4 === 2 ? 10.5 : 12.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: `Setup · Full Cube Has ${baseArea4} Outer Faces`,
          text: `Before removing any corner, each of the 6 big sides has ${side4} × ${side4} = ${side4 * side4} small squares.`,
          equation: `6 sides × ${side4 * side4} squares = ${baseArea4} painted faces`,
          data: { mode: 'missingCorner', side: side4, highlight: 'full' },
        },
        {
          title: 'Step 1 · Slide Out 1 Corner Cube (−3 Outer Squares)',
          text: 'Watch the corner cube slide away! We lose its 3 outside green squares (top, front, and right)...',
          equation: `${baseArea4} − 3 lost outer faces = ${baseArea4 - 3} (so far)`,
          data: { mode: 'missingCorner', side: side4, highlight: 'popCorner' },
        },
        {
          title: `Step 2 · 3 Brand-New Inside Walls Appear (+3) → Still ${baseArea4}!`,
          text: `Look at the 3 golden walls revealed inside the corner dent! They replace the exact 3 faces we lost, so the total stays ${baseArea4}!`,
          equation: `${baseArea4} − 3 + 3 = ${baseArea4} painted faces (unchanged!)`,
          bullets: [
            'Lost: 3 outside faces on the removed corner cube.',
            'Gained: 3 new inside walls (floor, back wall, side wall) in the dent.',
          ],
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
      defaultCam: { yaw: 0.68, pitch: 0.42, dist: 12.5 },
      supportsExplode: true,
      explodeLabel: 'Explode',
      steps: [
        {
          title: 'Setup · Solid 27-Cube Block',
          text: 'We begin with a solid 3 × 3 × 3 cube made of 27 unit cubes.',
          equation: 'Start = 3 × 3 × 3 = 27 cubes',
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'solid' },
        },
        {
          title: 'Step 1 · First Tunnel Front-to-Back (−3 Cubes)',
          text: 'Punching straight through the middle pushes out 3 red cubes: Front center, Inside center, and Back center.',
          equation: 'Removed so far = 3 cubes  (27 − 3 = 24 left)',
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'tunnel1' },
        },
        {
          title:
            tunnelCount === 2
              ? 'Step 2 · Second Tunnel Removes Only 2 More Cubes!'
              : 'Step 2 · Each Extra Tunnel Removes Only 2 More Cubes!',
          text:
            tunnelCount === 2
              ? 'Careful! The gold center cube is ALREADY gone from Tunnel 1! So Left-to-Right only removes 2 more cubes (left center + right center).'
              : 'Careful! The gold center cube is ALREADY gone from Tunnel 1! So Left-to-Right removes 2 more and Top-to-Bottom removes 2 more.',
          equation:
            tunnelCount === 2
              ? 'Total removed = 3 + 2 = 5 cubes (not 6!)'
              : 'Total removed = 3 + 2 + 2 = 7 cubes (not 9!)',
          bullets: [
            'Tunnel 1 (Front-to-Back): 3 cubes removed (includes the shared center).',
            tunnelCount === 2
              ? 'Tunnel 2 (Left-to-Right): only 2 new cubes removed!'
              : 'Tunnel 2 (Left-to-Right) + Tunnel 3 (Top-to-Bottom): 2 + 2 = 4 new cubes removed!',
          ],
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'tunnel2' },
        },
        {
          title: `Step 3 · Final Count → 27 − ${removed5} = ${ans5} Cubes Left!`,
          text: `Spin the sculpture to look straight through the empty tunnels: exactly ${ans5} unit cubes remain!`,
          equation: `27 − ${removed5} = ${ans5} cubes left`,
          data: { mode: 'tunnel333', tunnels: tunnelCount, highlight: 'done' },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
