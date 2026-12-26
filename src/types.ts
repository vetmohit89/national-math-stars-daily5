export type TopicId =
  | 'algebra'
  | 'spatial'
  | 'logic'
  | 'number-sense'
  | 'working-backwards'
  | 'geometry'
  | 'combinatorics'
  | 'patterns'

export type EngineKind =
  | 'scale3d'
  | 'cubes3d'
  | 'logic3d'
  | 'digits3d'
  | 'flow3d'
  | 'geom3d'
  | 'combo3d'
  | 'pattern3d'

export interface CameraSpec {
  yaw: number
  pitch: number
  dist: number
}

export interface StepLegendItem {
  label: string
  color: string
}

export interface SceneStep {
  title: string
  text: string
  equation?: string
  bullets?: string[]
  legend?: StepLegendItem[]
  // Engine-specific structured payloads
  data: Record<string, unknown>
}

export interface SceneSpec {
  engine: EngineKind
  defaultCam: CameraSpec
  supportsExplode?: boolean
  explodeLabel?: string
  steps: SceneStep[]
}

export interface Question {
  id: string
  dateKey: string
  topicId: TopicId
  tier: 1 | 2 | 3 | 4 | 5
  subskill: string
  title: string
  prompt: string
  clues: string[]
  codeClues?: boolean
  ask: string
  inputType: 'number' | 'choice'
  choices?: string[]
  unit?: string
  answer: string
  hint: string
  scene: SceneSpec
}

export interface TopicDefinition {
  id: TopicId
  dayIndex: number
  dayTag: string
  name: string
  shortName: string
  engine: EngineKind
  description: string
  accentHex: string
}

export interface DailySet {
  dateKey: string
  topic: TopicDefinition
  questions: Question[]
}

export interface QuestionProgress {
  questionId: string
  dateKey: string
  topicId: TopicId
  tier: number
  solved: boolean
  firstTry: boolean
  attempts: number
  usedHint: boolean
  viewed3D: boolean
  solvedAt?: string
  timeSpentSec: number
}

export interface StudentProfile {
  id: string
  name: string
  grade: 2 | 3 | 4
  avatar: string
  dailyGoal: number
  createdAt: string
  progress: Record<string, QuestionProgress>
}

export interface AppStore {
  version: number
  activeStudentId: string
  parentPin: string
  theme: 'light' | 'dark'
  students: StudentProfile[]
}

export const PALETTE = {
  blue: '#2563eb',
  sky: '#0284c7',
  teal: '#0d9488',
  amber: '#d97706',
  gold: '#eab308',
  coral: '#dc2626',
  emerald: '#059669',
  indigo: '#4f46e5',
  pink: '#db2777',
  slate: '#64748b',
  stone: '#94a3b8',
  wood: '#b47b44',
  woodDark: '#8b5a2b',
  whiteCube: '#e2e8f0',
} as const
