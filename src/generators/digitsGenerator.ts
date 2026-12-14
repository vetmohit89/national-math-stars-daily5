import type { Question } from '../types'
import { SeededRNG } from '../utils/seededRng'

export function generateDigitsQuestions(dateKey: string): Question[] {
  const mkId = (t: number) => `${dateKey}:number-sense:q${t}`

  // Q1: AA + A = B0 (or B2/B4/B6/B8 with unique nonzero A)
  // For AA + A = 12*A:
  // A=5 -> 60 (ends in 0, unique! because only A=5 makes 2A end in 0)
  // Better: AA + A = B8? 2A ends in 8 -> A=4 (48, B=4 -> A=B duplicate!) or A=9 (108, 3 digits!)
  // Let's use curated unique-solution templates for Q1!
  const r1 = new SeededRNG(mkId(1))
  const q1Case = r1.pick([
    {
      rows: [
        ['A', 'A'],
        [' ', 'A'],
      ],
      sum: ['B', '0'],
      a: 5,
      b: 6,
      carry: 1,
      askChar: 'B',
      ans: 6,
      why1: 'Only A = 5 gives A + A ending in 0 (5 + 5 = 10, carry +1).',
      why2: 'Tens column: 5 + 1 (carry) = 6, so 55 + 5 = 60 and B = 6!',
    },
    {
      rows: [
        ['A', 'A'],
        [' ', 'A'],
      ],
      sum: ['B', '4'],
      a: 7,
      b: 8,
      carry: 1,
      askChar: 'B',
      ans: 8,
      // Wait: if A=2, 22+2=24 -> B=2=A (forbidden since A and B are DIFFERENT digits!). So A=7 -> 77+7=84 is UNIQUE!
      why1: 'A + A ends in 4 → A could be 2 or 7. If A = 2, 22 + 2 = 24 makes B = A (not allowed!). So A = 7!',
      why2: 'Tens column: 7 + 1 (carry from 7 + 7 = 14) = 8! Check: 77 + 7 = 84 → B = 8.',
    },
    {
      rows: [
        ['A', 'A'],
        [' ', 'A'],
      ],
      sum: ['B', '2'],
      a: 6,
      b: 7,
      carry: 1,
      askChar: 'B',
      ans: 7,
      // If A=1, 11+1=12 -> B=1=A (forbidden!). So A=6 -> 66+6=72 is UNIQUE!
      why1: 'A + A ends in 2 → A could be 1 or 6. If A = 1, 11 + 1 = 12 makes B = A (not allowed!). So A = 6!',
      why2: 'Tens column: 6 + 1 (carry from 6 + 6 = 12) = 7! Check: 66 + 6 = 72 → B = 7.',
    },
  ])
  const q1: Question = {
    id: mkId(1),
    dateKey,
    topicId: 'number-sense',
    tier: 1,
    subskill: 'Ones-Digit Deduction',
    title: 'Same-Digit Carry',
    prompt: 'In this addition puzzle, A and B stand for DIFFERENT digits from 1 to 9:',
    clues: [
      `    ${q1Case.rows[0].join(' ')}`,
      `  + ${q1Case.rows[1].join(' ')}`,
      '  -----',
      `    ${q1Case.sum.join(' ')}`,
    ],
    codeClues: true,
    ask: `What digit does ${q1Case.askChar} stand for?`,
    inputType: 'number',
    answer: String(q1Case.ans),
    hint: `Look at the ones column: A + A ends in ${q1Case.sum[1]}. Remember A and B must be DIFFERENT digits!`,
    scene: {
      engine: 'digits3d',
      defaultCam: { yaw: 0.22, pitch: 0.3, dist: 14 },
      steps: [
        {
          title: 'Setup · Inspect the Ones Column',
          text: `A + A in the ones column ends in ${q1Case.sum[1]}, and A ≠ B.`,
          data: { rows: q1Case.rows, sum: q1Case.sum, carry: 0, highlightCol: 1 },
        },
        {
          title: `Step 1 · Unlock A = ${q1Case.a} (Carry +1)`,
          text: q1Case.why1,
          data: {
            rows: [
              [String(q1Case.a), String(q1Case.a)],
              [' ', String(q1Case.a)],
            ],
            sum: q1Case.sum,
            carry: q1Case.carry,
            highlightCol: 1,
          },
        },
        {
          title: `Step 2 · Solve Tens Column → B = ${q1Case.b}`,
          text: q1Case.why2,
          data: {
            rows: [
              [String(q1Case.a), String(q1Case.a)],
              [' ', String(q1Case.a)],
            ],
            sum: [String(q1Case.b), q1Case.sum[1]],
            carry: q1Case.carry,
            highlightCol: 0,
          },
        },
      ],
    },
  }

  // Q2: Classic Reverse-Pair / Palindrome 3-digit sum (unique solutions!)
  const r2 = new SeededRNG(mkId(2))
  const q2Case = r2.pick([
    {
      title: 'Reverse-Pair Sum',
      rows: [
        [' ', 'A', 'B'],
        [' ', 'B', 'A'],
      ],
      sum: ['C', 'A', 'C'],
      solRows: [
        [' ', '2', '9'],
        [' ', '9', '2'],
      ],
      solSum: ['1', '2', '1'],
      ask: 'What digit does B stand for?',
      ans: '9',
      hint: 'Two 2-digit numbers add up to less than 200, so C MUST be 1!',
      step1: 'Since AB + BA < 200, the hundreds digit C MUST be 1! Then the ones digit is 1, so A + B = 11.',
      step2: 'In the tens column, A + B + 1 (carry) = 12, so A = 2. Finally B = 11 − 2 = 9! (29 + 92 = 121)',
    },
    {
      title: 'Twin-Double Sum',
      rows: [
        [' ', 'A', 'A'],
        [' ', 'B', 'B'],
      ],
      sum: ['C', 'B', 'C'],
      solRows: [
        [' ', '9', '9'],
        [' ', '2', '2'],
      ],
      solSum: ['1', '2', '1'],
      ask: 'What digit does A stand for?',
      ans: '9',
      hint: 'Two 2-digit numbers add up to less than 200, so C MUST be 1! Then A + B = 11.',
      step1: 'Since AA + BB < 200, C MUST be 1! In the ones column, A + B ends in 1, so A + B = 11.',
      step2: 'In the tens column, A + B + 1 (carry) = 12, so B = 2 and A = 11 − 2 = 9! (99 + 22 = 121)',
    },
  ])
  const q2: Question = {
    id: mkId(2),
    dateKey,
    topicId: 'number-sense',
    tier: 2,
    subskill: 'Hundreds-Digit Bound',
    title: q2Case.title,
    prompt: 'Each letter stands for a DIFFERENT digit from 1 to 9:',
    clues: [
      `  ${q2Case.rows[0].join(' ')}`,
      `+ ${q2Case.rows[1].join(' ')}`,
      '  -----',
      `  ${q2Case.sum.join(' ')}`,
    ],
    codeClues: true,
    ask: q2Case.ask,
    inputType: 'number',
    answer: q2Case.ans,
    hint: q2Case.hint,
    scene: {
      engine: 'digits3d',
      defaultCam: { yaw: 0.2, pitch: 0.3, dist: 15 },
      steps: [
        {
          title: 'Setup · Bound the Hundreds Digit',
          text: 'The largest possible sum of two 2-digit numbers is 99 + 99 = 198, which is under 200!',
          data: { rows: q2Case.rows, sum: q2Case.sum, carry: 0, highlightCol: 0 },
        },
        {
          title: 'Step 1 · Lock C = 1 & Find A + B = 11',
          text: q2Case.step1,
          data: { rows: q2Case.rows, sum: ['1', q2Case.sum[1], '1'], carry: 1, highlightCol: 2 },
        },
        {
          title: `Step 2 · Complete the Sum → Answer: ${q2Case.ans}`,
          text: q2Case.step2,
          data: { rows: q2Case.solRows, sum: q2Case.solSum, carry: 1, highlightCol: -1 },
        },
      ],
    },
  }

  // Q3: Two-Case Elimination: AB + BB = 1B(last) -> uniquely solved!
  // Let's verify 3 distinct unique cases of AB + BB = 1B(d):
  // Case 1: AB + BB = 1B2 -> B=6, A=9 (96+66=162). (B=1 -> A1+11<=102 < 112)
  // Case 2: AB + BB = 1B4 -> B=7, A=9 (97+77=174). (B=2 -> A2+22<=114 < 124)
  // Case 3: AB + BB = 1B6 -> B=8, A=9 (98+88=186). (B=3 -> A3+33<=126 < 136)
  // Case 4: AB + BB = 1B0 -> B=5, A=9 (95+55=150). (B=0 not in 1..9)
  const r3 = new SeededRNG(mkId(3))
  const b3 = r3.pick([5, 6, 7, 8])
  const last3 = (2 * b3) % 10
  const ab3 = 90 + b3
  const sum3 = ab3 + 11 * b3
  const q3: Question = {
    id: mkId(3),
    dateKey,
    topicId: 'number-sense',
    tier: 3,
    subskill: 'Two-Case Elimination',
    title: 'The Double-B Sum',
    prompt: 'A and B stand for DIFFERENT digits from 1 to 9:',
    clues: ['    A B', '  + B B', '  -----', `  1 B ${last3}`],
    codeClues: true,
    ask: 'What is the 2-digit number AB?',
    inputType: 'number',
    answer: String(ab3),
    hint: `In the ones column, B + B ends in ${last3}. Test whether the smaller choice for B can reach the 100s!`,
    scene: {
      engine: 'digits3d',
      defaultCam: { yaw: 0.2, pitch: 0.3, dist: 15 },
      steps: [
        {
          title: 'Setup · Inspect B + B in Ones Column',
          text: `Since B + B ends in ${last3}, B must be ${b3}${b3 > 5 ? ` (or ${b3 - 5})` : ''}.`,
          data: {
            rows: [
              [' ', 'A', 'B'],
              [' ', 'B', 'B'],
            ],
            sum: ['1', 'B', String(last3)],
            carry: 0,
            highlightCol: 2,
          },
        },
        {
          title: `Step 1 · Lock B = ${b3} (Carry +1)`,
          text:
            b3 > 5
              ? `If B = ${b3 - 5}, even 9${b3 - 5} + ${b3 - 5}${b3 - 5} is too small to reach 1${b3 - 5}${last3}! So B MUST be ${b3} (${b3} + ${b3} = ${2 * b3}, carry +1).`
              : `Since B ≠ 0, B MUST be 5 (5 + 5 = 10, write 0, carry +1)!`,
          data: {
            rows: [
              [' ', 'A', String(b3)],
              [' ', String(b3), String(b3)],
            ],
            sum: ['1', String(b3), String(last3)],
            carry: 1,
            highlightCol: 2,
          },
        },
        {
          title: `Step 2 · Solve Tens Column → AB = ${ab3}`,
          text: `In the tens column, A + ${b3} + 1 (carry) = 1${b3} → A = 9! Check: ${ab3} + ${b3}${b3} = ${sum3}. AB = ${ab3}!`,
          data: {
            rows: [
              [' ', '9', String(b3)],
              [' ', String(b3), String(b3)],
            ],
            sum: ['1', String(b3), String(last3)],
            carry: 1,
            highlightCol: 1,
          },
        },
      ],
    },
  }

  // Q4: Estimation & Narrowing: A + AB + AB = T (21A + 2B = T), uniquely pins A and B!
  // Let's pick A in {3, 4}, B in {6, 7, 8, 9} with A !== B, T = 21A + 2B < 100!
  // Check uniqueness: if A' = A - 1, max 21(A-1) + 2(9) = 21A - 3 < 21A + 2B (since B >= 1).
  // If A' = A + 1, min 21(A+1) + 2(1) = 21A + 23 > 21A + 2B (since 2B <= 18).
  // MATHEMATICALLY GUARANTEED UNIQUE FOR EVERY (A, B)!
  const r4 = new SeededRNG(mkId(4))
  const a4 = r4.pick([3, 4])
  const b4 = a4 === 4 ? r4.pick([6, 7]) : r4.pick([6, 7, 8, 9]) // keeps T <= 98
  const t4 = 21 * a4 + 2 * b4
  const ab4 = 10 * a4 + b4
  const q4: Question = {
    id: mkId(4),
    dateKey,
    topicId: 'number-sense',
    tier: 4,
    subskill: 'Estimation & Bounds',
    title: `The ${t4} Tower`,
    prompt: 'A and B stand for DIFFERENT digits from 1 to 9:',
    clues: ['      A', '    A B', '  + A B', '  -----', `    ${Math.floor(t4 / 10)} ${t4 % 10}`],
    codeClues: true,
    ask: 'What is the 2-digit number AB?',
    inputType: 'number',
    answer: String(ab4),
    hint: `Estimate A! If A = ${a4 - 1}, even ${a4 - 1} + ${a4 - 1}9 + ${a4 - 1}9 is too small. If A = ${a4 + 1}, it is already too big!`,
    scene: {
      engine: 'digits3d',
      defaultCam: { yaw: 0.2, pitch: 0.3, dist: 15.5 },
      steps: [
        {
          title: 'Setup · Pin Down the Tens Digit A',
          text: `We are adding A + AB + AB = ${t4}. Let us test the size of A!`,
          data: {
            rows: [
              [' ', 'A'],
              ['A', 'B'],
              ['A', 'B'],
            ],
            sum: [String(Math.floor(t4 / 10)), String(t4 % 10)],
            carry: 0,
            highlightCol: 0,
          },
        },
        {
          title: `Step 1 · A Must Be ${a4}!`,
          text: `If A = ${a4 - 1}, the max total is ${21 * (a4 - 1) + 18} (< ${t4}). If A = ${a4 + 1}, the min total is ${21 * (a4 + 1) + 2} (> ${t4}). So A = ${a4}!`,
          data: {
            rows: [
              [' ', String(a4)],
              [String(a4), 'B'],
              [String(a4), 'B'],
            ],
            sum: [String(Math.floor(t4 / 10)), String(t4 % 10)],
            carry: 1,
            highlightCol: 0,
          },
        },
        {
          title: `Step 2 · Subtract ${a4} and Halve → AB = ${ab4}!`,
          text: `Remove the top ${a4}: AB + AB = ${t4} − ${a4} = ${t4 - a4}. Half of ${t4 - a4} is ${ab4}, so B = ${b4} and AB = ${ab4}!`,
          data: {
            rows: [
              [' ', String(a4)],
              [String(a4), String(b4)],
              [String(a4), String(b4)],
            ],
            sum: [String(Math.floor(t4 / 10)), String(t4 % 10)],
            carry: 1,
            highlightCol: 1,
          },
        },
      ],
    },
  }

  // Q5: Cyclic Column Sum: AB + BC + CA = 11 * S where S in {12, 13, 14, 15, 16, 17, 18}
  // Distinct digits in 1..9 exist for all S in [6, 24]!
  const r5 = new SeededRNG(mkId(5))
  const s5 = r5.pick([13, 14, 15, 16, 17, 18])
  const total5 = 11 * s5
  const exA = 2
  const exB = Math.floor((s5 - exA) / 2)
  const exC = s5 - exA - exB // guaranteed distinct: e.g. s5=15 -> 2,6,7; s5=14 -> 2,6,6? Wait! Fix example triple!
  const exampleTriples: Record<number, [number, number, number]> = {
    13: [1, 5, 7],
    14: [2, 5, 7],
    15: [2, 6, 7],
    16: [2, 6, 8],
    17: [3, 6, 8],
    18: [3, 7, 8],
  }
  const [tA, tB, tC] = exampleTriples[s5] ?? [exA, exB, exC]
  const totalDigits = String(total5).split('')
  const q5: Question = {
    id: mkId(5),
    dateKey,
    topicId: 'number-sense',
    tier: 5,
    subskill: 'Cyclic Column Sum',
    title: `The Cyclic ${total5} Puzzle`,
    prompt: 'A, B, and C stand for three DIFFERENT digits from 1 to 9:',
    clues: ['    A B', '    B C', '  + C A', '  -----', `  ${totalDigits.join(' ')}`],
    codeClues: true,
    ask: 'What is the value of A + B + C?',
    inputType: 'number',
    answer: String(s5),
    hint: 'Look down each column! The ones column adds B + C + A, and the tens column adds A + B + C — the exact same sum!',
    scene: {
      engine: 'digits3d',
      defaultCam: { yaw: 0.2, pitch: 0.3, dist: 16 },
      steps: [
        {
          title: 'Setup · Spot the Column Symmetry',
          text: 'Both the ones column (B + C + A) and the tens column (A + B + C) add the EXACT same three digits!',
          data: {
            rows: [
              [' ', 'A', 'B'],
              [' ', 'B', 'C'],
              [' ', 'C', 'A'],
            ],
            sum: totalDigits,
            carry: 0,
            highlightCol: 2,
          },
        },
        {
          title: `Step 1 · Ones Digit Ends in ${totalDigits[2]}`,
          text: `Since the ones digit is ${totalDigits[2]}, A + B + C must end in ${totalDigits[2]} → could be ${totalDigits[2]}, 1${totalDigits[2]}, or 2${totalDigits[2]}.`,
          data: {
            rows: [
              [' ', 'A', 'B'],
              [' ', 'B', 'C'],
              [' ', 'C', 'A'],
            ],
            sum: totalDigits,
            carry: 1,
            highlightCol: 2,
          },
        },
        {
          title: `Step 2 · Test ${s5} With the +1 Carry → ${total5}!`,
          text: `If A + B + C = ${s5}: ones give ${totalDigits[2]} (carry +1), tens give ${s5} + 1 = ${s5 + 1} → total ${total5}! (Example: ${tA}${tB} + ${tB}${tC} + ${tC}${tA} = ${total5}.)`,
          data: {
            rows: [
              [' ', String(tA), String(tB)],
              [' ', String(tB), String(tC)],
              [' ', String(tC), String(tA)],
            ],
            sum: totalDigits,
            carry: 1,
            highlightCol: -1,
          },
        },
      ],
    },
  }

  return [q1, q2, q3, q4, q5]
}
