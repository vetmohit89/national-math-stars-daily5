import type { Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

export function generateGeometryQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:geometry:q${t}`

  // Q1: L-Shape Perimeter Invariance: total W x H with cutout a x b -> Perimeter = 2(W + H)
  const r1 = new SeededRNG(mkId(1))
  const w1 = r1.int(5, 8)
  const h1 = r1.int(4, 7)
  const cutW1 = r1.int(2, w1 - 2)
  const cutH1 = r1.int(1, h1 - 2)
  const perim1 = 2 * (w1 + h1)
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'geometry',
    tier: 1,
    subskill: 'Perimeter Invariance',
    title: 'The L-Shaped Patio',
    prompt: `An L-shaped stone patio is made by cutting a ${cutW1}m × ${cutH1}m rectangular corner out of a ${w1}m × ${h1}m rectangle.`,
    clues: [
      `Total width across the bottom = ${w1} meters.`,
      `Total height up the left side = ${h1} meters.`,
      `The top-right corner notch is ${cutW1}m wide and ${cutH1}m tall.`,
    ],
    ask: 'What is the total perimeter (distance all the way around) of the L-shaped patio?',
    inputType: 'number',
    unit: 'meters',
    answer: String(perim1),
    hint: 'Imagine pushing the two inside notch walls straight outward—they complete the full outer rectangle!',
    scene: {
      engine: 'geom3d',
      defaultCam: { yaw: 0.48, pitch: 0.52, dist: 14 },
      steps: [
        {
          title: `Setup · ${w1} × ${h1} Patio With ${cutW1} × ${cutH1} Notch`,
          text: 'All outer corners are right angles. Watch what happens when we slide the two notch edges outward!',
          data: { mode: 'lperimeter', w: w1, h: h1, cutW: cutW1, cutH: cutH1, phase: 0 },
        },
        {
          title: 'Step 1 · Push the Horizontal Notch Edge Up',
          text: `Sliding the horizontal notch edge (${cutW1}m) up to the top completes the full ${w1}m top edge!`,
          data: { mode: 'lperimeter', w: w1, h: h1, cutW: cutW1, cutH: cutH1, phase: 1 },
        },
        {
          title: `Step 2 · Push the Vertical Notch Edge Right → ${perim1}m!`,
          text: `Sliding the vertical notch edge (${cutH1}m) right completes the full ${h1}m right edge! Perimeter = ${w1} + ${h1} + ${w1} + ${h1} = ${perim1} meters!`,
          data: { mode: 'lperimeter', w: w1, h: h1, cutW: cutW1, cutH: cutH1, phase: 2 },
        },
      ],
    },
  }

  // Q2: Origami Fold & Hole Punch: 2 folds (4 layers) or 3 folds (8 layers) * h holes
  const r2 = new SeededRNG(mkId(2))
  const folds2 = r2.pick([2, 2, 3]) as 2 | 3
  const layers2 = folds2 === 2 ? 4 : 8
  const holes2 = folds2 === 2 ? r2.pick([1, 2, 3]) : r2.pick([1, 2])
  const totalHoles2 = layers2 * holes2
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'geometry',
    tier: 2,
    subskill: 'Origami & Symmetry',
    title: 'Paper Fold Hole Punch',
    prompt: 'Nora takes a square sheet of paper and folds it neatly in half over and over:',
    clues: [
      folds2 === 2
        ? 'She folds it in half TWICE (left-to-right, then bottom-to-top).'
        : 'She folds it in half THREE TIMES in a row.',
      `Then she punches ${holes2} round ${holes2 === 1 ? 'hole' : 'holes'} straight through the middle of the folded packet (not touching any crease).`,
    ],
    ask: 'When Nora unfolds the paper completely flat, how many holes will it have?',
    inputType: 'number',
    unit: 'holes',
    answer: String(totalHoles2),
    hint: `Every single fold DOUBLES the number of paper layers! Count how many layers are stacked after ${folds2} folds.`,
    scene: {
      engine: 'geom3d',
      defaultCam: { yaw: 0.45, pitch: 0.55, dist: 12.5 },
      steps: [
        {
          title: `Setup · Folded Packet (${layers2} Layers, ${holes2} ${holes2 === 1 ? 'Punch' : 'Punches'})`,
          text: `After ${folds2} folds, the paper is ${layers2} layers thick! Each punch goes through all ${layers2} layers.`,
          data: { mode: 'origami', folds: folds2, holes: holes2, unfoldPhase: 0 },
        },
        {
          title: `Step 1 · First Unfold Doubles to ${holes2 * 2} Holes`,
          text: `Opening the last fold reveals mirror-image holes: ${holes2} × 2 = ${holes2 * 2} holes.`,
          data: { mode: 'origami', folds: folds2, holes: holes2, unfoldPhase: 1 },
        },
        {
          title: `Step 2 · Completely Flat → ${totalHoles2} Holes!`,
          text: `Unfolding all ${folds2} creases multiplies by ${layers2}: ${holes2} × ${layers2} = ${totalHoles2} holes!`,
          data: { mode: 'origami', folds: folds2, holes: holes2, unfoldPhase: 2 },
        },
      ],
    },
  }

  // Q3: 3D Cube Net Folding — Opposite Face!
  // Standard cross net:
  //       [top]
  // [left][base][right]
  //       [front]
  //       [lid]
  // Opposites: base <-> lid, top <-> front, left <-> right
  const r3 = new SeededRNG(mkId(3))
  const nums3 = r3.shuffle(['1', '2', '3', '4', '5', '6'])
  const netFaces = {
    top: nums3[0],
    left: nums3[1],
    base: nums3[2],
    right: nums3[3],
    front: nums3[4],
    lid: nums3[5],
  }
  const pairPick = r3.pick([
    { askKey: 'base', oppKey: 'lid' },
    { askKey: 'top', oppKey: 'front' },
    { askKey: 'left', oppKey: 'right' },
  ] as const)
  const askNum = netFaces[pairPick.askKey]
  const ansNum = netFaces[pairPick.oppKey]
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'geometry',
    tier: 3,
    subskill: '3D Cube Nets',
    title: 'Fold the Numbered Cube Net',
    prompt: 'The flat 6-square cross below folds along the creases to form a closed 3D cube:',
    clues: [
      `      [${netFaces.top}]`,
      `  [${netFaces.left}] [${netFaces.base}] [${netFaces.right}]`,
      `      [${netFaces.front}]`,
      `      [${netFaces.lid}]`,
    ],
    codeClues: true,
    ask: `When folded into a 3D cube, which number is on the face OPPOSITE to ${askNum}?`,
    inputType: 'choice',
    choices: ['1', '2', '3', '4', '5', '6'].filter((x) => x !== askNum),
    answer: ansNum,
    hint: `Keep face ${netFaces.base} flat on the table as the bottom, then fold the 4 flaps straight up 90° and close the lid (${netFaces.lid}) over the top!`,
    scene: {
      engine: 'geom3d',
      defaultCam: { yaw: 0.55, pitch: 0.52, dist: 12.5 },
      supportsExplode: true,
      explodeLabel: 'Fold',
      steps: [
        {
          title: 'Setup · Flat 2D Cube Net',
          text: `Face ${netFaces.base} sits in the middle as the floor. Drag the Fold slider or step forward to watch it fold in 3D!`,
          data: { mode: 'cubenet', netFaces, foldProgress: 0, highlightPair: null },
        },
        {
          title: 'Step 1 · Fold the 4 Side Flaps Up 90°',
          text: `Faces ${netFaces.top}, ${netFaces.left}, ${netFaces.right}, and ${netFaces.front} fold up into the 4 vertical walls!`,
          data: { mode: 'cubenet', netFaces, foldProgress: 0.6, highlightPair: null },
        },
        {
          title: `Step 2 · Close the Lid → Opposite of ${askNum} is ${ansNum}!`,
          text: `Opposite pairs on the folded cube are (${netFaces.base} ↔ ${netFaces.lid}), (${netFaces.top} ↔ ${netFaces.front}), and (${netFaces.left} ↔ ${netFaces.right}). Opposite ${askNum} is ${ansNum}!`,
          data: { mode: 'cubenet', netFaces, foldProgress: 1, highlightPair: [pairPick.askKey, pairPick.oppKey] },
        },
      ],
    },
  }

  // Q4: Garden Border Area: S x S inner garden + 1m path all around -> 4S + 4 tiles
  const r4 = new SeededRNG(mkId(4))
  const s4 = r4.int(4, 7)
  const ans4 = 4 * s4 + 4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'geometry',
    tier: 4,
    subskill: 'Framed Area & Corners',
    title: 'The Stone Garden Path',
    prompt: `A square grass garden is ${s4} meters by ${s4} meters. Maya builds a 1-meter-wide stone path completely around the outside of the garden.`,
    clues: [
      `Inner square garden: ${s4}m × ${s4}m.`,
      'The stone path is made of 1m × 1m square stone tiles all around the outside, including the 4 outer corners.',
    ],
    ask: 'How many 1m × 1m stone tiles does Maya need for the path?',
    inputType: 'number',
    unit: 'tiles',
    answer: String(ans4),
    hint: `Put ${s4} tiles along each of the 4 straight sides—and don't forget the 4 corner tiles!`,
    scene: {
      engine: 'geom3d',
      defaultCam: { yaw: 0.55, pitch: 0.58, dist: 14.5 },
      steps: [
        {
          title: `Setup · ${s4} × ${s4} Garden + 1-Tile Border`,
          text: `Notice the full outer square has side length ${s4} + 2 = ${s4 + 2} meters!`,
          data: { mode: 'border', side: s4, phase: 0 },
        },
        {
          title: `Step 1 · Four Straight Side Strips (4 × ${s4} = ${4 * s4})`,
          text: `Each of the 4 sides of the garden needs a strip of ${s4} stone tiles → 4 × ${s4} = ${4 * s4} tiles.`,
          data: { mode: 'border', side: s4, phase: 1 },
        },
        {
          title: `Step 2 · Add the 4 Corner Tiles → ${ans4} Tiles!`,
          text: `Add the 4 bright gold corner tiles: ${4 * s4} + 4 = ${ans4} tiles! (Also check: ${s4 + 2}×${s4 + 2} − ${s4}×${s4} = ${(s4 + 2) ** 2} − ${s4 ** 2} = ${ans4}.)`,
          data: { mode: 'border', side: s4, phase: 2 },
        },
      ],
    },
  }

  // Q5: Domino Tiling with Pond Cutout: W x H outer minus p x q inner pond, covered by 2x1 bricks
  const r5 = new SeededRNG(mkId(5))
  const tileCase = r5.pick([
    { w: 6, h: 4, pw: 2, ph: 2 }, // (24 - 4)/2 = 10
    { w: 6, h: 6, pw: 2, ph: 2 }, // (36 - 4)/2 = 16
    { w: 8, h: 4, pw: 4, ph: 2 }, // (32 - 8)/2 = 12
    { w: 8, h: 6, pw: 4, ph: 2 }, // (48 - 8)/2 = 20
  ])
  const outerArea = tileCase.w * tileCase.h
  const pondArea = tileCase.pw * tileCase.ph
  const remArea = outerArea - pondArea
  const bricks = remArea / 2
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'geometry',
    tier: 5,
    subskill: 'Cutout Area & Tiling',
    title: 'Domino Courtyard Tiling',
    prompt: `A rectangular courtyard is ${tileCase.w}m × ${tileCase.h}m with a ${tileCase.pw}m × ${tileCase.ph}m rectangular pond in the center.`,
    clues: [
      'Builders tile every square meter AROUND the pond using 2m × 1m rectangular bricks.',
      'Each brick covers exactly 2 square meters with no overlaps or gaps.',
    ],
    ask: 'How many 2m × 1m bricks are needed to tile the courtyard around the pond?',
    inputType: 'number',
    unit: 'bricks',
    answer: String(bricks),
    hint: `Find the area to be tiled first: (${tileCase.w} × ${tileCase.h}) − (${tileCase.pw} × ${tileCase.ph}). Then divide by 2!`,
    scene: {
      engine: 'geom3d',
      defaultCam: { yaw: 0.5, pitch: 0.58, dist: 15.5 },
      steps: [
        {
          title: `Setup · ${tileCase.w} × ${tileCase.h} Courtyard With ${tileCase.pw} × ${tileCase.ph} Pond`,
          text: `Total courtyard area is ${tileCase.w} × ${tileCase.h} = ${outerArea} sq m. The blue pond takes up ${tileCase.pw} × ${tileCase.ph} = ${pondArea} sq m.`,
          data: { mode: 'tiling', ...tileCase, phase: 0 },
        },
        {
          title: `Step 1 · Remaining Area = ${outerArea} − ${pondArea} = ${remArea} sq m`,
          text: `Subtracting the pond leaves exactly ${remArea} unit squares to cover with bricks.`,
          data: { mode: 'tiling', ...tileCase, phase: 1 },
        },
        {
          title: `Step 2 · Cover With 2×1 Bricks → ${remArea} ÷ 2 = ${bricks} Bricks!`,
          text: `Each 2×1 domino brick covers 2 squares, so we need ${remArea} ÷ 2 = ${bricks} bricks!`,
          data: { mode: 'tiling', ...tileCase, phase: 2 },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
