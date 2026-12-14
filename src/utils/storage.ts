import { TOPICS } from '../generators'
import type { AppStore, Question, QuestionProgress, StudentProfile, TopicId } from '../types'
import { addDays, formatDateKey } from './seededRng'

const STORAGE_KEY = 'nms_daily5_app_store_v2'

export const AVATAR_CHOICES = ['🦊', '🦉', '🚀', '🌟', '🐼', '🦁', '🐙', '🧠']

function createDefaultStudent(name = 'Math Star', grade: 2 | 3 | 4 = 3, avatar = '🌟'): StudentProfile {
  return {
    id: `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    grade,
    avatar,
    dailyGoal: 5,
    createdAt: new Date().toISOString(),
    progress: {},
  }
}

export function createDefaultStore(): AppStore {
  const first = createDefaultStudent('Alex', 3, '🚀')
  return {
    version: 2,
    activeStudentId: first.id,
    parentPin: '1234',
    theme: 'light',
    students: [first],
  }
}

export function loadStore(): AppStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultStore()
    const parsed = JSON.parse(raw) as AppStore
    if (!parsed || !Array.isArray(parsed.students) || parsed.students.length === 0) {
      return createDefaultStore()
    }
    return parsed
  } catch {
    return createDefaultStore()
  }
}

export function saveStore(store: AppStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // ignore storage quota failures
  }
}

export function getActiveStudent(store: AppStore): StudentProfile {
  return store.students.find((s) => s.id === store.activeStudentId) ?? store.students[0]
}

export function recordAttempt(
  store: AppStore,
  question: Question,
  isCorrect: boolean,
  usedHint: boolean,
  viewed3D: boolean,
  elapsedSec: number,
): AppStore {
  const active = getActiveStudent(store)
  const prev: QuestionProgress = active.progress[question.id] ?? {
    questionId: question.id,
    dateKey: question.dateKey,
    topicId: question.topicId,
    tier: question.tier,
    solved: false,
    firstTry: false,
    attempts: 0,
    usedHint: false,
    viewed3D: false,
    timeSpentSec: 0,
  }

  const nextAttempts = prev.attempts + 1
  const nowSolved = prev.solved || isCorrect
  const updated: QuestionProgress = {
    ...prev,
    attempts: nextAttempts,
    solved: nowSolved,
    firstTry: prev.solved ? prev.firstTry : isCorrect && nextAttempts === 1 && !prev.usedHint && !usedHint,
    usedHint: prev.usedHint || usedHint,
    viewed3D: prev.viewed3D || viewed3D,
    solvedAt: nowSolved ? prev.solvedAt ?? new Date().toISOString() : undefined,
    timeSpentSec: prev.timeSpentSec + Math.max(1, Math.round(elapsedSec)),
  }

  return {
    ...store,
    students: store.students.map((s) =>
      s.id === active.id ? { ...s, progress: { ...s.progress, [question.id]: updated } } : s,
    ),
  }
}

export function mark3DViewed(store: AppStore, question: Question): AppStore {
  const active = getActiveStudent(store)
  const prev = active.progress[question.id]
  if (prev?.viewed3D) return store
  const updated: QuestionProgress = prev
    ? { ...prev, viewed3D: true }
    : {
        questionId: question.id,
        dateKey: question.dateKey,
        topicId: question.topicId,
        tier: question.tier,
        solved: false,
        firstTry: false,
        attempts: 0,
        usedHint: false,
        viewed3D: true,
        timeSpentSec: 0,
      }
  return {
    ...store,
    students: store.students.map((s) =>
      s.id === active.id ? { ...s, progress: { ...s.progress, [question.id]: updated } } : s,
    ),
  }
}

export interface TopicMasteryStat {
  topicId: TopicId
  topicName: string
  shortName: string
  accentHex: string
  attempted: number
  solved: number
  firstTrySolved: number
  hintsUsed: number
  avgTimeSec: number
  masteryPct: number
}

export interface StudentAnalytics {
  totalSolved: number
  totalAttempted: number
  firstTryRate: number
  currentStreak: number
  longestStreak: number
  completedDays: number
  topicStats: TopicMasteryStat[]
  last28Days: Array<{ dateKey: string; solvedCount: number }>
  recommendedTopic: TopicMasteryStat
  recentActivity: QuestionProgress[]
}

export function computeStudentAnalytics(student: StudentProfile, todayKey: string): StudentAnalytics {
  const entries = Object.values(student.progress)
  const solvedEntries = entries.filter((e) => e.solved)
  const attemptedEntries = entries.filter((e) => e.attempts > 0)
  const firstTryCount = solvedEntries.filter((e) => e.firstTry).length

  // Count solved per dateKey
  const byDate: Record<string, number> = {}
  for (const e of solvedEntries) {
    byDate[e.dateKey] = (byDate[e.dateKey] || 0) + 1
  }

  // Current streak (days with >= 1 solved, or full 5 — we track active daily practice streak >= 1 solved!)
  let currentStreak = 0
  let cursor = todayKey
  if (!byDate[cursor]) {
    // Allow streak to continue if yesterday was practiced and today hasn't started yet
    cursor = addDays(todayKey, -1)
  }
  while (byDate[cursor] && byDate[cursor] > 0) {
    currentStreak++
    cursor = addDays(cursor, -1)
  }

  // Last 28 days heatmap
  const last28Days: Array<{ dateKey: string; solvedCount: number }> = []
  let longestStreak = currentStreak
  let run = 0
  for (let i = 27; i >= 0; i--) {
    const dk = addDays(todayKey, -i)
    const sc = byDate[dk] || 0
    last28Days.push({ dateKey: dk, solvedCount: sc })
    if (sc > 0) {
      run++
      if (run > longestStreak) longestStreak = run
    } else {
      run = 0
    }
  }

  const completedDays = Object.values(byDate).filter((c) => c >= student.dailyGoal).length

  const topicStats: TopicMasteryStat[] = TOPICS.map((t) => {
    const list = entries.filter((e) => e.topicId === t.id && (e.attempts > 0 || e.solved))
    const solved = list.filter((e) => e.solved)
    const firstTry = solved.filter((e) => e.firstTry).length
    const hints = list.filter((e) => e.usedHint).length
    const avgTime =
      solved.length > 0 ? Math.round(solved.reduce((s, e) => s + e.timeSpentSec, 0) / solved.length) : 0
    const masteryPct = list.length > 0 ? Math.round((solved.length / list.length) * 100) : 0
    return {
      topicId: t.id,
      topicName: t.name,
      shortName: t.shortName,
      accentHex: t.accentHex,
      attempted: list.length,
      solved: solved.length,
      firstTrySolved: firstTry,
      hintsUsed: hints,
      avgTimeSec: avgTime,
      masteryPct,
    }
  })

  // Recommend least-practiced or lowest-mastery topic
  const recommendedTopic = [...topicStats].sort((a, b) => {
    if (a.solved === 0 && b.solved > 0) return -1
    if (b.solved === 0 && a.solved > 0) return 1
    if (a.masteryPct !== b.masteryPct) return a.masteryPct - b.masteryPct
    return a.solved - b.solved
  })[0]

  const recentActivity = [...entries]
    .filter((e) => e.attempts > 0)
    .sort((a, b) => (b.solvedAt || b.dateKey).localeCompare(a.solvedAt || a.dateKey))
    .slice(0, 15)

  return {
    totalSolved: solvedEntries.length,
    totalAttempted: attemptedEntries.length,
    firstTryRate: solvedEntries.length > 0 ? Math.round((firstTryCount / solvedEntries.length) * 100) : 0,
    currentStreak,
    longestStreak,
    completedDays,
    topicStats,
    last28Days,
    recommendedTopic,
    recentActivity,
  }
}

export function exportStudentCSV(student: StudentProfile): string {
  const header = ['Date', 'Topic', 'Tier', 'QuestionID', 'Solved', 'FirstTry', 'Attempts', 'UsedHint', 'Viewed3D', 'TimeSec']
  const rows = Object.values(student.progress)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
    .map((p) => [
      p.dateKey,
      p.topicId,
      String(p.tier),
      p.questionId,
      p.solved ? 'Yes' : 'No',
      p.firstTry ? 'Yes' : 'No',
      String(p.attempts),
      p.usedHint ? 'Yes' : 'No',
      p.viewed3D ? 'Yes' : 'No',
      String(p.timeSpentSec),
    ])
  return [header, ...rows].map((r) => r.join(',')).join('\n')
}

export function createNewStudentProfile(name: string, grade: 2 | 3 | 4, avatar: string): StudentProfile {
  return createDefaultStudent(name.trim() || 'New Star', grade, avatar)
}

export function getTodayKey(): string {
  return formatDateKey(new Date())
}
