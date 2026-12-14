import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

const NAME_SETS = [
  ['Ava', 'Ben', 'Cara', 'Diego', 'Eli'],
  ['Maya', 'Noah', 'Priya', 'Leo', 'Zoe'],
  ['Hana', 'Omar', 'Tess', 'Kai', 'Milo'],
  ['Sora', 'Jude', 'Nora', 'Finn', 'Ruby'],
]

const COLOR_BLOCKS = [
  { name: 'Red', color: PALETTE.coral },
  { name: 'Blue', color: PALETTE.blue },
  { name: 'Green', color: PALETTE.emerald },
  { name: 'Gold', color: PALETTE.gold },
  { name: 'Pink', color: PALETTE.pink },
]

const ANIMAL_SETS = [
  ['Fox', 'Owl', 'Dog', 'Cat'],
  ['Bear', 'Duck', 'Frog', 'Hawk'],
  ['Wolf', 'Deer', 'Hare', 'Lynx'],
]

const GEM_SETS = [
  [
    { name: 'Topaz', color: PALETTE.amber },
    { name: 'Ruby', color: PALETTE.coral },
    { name: 'Emerald', color: PALETTE.emerald },
    { name: 'Sapphire', color: PALETTE.blue },
    { name: 'Opal', color: PALETTE.slate },
  ],
  [
    { name: 'Amber', color: PALETTE.amber },
    { name: 'Garnet', color: PALETTE.coral },
    { name: 'Jade', color: PALETTE.emerald },
    { name: 'Cobalt', color: PALETTE.blue },
    { name: 'Pearl', color: PALETTE.slate },
  ],
]

