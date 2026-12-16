import { PALETTE, type DailySet, type Question, type TopicDefinition, type TopicId } from '../types'
import { daysSinceEpoch } from '../utils/seededRng'
import { generateCombinatoricsQuestions } from './combinatoricsGenerator'
import { generateCubesQuestions } from './cubesGenerator'
import { generateDigitsQuestions } from './digitsGenerator'
import { generateFlowQuestions } from './flowGenerator'
import { generateGeometryQuestions } from './geometryGenerator'
import { generateLogicQuestions } from './logicGenerator'
import { generatePatternsQuestions } from './patternsGenerator'
import { generateScaleQuestions } from './scaleGenerator'

export const TOPICS: TopicDefinition[] = [
  {
    id: 'algebra',
    dayIndex: 0,
    dayTag: 'Track 1',
    name: 'Algebraic Reasoning',
    shortName: 'Balance Scales',
    engine: 'scale3d',
    description: 'Substitution, cancellation, and visual equation solving on 3D scales.',
    accentHex: PALETTE.blue,
  },
  {
    id: 'spatial',
    dayIndex: 1,
    dayTag: 'Track 2',
    name: '3D Spatial Reasoning',
    shortName: '3D Cubes',
    engine: 'cubes3d',
    description: 'Layered pyramids, painted prisms, surface invariance, and 3D tunnels.',
    accentHex: PALETTE.teal,
  },
  {
    id: 'logic',
    dayIndex: 2,
    dayTag: 'Track 3',
    name: 'Logic & Deduction',
    shortName: 'Logic Puzzles',
    engine: 'logic3d',
    description: 'Elimination, two-case branching, vertical towers, and neighbor chains.',
    accentHex: PALETTE.amber,
  },
  {
    id: 'number-sense',
    dayIndex: 3,
    dayTag: 'Track 4',
    name: 'Number Sense',
    shortName: 'Secret Digits',
    engine: 'digits3d',
    description: 'Cryptarithms, place-value bounds, carry orbits, and cyclic column sums.',
    accentHex: PALETTE.indigo,
  },
  {
    id: 'working-backwards',
    dayIndex: 4,
    dayTag: 'Track 5',
    name: 'Working Backwards',
    shortName: 'Reverse Flows',
    engine: 'flow3d',
    description: 'Rewind multi-step operation gates, net changes, and two-person swaps.',
    accentHex: PALETTE.coral,
  },
  {
    id: 'geometry',
    dayIndex: 5,
    dayTag: 'Track 6',
    name: 'Geometry & Folding',
    shortName: 'Nets & Folding',
    engine: 'geom3d',
    description: 'Perimeter pushes, origami punches, folding 3D cube nets, and tiling.',
    accentHex: PALETTE.emerald,
  },
  {
    id: 'combinatorics',
    dayIndex: 6,
    dayTag: 'Track 7',
    name: 'Combinatorics & Paths',
    shortName: 'Paths & Counting',
    engine: 'combo3d',
    description: 'Multiplication grids, Pascal shortest paths, handshakes, and color towers.',
    accentHex: PALETTE.sky,
  },
  {
    id: 'patterns',
    dayIndex: 7,
    dayTag: 'Track 8',
    name: 'Patterns & Sequences',
    shortName: '3D Patterns',
    engine: 'pattern3d',
    description: 'Linear skylines, repeating cycles, Gauss staircases, and odd L-shells.',
    accentHex: PALETTE.pink,
  },
]

const GENERATOR_MAP: Record<TopicId, (dateKey: string) => Question[]> = {
  algebra: generateScaleQuestions,
  spatial: generateCubesQuestions,
  logic: generateLogicQuestions,
  'number-sense': generateDigitsQuestions,
  'working-backwards': generateFlowQuestions,
  geometry: generateGeometryQuestions,
  combinatorics: generateCombinatoricsQuestions,
  patterns: generatePatternsQuestions,
}

export function getTopicById(id: TopicId): TopicDefinition {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0]
}

/** Deterministically maps each calendar date to a structured Topic Track (cycling 1 → 8, never random) */
export function getScheduledTopicForDate(dateKey: string): TopicDefinition {
  const n = daysSinceEpoch(dateKey)
  const idx = ((n % TOPICS.length) + TOPICS.length) % TOPICS.length
  return TOPICS[idx]
}

/** Generate the categorized 5-question Daily Set for any calendar date and topic */
export function getDailySet(dateKey: string, overrideTopicId?: TopicId): DailySet {
  const topic = overrideTopicId ? getTopicById(overrideTopicId) : getScheduledTopicForDate(dateKey)
  const questions = GENERATOR_MAP[topic.id](dateKey)
  return {
    dateKey,
    topic,
    questions,
  }
}

/** Generate a 5-problem Skill Drill set of the exact same question type (tier 1..5) for any topic */
export function getSkillDrillSet(
  dateKey: string,
  topicId: TopicId,
  tier: 1 | 2 | 3 | 4 | 5,
  count = 5,
  round = 1,
): DailySet {
  const topic = getTopicById(topicId)
  const gen = GENERATOR_MAP[topic.id]
  const picked: Question[] = []
  const fallback: Question[] = []
  const seen = new Set<string>()

  for (let attempt = 1; attempt <= 80 && picked.length < count; attempt++) {
    const seedKey = `${dateKey}:drill:t${tier}:r${round}:v${attempt}`
    const candidate = gen(seedKey)[tier - 1]
    if (!candidate) continue
    const sig = `${candidate.clues.join('|')}::${candidate.ask}::${candidate.answer}`
    if (!seen.has(sig)) {
      seen.add(sig)
      picked.push(candidate)
    } else if (fallback.length < count) {
      fallback.push(candidate)
    }
  }

  while (picked.length < count && fallback.length > 0) {
    const next = fallback.shift()
    if (next) picked.push(next)
  }

  const questions: Question[] = picked.map((q, idx) => ({
    ...q,
    id: `${dateKey}:${topic.id}:drill:t${tier}:r${round}:p${idx + 1}`,
    dateKey,
  }))

  return {
    dateKey,
    topic,
    questions,
  }
}
