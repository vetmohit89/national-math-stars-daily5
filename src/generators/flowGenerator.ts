import { PALETTE, type Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

export function generateFlowQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:working-backwards:q${t}`

  // Q1: Two-Gate Number Machine: start -> +a -> *2 -> end
  const r1 = new SeededRNG(mkId(1))
  const start1 = r1.int(5, 14)
  const add1 = r1.int(4, 9)
  const mid1 = start1 + add1
  const end1 = mid1 * 2
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'working-backwards',
    tier: 1,
    subskill: 'Two-Gate Rewind',
    title: 'The Number Machine',
    prompt: 'A secret starting number travels through two magic gates:',
    clues: [
      `Gate 1: Add ${add1} (+${add1})`,
      'Gate 2: Double it (×2)',
      `The number that comes out at the finish is ${end1}.`,
    ],
    ask: 'What was the starting number?',
    inputType: 'number',
    answer: String(start1),
    hint: `Start at ${end1} and walk backwards! The opposite of ×2 is ÷2, and the opposite of +${add1} is −${add1}.`,
    scene: {
      engine: 'flow3d',
      defaultCam: { yaw: 0.22, pitch: 0.34, dist: 15.5 },
      steps: [
        {
          title: `Setup · Forward Path (? → +${add1} → ×2 → ${end1})`,
          text: `We know the finish is ${end1}. Let us flip every gate into its reverse!`,
          data: {
            nodes: [
              { label: 'Start', val: '?', color: PALETTE.slate },
              { label: 'Middle', val: '?', color: PALETTE.slate },
              { label: 'Finish', val: String(end1), color: PALETTE.emerald, active: true },
            ],
            gates: [`+ ${add1}`, '× 2'],
            dir: 'forward',
            activeEdge: -1,
          },
        },
        {
          title: `Step 1 · Rewind Gate 2 (${end1} ÷ 2 = ${mid1})`,
          text: `Undo "× 2" by dividing by 2: ${end1} ÷ 2 = ${mid1}.`,
          data: {
            nodes: [
              { label: 'Start', val: '?', color: PALETTE.slate },
              { label: 'Middle', val: String(mid1), color: PALETTE.amber, active: true },
              { label: 'Finish', val: String(end1), color: PALETTE.emerald },
            ],
            gates: [`− ${add1}`, '÷ 2'],
            dir: 'backward',
            activeEdge: 1,
          },
        },
        {
          title: `Step 2 · Rewind Gate 1 (${mid1} − ${add1} = ${start1})`,
          text: `Undo "+ ${add1}" by subtracting ${add1}: ${mid1} − ${add1} = ${start1}! Check: ${start1} + ${add1} = ${mid1}, × 2 = ${end1}.`,
          data: {
            nodes: [
              { label: 'Start ★', val: String(start1), color: PALETTE.blue, active: true },
              { label: 'Middle', val: String(mid1), color: PALETTE.amber },
              { label: 'Finish', val: String(end1), color: PALETTE.emerald },
            ],
            gates: [`− ${add1}`, '÷ 2'],
            dir: 'backward',
            activeEdge: 0,
          },
        },
      ],
    },
  }

  // Q2: Three-Step Apple Bag: start -> ÷2 -> -eat -> ÷2 -> end
  const r2 = new SeededRNG(mkId(2))
  const end2 = r2.int(4, 8)
  const eat2 = r2.int(2, 5)
  const beforeFriend = end2 * 2
  const afterSister = beforeFriend + eat2
  const start2 = afterSister * 2
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'working-backwards',
    tier: 2,
    subskill: 'Three-Step Rewind',
    title: 'The Apple Bag',
    prompt: 'Liam picks a bag of apples from an orchard:',
    clues: [
      'First, he gives HALF of his apples to his sister.',
      `Next, he eats ${eat2} apples himself.`,
      'Then, he gives HALF of the remaining apples to his friend.',
      `At the end, he has ${end2} apples left.`,
    ],
    ask: 'How many apples did Liam pick at the start?',
    inputType: 'number',
    unit: 'apples',
    answer: String(start2),
    hint: `Start at ${end2} apples and reverse every step in opposite order: ×2, then +${eat2}, then ×2.`,
    scene: {
      engine: 'flow3d',
      defaultCam: { yaw: 0.16, pitch: 0.34, dist: 17.5 },
      steps: [
        {
          title: `Setup · 3 Operations Ending at ${end2} Apples`,
          text: `Forward: Start → ÷2 → −${eat2} → ÷2 → ${end2}. Rewind from the end!`,
          data: {
            nodes: [
              { label: 'Start', val: '?', color: PALETTE.slate },
              { label: 'After Sister', val: '?', color: PALETTE.slate },
              { label: 'After Eating', val: '?', color: PALETTE.slate },
              { label: 'Left', val: String(end2), color: PALETTE.coral, active: true },
            ],
            gates: ['÷ 2', `− ${eat2}`, '÷ 2'],
            dir: 'forward',
            activeEdge: -1,
          },
        },
        {
          title: `Step 1 · Undo Half to Friend (${end2} × 2 = ${beforeFriend})`,
          text: `Before giving half away to his friend, Liam had ${end2} × 2 = ${beforeFriend} apples.`,
          data: {
            nodes: [
              { label: 'Start', val: '?', color: PALETTE.slate },
              { label: 'After Sister', val: '?', color: PALETTE.slate },
              { label: 'Before Friend', val: String(beforeFriend), color: PALETTE.amber, active: true },
              { label: 'Left', val: String(end2), color: PALETTE.coral },
            ],
            gates: ['× 2', `+ ${eat2}`, '× 2'],
            dir: 'backward',
            activeEdge: 2,
          },
        },
        {
          title: `Step 2 · Undo Eating ${eat2} (${beforeFriend} + ${eat2} = ${afterSister})`,
          text: `Put back the ${eat2} apples he ate: ${beforeFriend} + ${eat2} = ${afterSister} apples.`,
          data: {
            nodes: [
              { label: 'Start', val: '?', color: PALETTE.slate },
              { label: 'After Sister', val: String(afterSister), color: PALETTE.teal, active: true },
              { label: 'Before Friend', val: String(beforeFriend), color: PALETTE.amber },
              { label: 'Left', val: String(end2), color: PALETTE.coral },
            ],
            gates: ['× 2', `+ ${eat2}`, '× 2'],
            dir: 'backward',
            activeEdge: 1,
          },
        },
        {
          title: `Step 3 · Undo Half to Sister (${afterSister} × 2 = ${start2})`,
          text: `Double ${afterSister} to recover the full bag: ${afterSister} × 2 = ${start2} apples!`,
          data: {
            nodes: [
              { label: 'Start ★', val: String(start2), color: PALETTE.emerald, active: true },
              { label: 'After Sister', val: String(afterSister), color: PALETTE.teal },
              { label: 'Before Friend', val: String(beforeFriend), color: PALETTE.amber },
              { label: 'Left', val: String(end2), color: PALETTE.coral },
            ],
            gates: ['× 2', `+ ${eat2}`, '× 2'],
            dir: 'backward',
            activeEdge: 0,
          },
        },
      ],
    },
  }

  // Q3: Bus Stop Net Change: start -> (-off +on) -> ÷2 -> +board3 -> end
  const r3 = new SeededRNG(mkId(3))
  const afterHalf3 = r3.int(7, 12)
  const board3 = r3.int(4, 7)
  const end3 = afterHalf3 + board3
  const afterStop1 = afterHalf3 * 2
  const off1 = r3.int(5, 8)
  const on1 = r3.int(2, off1 - 1)
  const netLoss = off1 - on1
  const start3 = afterStop1 + netLoss
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'working-backwards',
    tier: 3,
    subskill: 'Net Change & Rewind',
    title: 'The School Bus Mystery',
    prompt: 'A school bus leaves Depot A with some students:',
    clues: [
      `Stop 1: ${off1} students get OFF, and ${on1} students get ON.`,
      'Stop 2: HALF of the students on the bus get OFF.',
      `Stop 3: ${board3} more students get ON.`,
      `Now there are ${end3} students on the bus.`,
    ],
    ask: 'How many students were on the bus when it left Depot A?',
    inputType: 'number',
    unit: 'students',
    answer: String(start3),
    hint: `At Stop 1, ${off1} off and ${on1} on is a net change of −${netLoss}. Rewind from ${end3}: −${board3}, then ×2, then +${netLoss}!`,
    scene: {
      engine: 'flow3d',
      defaultCam: { yaw: 0.16, pitch: 0.34, dist: 17.5 },
      steps: [
        {
          title: `Setup · Simplify Stop 1 (Net −${netLoss})`,
          text: `${off1} getting off and ${on1} getting on is −${netLoss} overall. Forward: Depot → −${netLoss} → ÷2 → +${board3} → ${end3}.`,
          data: {
            nodes: [
              { label: 'Depot A', val: '?', color: PALETTE.slate },
              { label: 'Stop 1', val: '?', color: PALETTE.slate },
              { label: 'Stop 2', val: '?', color: PALETTE.slate },
              { label: 'Stop 3', val: String(end3), color: PALETTE.blue, active: true },
            ],
            gates: [`− ${netLoss}`, '÷ 2', `+ ${board3}`],
            dir: 'forward',
            activeEdge: -1,
          },
        },
        {
          title: `Step 1 · Rewind Stop 3 (${end3} − ${board3} = ${afterHalf3})`,
          text: `Before ${board3} students boarded at Stop 3, there were ${end3} − ${board3} = ${afterHalf3} students.`,
          data: {
            nodes: [
              { label: 'Depot A', val: '?', color: PALETTE.slate },
              { label: 'Stop 1', val: '?', color: PALETTE.slate },
              { label: 'Stop 2', val: String(afterHalf3), color: PALETTE.amber, active: true },
              { label: 'Stop 3', val: String(end3), color: PALETTE.blue },
            ],
            gates: [`+ ${netLoss}`, '× 2', `− ${board3}`],
            dir: 'backward',
            activeEdge: 2,
          },
        },
        {
          title: `Step 2 · Rewind Stop 2 (${afterHalf3} × 2 = ${afterStop1})`,
          text: `Half got off leaving ${afterHalf3}, so before Stop 2 there were ${afterHalf3} × 2 = ${afterStop1} students.`,
          data: {
            nodes: [
              { label: 'Depot A', val: '?', color: PALETTE.slate },
              { label: 'Stop 1', val: String(afterStop1), color: PALETTE.teal, active: true },
              { label: 'Stop 2', val: String(afterHalf3), color: PALETTE.amber },
              { label: 'Stop 3', val: String(end3), color: PALETTE.blue },
            ],
            gates: [`+ ${netLoss}`, '× 2', `− ${board3}`],
            dir: 'backward',
            activeEdge: 1,
          },
        },
        {
          title: `Step 3 · Rewind Stop 1 (${afterStop1} + ${netLoss} = ${start3})`,
          text: `Undo the net −${netLoss} at Stop 1: ${afterStop1} + ${netLoss} = ${start3} students left Depot A!`,
          data: {
            nodes: [
              { label: 'Depot A ★', val: String(start3), color: PALETTE.emerald, active: true },
              { label: 'Stop 1', val: String(afterStop1), color: PALETTE.teal },
              { label: 'Stop 2', val: String(afterHalf3), color: PALETTE.amber },
              { label: 'Stop 3', val: String(end3), color: PALETTE.blue },
            ],
            gates: [`+ ${netLoss}`, '× 2', `− ${board3}`],
            dir: 'backward',
            activeEdge: 0,
          },
        },
      ],
    },
  }

  // Q4: Climbing Frog Well: climb up U, slip down D, net G = U - D, reach H = (days-1)*G + U
  const r4 = new SeededRNG(mkId(4))
  const wellCase = r4.pick([
    { up: 4, down: 2, days: 5 }, // net 2, H = 4*2 + 4 = 12
    { up: 5, down: 2, days: 5 }, // net 3, H = 4*3 + 5 = 17
    { up: 4, down: 1, days: 5 }, // net 3, H = 4*3 + 4 = 16
    { up: 5, down: 3, days: 6 }, // net 2, H = 5*2 + 5 = 15
  ])
  const net4 = wellCase.up - wellCase.down
  const height4 = (wellCase.days - 1) * net4 + wellCase.up
  const preLastNight = (wellCase.days - 1) * net4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'working-backwards',
    tier: 4,
    subskill: 'Final Jump Boundary',
    title: `The ${height4}-Foot Well`,
    prompt: `A frog sits at the bottom (0 feet) of a ${height4}-foot-deep well:`,
    clues: [
      `Every MORNING, it climbs ${wellCase.up} feet up.`,
      `Every NIGHT, while sleeping, it slips ${wellCase.down} feet back down.`,
      `Once it reaches ${height4} feet, it hops right out!`,
    ],
    ask: `On which DAY will the frog first reach the top (${height4} feet)?`,
    inputType: 'number',
    unit: 'day',
    answer: String(wellCase.days),
    hint: `Each full day-and-night gains ${net4} feet—but on the LAST morning, the frog climbs ${wellCase.up} feet and escapes without slipping!`,
    scene: {
      engine: 'flow3d',
      defaultCam: { yaw: 0.2, pitch: 0.3, dist: 17 },
      steps: [
        {
          title: 'Setup · Watch the Final Jump Trap',
          text: `Every full day-and-night gains ${wellCase.up} − ${wellCase.down} = ${net4} feet, EXCEPT the final morning when it jumps ${wellCase.up} feet out!`,
          data: {
            nodes: [
              { label: 'Start', val: '0 ft', color: PALETTE.slate, active: true },
              { label: 'Night 1', val: `${net4} ft`, color: PALETTE.slate },
              { label: `Night ${wellCase.days - 1}`, val: `${preLastNight} ft`, color: PALETTE.slate },
              { label: `Day ${wellCase.days} AM`, val: `${height4} ft`, color: PALETTE.emerald },
            ],
            gates: [`+${net4}/day`, `×${wellCase.days - 1}`, `+${wellCase.up}!`],
            dir: 'forward',
            activeEdge: -1,
          },
        },
        {
          title: `Step 1 · Reach ${preLastNight} ft by Night ${wellCase.days - 1}`,
          text: `Since ${height4} − ${wellCase.up} = ${preLastNight} ft, the frog needs ${preLastNight} ÷ ${net4} = ${wellCase.days - 1} full days-and-nights to reach ${preLastNight} ft.`,
          data: {
            nodes: [
              { label: 'Night 1', val: `${net4} ft`, color: PALETTE.teal },
              { label: 'Night 2', val: `${net4 * 2} ft`, color: PALETTE.teal },
              { label: `Night ${wellCase.days - 2}`, val: `${preLastNight - net4} ft`, color: PALETTE.teal },
              { label: `Night ${wellCase.days - 1}`, val: `${preLastNight} ft`, color: PALETTE.amber, active: true },
            ],
            gates: [`+${net4}`, '...', `+${net4}`],
            dir: 'forward',
            activeEdge: 2,
          },
        },
        {
          title: `Step 2 · Day ${wellCase.days} Morning → ${preLastNight} + ${wellCase.up} = ${height4} ft!`,
          text: `On Day ${wellCase.days} morning, starting from ${preLastNight} ft, it climbs ${wellCase.up} ft straight to ${height4} ft and escapes! Answer: Day ${wellCase.days}.`,
          data: {
            nodes: [
              { label: `Night ${wellCase.days - 2}`, val: `${preLastNight - net4} ft`, color: PALETTE.teal },
              { label: `Night ${wellCase.days - 1}`, val: `${preLastNight} ft`, color: PALETTE.amber },
              { label: `Day ${wellCase.days} AM ★`, val: `${height4} ft`, color: PALETTE.emerald, active: true },
            ],
            gates: [`+${net4}`, `+${wellCase.up} OUT!`],
            dir: 'forward',
            activeEdge: 1,
          },
        },
      ],
    },
  }

  // Q5: Two-Person Sticker Swap:
  // Start: (Z0, K0). Step 1: Zoe gives g to Kai -> (Z1 = Z0 - g, K1 = K0 + g).
  // Step 2: Kai gives half of K1 to Zoe -> K2 = K1/2, Z2 = Z1 + K1/2.
  const r5 = new SeededRNG(mkId(5))
  const kEnd = r5.int(8, 13) // Kai ends with kEnd -> before half Kai had 2*kEnd
  const kMid = kEnd * 2
  const zMid = r5.int(10, 16)
  const zEnd = zMid + kEnd
  const give5 = r5.int(4, 8)
  const zStart = zMid + give5
  const kStart = kMid - give5
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'working-backwards',
    tier: 5,
    subskill: 'Two-Person Rewind',
    title: 'The Great Sticker Swap',
    prompt: 'Zoe and Kai trade stickers back and forth:',
    clues: [
      `First, Zoe gives ${give5} stickers to Kai.`,
      'Next, Kai gives HALF of all the stickers he now has to Zoe.',
      `At the end, Zoe has ${zEnd} stickers and Kai has ${kEnd} stickers.`,
    ],
    ask: 'How many stickers did ZOE have at the very start?',
    inputType: 'number',
    unit: 'stickers',
    answer: String(zStart),
    hint: `Undo Kai's move first! If Kai has ${kEnd} left after giving away HALF, he gave ${kEnd} to Zoe (so he had ${kMid} right before that).`,
    scene: {
      engine: 'flow3d',
      defaultCam: { yaw: 0.2, pitch: 0.34, dist: 16.5 },
      steps: [
        {
          title: `Setup · End State (Zoe: ${zEnd}, Kai: ${kEnd})`,
          text: `Total stickers never change: ${zEnd} + ${kEnd} = ${zEnd + kEnd}. Let us rewind both trades!`,
          data: {
            nodes: [
              { label: 'Start', val: 'Z:? K:?', color: PALETTE.slate },
              { label: 'Middle', val: 'Z:? K:?', color: PALETTE.slate },
              { label: 'End', val: `Z:${zEnd} K:${kEnd}`, color: PALETTE.blue, active: true },
            ],
            gates: [`Z→K (${give5})`, 'K→Z (½)'],
            dir: 'forward',
            activeEdge: -1,
          },
        },
        {
          title: `Step 1 · Undo Kai Giving Half (Kai Had ${kMid}!)`,
          text: `Kai kept half (${kEnd}), so he gave ${kEnd} to Zoe! Give those ${kEnd} back to Kai: Kai = ${kMid}, Zoe = ${zEnd} − ${kEnd} = ${zMid}.`,
          data: {
            nodes: [
              { label: 'Start', val: 'Z:? K:?', color: PALETTE.slate },
              { label: 'Middle', val: `Z:${zMid} K:${kMid}`, color: PALETTE.amber, active: true },
              { label: 'End', val: `Z:${zEnd} K:${kEnd}`, color: PALETTE.blue },
            ],
            gates: [`K→Z (${give5})`, `Z→K (${kEnd})`],
            dir: 'backward',
            activeEdge: 1,
          },
        },
        {
          title: `Step 2 · Undo Zoe Giving ${give5} → Zoe Started With ${zStart}!`,
          text: `Give ${give5} stickers back from Kai to Zoe: Zoe = ${zMid} + ${give5} = ${zStart}, Kai = ${kMid} − ${give5} = ${kStart}!`,
          data: {
            nodes: [
              { label: 'Start ★', val: `Z:${zStart} K:${kStart}`, color: PALETTE.emerald, active: true },
              { label: 'Middle', val: `Z:${zMid} K:${kMid}`, color: PALETTE.amber },
              { label: 'End', val: `Z:${zEnd} K:${kEnd}`, color: PALETTE.blue },
            ],
            gates: [`K→Z (${give5})`, `Z→K (${kEnd})`],
            dir: 'backward',
            activeEdge: 0,
          },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
