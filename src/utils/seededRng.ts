/**
 * Deterministic PRNG (Mulberry32 + FNV-1a string hash)
 * Ensures any (dateKey, topicId) pair generates the exact same verified 5-question set
 * across reloads, devices, and students.
 */
export function hashString(input: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export class SeededRNG {
  private state: number

  constructor(seed: string | number) {
    this.state = typeof seed === 'string' ? hashString(seed) : seed >>> 0
    if (this.state === 0) this.state = 0x9e3779b9
  }

  /** Returns float in [0, 1) */
  next(): number {
    let t = (this.state += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  /** Inclusive integer in [min, max] */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1))
  }

  /** Pick one item deterministically */
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)]
  }

  /** Return shuffled copy */
  shuffle<T>(arr: readonly T[]): T[] {
    const out = [...arr]
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey)
  d.setDate(d.getDate() + delta)
  return formatDateKey(d)
}

/** Deterministic day-number since 2025-01-01 so the 8-topic cycle advances cleanly each day */
export function daysSinceEpoch(dateKey: string): number {
  const d = parseDateKey(dateKey)
  const epoch = new Date(2025, 0, 1)
  const diffMs = d.getTime() - epoch.getTime()
  return Math.floor(diffMs / 86400000)
}