export function generateLogicQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:logic:q${t}`

  // Q1: 4-Block Row Elimination — deterministic unique order [A, B, C, D]
  const r1 = new SeededRNG(mkId(1))
  const cols1 = r1.shuffle(COLOR_BLOCKS).slice(0, 4)
  const [cA, cB, cC, cD] = cols1
  const askSlot1 = r1.pick([0, 2]) // ask Slot 1 (cA) or Slot 3 (cC)
  const ans1 = askSlot1 === 0 ? cA.name : cC.name
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'logic',
    tier: 1,
    subskill: 'Elimination',
    title: 'Four-Block Lineup',
    prompt: `Four colored blocks—${cols1.map((x) => x.name).join(', ')}—sit in a row from Slot 1 (left) to Slot 4 (right).`,
    clues: [
      `${cA.name} sits immediately to the left of ${cB.name}.`,
      `${cD.name} is in Slot 4.`,
      `${cC.name} is NOT in Slot 1.`,
    ],
    ask: `Which color is in Slot ${askSlot1 + 1}?`,
    inputType: 'choice',
    choices: cols1.map((x) => x.name),
    answer: ans1,
    hint: `${cD.name} takes Slot 4. Where must the pair [${cA.name}, ${cB.name}] sit so that ${cC.name} is not stuck in Slot 1?`,
    scene: {
      engine: 'logic3d',
      defaultCam: { yaw: 0.22, pitch: 0.34, dist: 14.5 },
      steps: [
        {
          title: 'Setup · 4 Numbered Pedestals',
          text: `Place ${cols1.map((x) => x.name).join(', ')} on Slots 1 to 4.`,
          data: { slots: 4, layout: 'row', items: [] },
        },
        {
          title: `Step 1 · Lock ${cD.name} in Slot 4`,
          text: `Clue 2 fixes ${cD.name} in Slot 4. Only Slots 1, 2, and 3 are open.`,
          data: { slots: 4, layout: 'row', items: [{ slot: 3, name: cD.name, color: cD.color }] },
        },
        {
          title: `Step 2 · Test [${cA.name}, ${cB.name}] in Slots 2–3 (Fails!)`,
          text: `That forces ${cC.name} into Slot 1—breaking Clue 3!`,
          data: {
            slots: 4,
            layout: 'row',
            items: [
              { slot: 0, name: `${cC.name} ✗`, color: cC.color, bad: true },
              { slot: 1, name: cA.name, color: cA.color },
              { slot: 2, name: cB.name, color: cB.color },
              { slot: 3, name: cD.name, color: cD.color },
            ],
          },
        },
        {
          title: `Step 3 · Lock Unique Order → Slot ${askSlot1 + 1} is ${ans1}!`,
          text: `So [${cA.name}, ${cB.name}] take Slots 1–2 and ${cC.name} takes Slot 3. Answer: ${ans1}!`,
          data: {
            slots: 4,
            layout: 'row',
            items: [
              { slot: 0, name: askSlot1 === 0 ? `${cA.name} ★` : cA.name, color: cA.color, winner: askSlot1 === 0 },
              { slot: 1, name: cB.name, color: cB.color },
              { slot: 2, name: askSlot1 === 2 ? `${cC.name} ★` : cC.name, color: cC.color, winner: askSlot1 === 2 },
              { slot: 3, name: cD.name, color: cD.color },
            ],
            links: [{ from: 0, to: 1, color: PALETTE.emerald }],
          },
        },
      ],
    },
  }

  // Q2: 5 Friends Two-Case Branching — guaranteed unique: [C, A, B, D, E]
  const r2 = new SeededRNG(mkId(2))
  const names2 = r2.shuffle(r2.pick(NAME_SETS))
  const [nC, nA, nB, nD, nE] = names2
  const askChair2 = r2.pick([2, 4]) // Chair 3 (nB) or Chair 5 (nE)
  const ans2 = askChair2 === 2 ? nB : nE
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'logic',
    tier: 2,
    subskill: 'Two-Case Branching',
    title: 'Five Friends in a Row',
    prompt: `Five friends—${names2.join(', ')}—sit in Chairs 1 to 5 from left to right.`,
    clues: [
      `${nA} sits immediately to the left of ${nB}.`,
      `${nC} sits at one of the two ends (Chair 1 or Chair 5).`,
      `Exactly 2 people sit between ${nC} and ${nD}.`,
      `${nB} does not sit next to ${nC}.`,
    ],
    ask: `Who sits in Chair ${askChair2 + 1}?`,
    inputType: 'choice',
    choices: names2,
    answer: ans2,
    hint: `Test both ends for ${nC} (Chair 1 and Chair 5). One of them forces ${nB} to sit right next to ${nC}!`,
    scene: {
      engine: 'logic3d',
      defaultCam: { yaw: 0.18, pitch: 0.34, dist: 16.5 },
      steps: [
        {
          title: 'Setup · 5 Numbered Chairs',
          text: `${nC} sits at an end (1 or 5) with 2 chairs between ${nC} and ${nD}.`,
          data: { slots: 5, layout: 'row', items: [] },
        },
        {
          title: `Step 1 · Try ${nC} = Chair 5 (Fails!)`,
          text: `Then ${nD} must be at Chair 2. The only adjacent pair for [${nA}, ${nB}] is Chairs 3–4, putting ${nB} next to ${nC}! Eliminated.`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: nE, color: PALETTE.slate },
              { slot: 1, name: nD, color: PALETTE.teal },
              { slot: 2, name: nA, color: PALETTE.pink },
              { slot: 3, name: `${nB} ✗`, color: PALETTE.blue, bad: true },
              { slot: 4, name: `${nC} ✗`, color: PALETTE.amber, bad: true },
            ],
            links: [{ from: 3, to: 4, color: PALETTE.coral }],
          },
        },
        {
          title: `Step 2 · Lock ${nC} in Chair 1 & ${nD} in Chair 4`,
          text: `Leaving 2 chairs between them puts ${nD} in Chair 4.`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: nC, color: PALETTE.amber },
              { slot: 3, name: nD, color: PALETTE.teal },
            ],
            links: [{ from: 0, to: 3, color: PALETTE.amber }],
          },
        },
        {
          title: `Step 3 · Complete the Row → Chair ${askChair2 + 1} is ${ans2}!`,
          text: `Adjacent open chairs are 2–3 for [${nA}, ${nB}], leaving Chair 5 for ${nE}. Order: ${nC}, ${nA}, ${nB}, ${nD}, ${nE}!`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: nC, color: PALETTE.amber },
              { slot: 1, name: nA, color: PALETTE.pink },
              { slot: 2, name: askChair2 === 2 ? `${nB} ★` : nB, color: PALETTE.blue, winner: askChair2 === 2 },
              { slot: 3, name: nD, color: PALETTE.teal },
              { slot: 4, name: askChair2 === 4 ? `${nE} ★` : nE, color: PALETTE.slate, winner: askChair2 === 4 },
            ],
            links: [{ from: 1, to: 2, color: PALETTE.emerald }],
          },
        },
      ],
    },
  }

  // Q3: 4-Floor Vertical Tower — guaranteed unique: [Floor1=A0, Floor2=A1, Floor3=A2, Floor4=A3]
  const r3 = new SeededRNG(mkId(3))
  const animals = r3.shuffle(r3.pick(ANIMAL_SETS))
  const [a1, a2, a3, a4] = animals
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'logic',
    tier: 3,
    subskill: 'Vertical Ordering',
    title: 'The 4-Floor Animal Tower',
    prompt: `${animals.join(', ')} each live on a different floor of a 4-story tower (Floor 1 = bottom, Floor 4 = top).`,
    clues: [
      `${a2} lives higher than ${a1}.`,
      `${a3} lives on the floor directly below ${a4}.`,
      `${a1} lives on Floor 1.`,
      `${a2} does NOT live on Floor 4.`,
    ],
    ask: 'Who lives on Floor 4 (the top floor)?',
    inputType: 'choice',
    choices: animals,
    answer: a4,
    hint: `${a1} is on Floor 1. Where must the stacked pair [${a3} below ${a4}] sit so ${a2} is NOT forced onto Floor 4?`,
    scene: {
      engine: 'logic3d',
      defaultCam: { yaw: 0.45, pitch: 0.22, dist: 14.5 },
      steps: [
        {
          title: 'Setup · 4-Story Tower',
          text: 'Floor 1 is the ground floor and Floor 4 is the top penthouse.',
          data: { slots: 4, layout: 'tower', items: [] },
        },
        {
          title: `Step 1 · Place ${a1} on Floor 1`,
          text: `Clue 3 locks ${a1} onto Floor 1. Floors 2, 3, and 4 remain.`,
          data: { slots: 4, layout: 'tower', items: [{ slot: 0, name: a1, color: PALETTE.coral }] },
        },
        {
          title: `Step 2 · Test ${a3}=2, ${a4}=3 (Fails!)`,
          text: `That forces ${a2} onto Floor 4—breaking Clue 4!`,
          data: {
            slots: 4,
            layout: 'tower',
            items: [
              { slot: 0, name: a1, color: PALETTE.coral },
              { slot: 1, name: a3, color: PALETTE.amber },
              { slot: 2, name: a4, color: PALETTE.blue },
              { slot: 3, name: `${a2} ✗`, color: PALETTE.indigo, bad: true },
            ],
          },
        },
        {
          title: `Step 3 · ${a4} Takes Floor 4!`,
          text: `Putting ${a3}=3 and ${a4}=4 leaves Floor 2 for ${a2} (above ${a1} and not on Floor 4). Answer: ${a4}!`,
          data: {
            slots: 4,
            layout: 'tower',
            items: [
              { slot: 0, name: a1, color: PALETTE.coral },
              { slot: 1, name: a2, color: PALETTE.indigo },
              { slot: 2, name: a3, color: PALETTE.amber },
              { slot: 3, name: `${a4} ★`, color: PALETTE.blue, winner: true },
            ],
          },
        },
      ],
    },
  }

  // Q4: 5-Card Rainbow — guaranteed unique [0, 1, 2, 3, 4]
  const r4 = new SeededRNG(mkId(4))
  const cards4 = r4.shuffle(COLOR_BLOCKS)
  const [k1, k2, k3, k4, k5] = cards4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'logic',
    tier: 4,
    subskill: 'Neighbor Chains',
    title: 'The 5-Card Rainbow',
    prompt: `Five colored cards—${cards4.map((c) => c.name).join(', ')}—stand in a row from Position 1 (left) to Position 5 (right).`,
    clues: [
      `${k5.name} is next to ${k4.name}.`,
      `${k1.name} is at the far left (Position 1).`,
      `There is exactly 1 card to the right of ${k4.name}.`,
      `${k3.name} sits right between ${k2.name} and ${k4.name} (next to both).`,
    ],
    ask: 'Which card is in Position 3 (the middle)?',
    inputType: 'choice',
    choices: cards4.map((c) => c.name),
    answer: k3.name,
    hint: `Anchor ${k1.name} at Position 1 and ${k4.name} at Position 4 (since 1 card is to its right). Where can ${k3.name} have TWO neighbors?`,
    scene: {
      engine: 'logic3d',
      defaultCam: { yaw: 0.18, pitch: 0.34, dist: 16.5 },
      steps: [
        {
          title: `Setup · Anchor ${k1.name} (#1) and ${k4.name} (#4)`,
          text: `${k1.name} is at Position 1, and having 1 card to the right of ${k4.name} locks ${k4.name} into Position 4!`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: k1.name, color: k1.color },
              { slot: 3, name: k4.name, color: k4.color },
            ],
          },
        },
        {
          title: `Step 1 · Place ${k3.name} Between ${k2.name} & ${k4.name}`,
          text: `Position 5 only has 1 neighbor, so ${k3.name} must go in Position 3 with ${k2.name} in Position 2!`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: k1.name, color: k1.color },
              { slot: 1, name: k2.name, color: k2.color },
              { slot: 2, name: `${k3.name} ★`, color: k3.color, winner: true },
              { slot: 3, name: k4.name, color: k4.color },
            ],
            links: [
              { from: 1, to: 2, color: PALETTE.emerald },
              { from: 2, to: 3, color: PALETTE.emerald },
            ],
          },
        },
        {
          title: `Step 2 · ${k5.name} Completes Position 5 → Middle is ${k3.name}!`,
          text: `${k5.name} sits next to ${k4.name} in Position 5. Position 3 is ${k3.name}!`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: k1.name, color: k1.color },
              { slot: 1, name: k2.name, color: k2.color },
              { slot: 2, name: `${k3.name} ★`, color: k3.color, winner: true },
              { slot: 3, name: k4.name, color: k4.color },
              { slot: 4, name: k5.name, color: k5.color },
            ],
            links: [{ from: 3, to: 4, color: k5.color }],
          },
        },
      ],
    },
  }

  // Q5: 5 Treasure Chests (Paired Blocks) — unique order [g0, g1, g2, g3, g4]
  const r5 = new SeededRNG(mkId(5))
  const gems = r5.shuffle(r5.pick(GEM_SETS))
  const [g0, g1, g2, g3, g4] = gems
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'logic',
    tier: 5,
    subskill: 'Paired Block Constraints',
    title: 'The Five Treasure Chests',
    prompt: `Five numbered chests (Box 1 to Box 5, left to right) each hold one gem: ${gems.map((g) => g.name).join(', ')}.`,
    clues: [
      `${g3.name} is immediately to the right of ${g2.name}.`,
      `${g0.name} is immediately to the left of ${g1.name}.`,
      `${g1.name} is somewhere to the left of ${g2.name}.`,
      `${g4.name} is at the far right (Box 5).`,
    ],
    ask: 'Which gem is inside Box 3?',
    inputType: 'choice',
    choices: gems.map((g) => g.name),
    answer: g2.name,
    hint: `Think of [${g0.name}, ${g1.name}] as one glued 2-box pair, and [${g2.name}, ${g3.name}] as another glued 2-box pair!`,
    scene: {
      engine: 'logic3d',
      defaultCam: { yaw: 0.18, pitch: 0.34, dist: 16.5 },
      steps: [
        {
          title: `Setup · Lock ${g4.name} in Box 5`,
          text: `Clue 4 places ${g4.name} at Box 5, leaving Boxes 1, 2, 3, and 4.`,
          data: { slots: 5, layout: 'row', items: [{ slot: 4, name: g4.name, color: g4.color }] },
        },
        {
          title: 'Step 1 · Form Two Glued 2-Box Pairs',
          text: `Clues 1 and 2 glue the 4 gems into [${g0.name}, ${g1.name}] and [${g2.name}, ${g3.name}].`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: g0.name, color: g0.color },
              { slot: 1, name: g1.name, color: g1.color },
              { slot: 2, name: g2.name, color: g2.color },
              { slot: 3, name: g3.name, color: g3.color },
              { slot: 4, name: g4.name, color: g4.color },
            ],
            links: [
              { from: 0, to: 1, color: PALETTE.amber },
              { from: 2, to: 3, color: PALETTE.emerald },
            ],
          },
        },
        {
          title: `Step 2 · Order the Pairs → Box 3 Holds ${g2.name}!`,
          text: `Since ${g1.name} is left of ${g2.name}, [${g0.name}, ${g1.name}] must take Boxes 1–2 and [${g2.name}, ${g3.name}] take Boxes 3–4. Box 3 = ${g2.name}!`,
          data: {
            slots: 5,
            layout: 'row',
            items: [
              { slot: 0, name: g0.name, color: g0.color },
              { slot: 1, name: g1.name, color: g1.color },
              { slot: 2, name: `${g2.name} ★`, color: g2.color, winner: true },
              { slot: 3, name: g3.name, color: g3.color },
              { slot: 4, name: g4.name, color: g4.color },
            ],
            links: [{ from: 1, to: 2, color: PALETTE.blue }],
          },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
