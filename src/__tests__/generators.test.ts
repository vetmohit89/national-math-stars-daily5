import { describe, expect, it } from 'vitest'
import { Engine3D } from '../engine3d/Engine3D'
import { renderSceneByEngine } from '../engine3d/renderers'
import { getDailySet, getScheduledTopicForDate, getSkillDrillSet, TOPICS } from '../generators'
import { addDays } from '../utils/seededRng'

function createMockCanvas(): HTMLCanvasElement {
  const ctx = {
    setTransform: () => {},
    clearRect: () => {},
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    closePath: () => {},
    fill: () => {},
    stroke: () => {},
    arc: () => {},
    rect: () => {},
    roundRect: () => {},
    setLineDash: () => {},
    fillText: () => {},
    measureText: (t: string) => ({ width: String(t).length * 7 }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
  }
  return {
    width: 600,
    height: 380,
    getContext: () => ctx,
    addEventListener: () => {},
    removeEventListener: () => {},
    getBoundingClientRect: () => ({ width: 600, height: 380 }),
  } as unknown as HTMLCanvasElement
}

describe('National Math Stars Daily 5 — Categorized Parametric Generators', () => {
  it('cycles cleanly through all 8 categorized topics over 8 consecutive calendar days', () => {
    const start = '2026-12-14'
    const seen = new Set<string>()
    for (let i = 0; i < TOPICS.length; i++) {
      const topic = getScheduledTopicForDate(addDays(start, i))
      seen.add(topic.id)
    }
    expect(seen.size).toBe(TOPICS.length)
  })

  it('produces deterministic, reproducible sets for the same date and topic', () => {
    const a = getDailySet('2026-12-14', 'geometry')
    const b = getDailySet('2026-12-14', 'geometry')
    expect(a).toEqual(b)
  })

  it('validates all 8 topics × 5 tiers across 32 calendar dates (1,280 generated questions)', () => {
    const start = '2026-12-01'
    for (let d = 0; d < 32; d++) {
      const dk = addDays(start, d)
      for (const topic of TOPICS) {
        const set = getDailySet(dk, topic.id)
        expect(set.questions).toHaveLength(5)

        set.questions.forEach((q, idx) => {
          expect(q.tier).toBe(idx + 1)
          expect(q.topicId).toBe(topic.id)
          expect(q.answer.trim().length).toBeGreaterThan(0)
          expect(q.scene.steps.length).toBeGreaterThanOrEqual(3)

          if (q.inputType === 'number') {
            const num = Number(q.answer)
            expect(Number.isFinite(num)).toBe(true)
            expect(Number.isInteger(num)).toBe(true)
            expect(num).toBeGreaterThan(0)
          } else {
            expect(q.choices).toBeDefined()
            expect(q.choices).toContain(q.answer)
          }
        })
      }
    }
  })

  it('renders every 3D step cleanly across all 8 interactive 3D engines with non-empty geometry', () => {
    const eng = new Engine3D(createMockCanvas())
    const dates = ['2026-12-14', '2026-12-19', '2027-01-03']
    let renderedSteps = 0

    for (const dk of dates) {
      for (const topic of TOPICS) {
        const set = getDailySet(dk, topic.id)
        for (const q of set.questions) {
          eng.setCamera(q.scene.defaultCam, true)
          for (const st of q.scene.steps) {
            eng.beginFrame('light')
            renderSceneByEngine(eng, q.scene.engine, st.data, 1)
            expect(eng.faces.length).toBeGreaterThan(0)
            eng.render()
            renderedSteps++
          }
        }
      }
    }

    expect(renderedSteps).toBeGreaterThan(300)
    eng.dispose()
  })

  it('generates 5-problem Skill Drill sets for every topic and tier (8 topics × 5 tiers)', () => {
    const eng = new Engine3D(createMockCanvas())
    for (const topic of TOPICS) {
      for (const tier of [1, 2, 3, 4, 5] as const) {
        const drill = getSkillDrillSet('2026-12-16', topic.id, tier, 5, 1)
        expect(drill.questions).toHaveLength(5)
        const ids = new Set(drill.questions.map((q) => q.id))
        expect(ids.size).toBe(5)

        for (const q of drill.questions) {
          expect(q.tier).toBe(tier)
          expect(q.topicId).toBe(topic.id)
          expect(q.dateKey).toBe('2026-12-16')
          expect(q.answer.trim().length).toBeGreaterThan(0)
          eng.setCamera(q.scene.defaultCam, true)
          eng.beginFrame('light')
          renderSceneByEngine(eng, q.scene.engine, q.scene.steps[0].data, 1)
          expect(eng.faces.length).toBeGreaterThan(0)
          eng.render()
        }
      }
    }
    eng.dispose()
  })
})
