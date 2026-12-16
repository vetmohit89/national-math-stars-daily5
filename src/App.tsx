import { BarChart3, Flame, Moon, Sun, Users } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarStrip } from './components/CalendarStrip'
import { ParentPortal } from './components/ParentPortal'
import { QuestionPanel, type SkillTypeOption } from './components/QuestionPanel'
import { Scene3DViewer } from './components/Scene3DViewer'
import { StudentSwitcherModal } from './components/StudentSwitcherModal'
import { getDailySet, getScheduledTopicForDate, getSkillDrillSet } from './generators'
import type { AppStore, Question, TopicId } from './types'
import {
  computeStudentAnalytics,
  createNewStudentProfile,
  getActiveStudent,
  getTodayKey,
  loadStore,
  mark3DViewed,
  recordAttempt,
  saveStore,
} from './utils/storage'

export default function App() {
  const todayKey = useMemo(() => getTodayKey(), [])
  const [store, setStore] = useState<AppStore>(() => loadStore())
  const [dateKey, setDateKey] = useState<string>(todayKey)
  const [topicId, setTopicId] = useState<TopicId>(() => getScheduledTopicForDate(todayKey).id)
  const [qIdx, setQIdx] = useState<number>(0)
  const [practiceMode, setPracticeMode] = useState<'daily' | 'drill'>('daily')
  const [drillTier, setDrillTier] = useState<1 | 2 | 3 | 4 | 5>(1)
  const [drillRound, setDrillRound] = useState<number>(1)
  const [manualUnlock, setManualUnlock] = useState<Record<string, boolean>>({})
  const [viewMode, setViewMode] = useState<'practice' | 'parent'>('practice')
  const [showStudents, setShowStudents] = useState<boolean>(false)

  const questionStartRef = useRef<number>(0)

  useEffect(() => {
    saveStore(store)
    document.documentElement.setAttribute('data-theme', store.theme)
  }, [store])

  const activeStudent = useMemo(() => getActiveStudent(store), [store])
  const dailySet = useMemo(() => getDailySet(dateKey, topicId), [dateKey, topicId])
  const skillTypes = useMemo<SkillTypeOption[]>(
    () =>
      dailySet.questions.map((q) => ({
        tier: q.tier,
        subskill: q.subskill,
        title: q.title,
      })),
    [dailySet],
  )
  const activeSet = useMemo(
    () => (practiceMode === 'drill' ? getSkillDrillSet(dateKey, topicId, drillTier, 5, drillRound) : dailySet),
    [practiceMode, dateKey, topicId, drillTier, drillRound, dailySet],
  )
  const activeQuestion = activeSet.questions[Math.min(qIdx, activeSet.questions.length - 1)]
  const analytics = useMemo(() => computeStudentAnalytics(activeStudent, todayKey), [activeStudent, todayKey])

  const unlocked3D = Boolean(activeStudent.progress[activeQuestion.id]?.solved || manualUnlock[activeQuestion.id])

  useEffect(() => {
    questionStartRef.current = Date.now()
  }, [activeQuestion.id, activeStudent.id])

  const handleDateChange = (newDate: string) => {
    setDateKey(newDate)
    const scheduled = getScheduledTopicForDate(newDate)
    setTopicId(scheduled.id)
    setPracticeMode('daily')
    setDrillRound(1)
    setQIdx(0)
  }

  const handleSelectTopic = (newTopic: TopicId) => {
    setTopicId(newTopic)
    setDrillRound(1)
    if (practiceMode === 'drill') {
      setQIdx(0)
      return
    }
    const set = getDailySet(dateKey, newTopic)
    const firstUnsolved = set.questions.findIndex((q) => !activeStudent.progress[q.id]?.solved)
    setQIdx(firstUnsolved >= 0 ? firstUnsolved : 0)
  }

  const handleStartDrill = (tier: 1 | 2 | 3 | 4 | 5) => {
    setPracticeMode('drill')
    setDrillTier(tier)
    setDrillRound(1)
    setQIdx(0)
  }

  const handleExitDrill = () => {
    if (practiceMode === 'daily') return
    setPracticeMode('daily')
    setQIdx(Math.min(4, Math.max(0, drillTier - 1)))
  }

  const handleNextDrillRound = () => {
    setDrillRound((r) => r + 1)
    setQIdx(0)
  }

  const handlePrintSet = () => {
    if (typeof window !== 'undefined') window.print()
  }

  const handleSubmitAnswer = (question: Question, rawVal: string, usedHint: boolean): boolean => {
    const isCorrect = rawVal.trim().toLowerCase() === question.answer.trim().toLowerCase()
    const started = questionStartRef.current || Date.now()
    const elapsedSec = Math.max(1, (Date.now() - started) / 1000)
    questionStartRef.current = Date.now()
    setStore((prev) => recordAttempt(prev, question, isCorrect, usedHint, isCorrect || unlocked3D, elapsedSec))
    if (isCorrect) setManualUnlock((prev) => ({ ...prev, [question.id]: true }))
    return isCorrect
  }

  const handleUnlock3D = () => {
    setManualUnlock((prev) => ({ ...prev, [activeQuestion.id]: true }))
    setStore((prev) => mark3DViewed(prev, activeQuestion))
    if (typeof window !== 'undefined' && window.innerWidth < 960) {
      window.requestAnimationFrame(() => {
        document.getElementById('scene-3d-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  const solvedInCurrentSet = activeSet.questions.filter((q) => activeStudent.progress[q.id]?.solved).length

  return (
    <div className="app-shell">
      {/* Header */}
      <header className={`app-header ${viewMode === 'practice' ? 'no-print' : ''}`}>
        <div className="brand-block">
          <div className="brand-row">
            <h1 className="brand-title">National Math Stars · Daily 5</h1>
            <span className="grade-badge">Grade {activeStudent.grade} · 8 Topic Tracks</span>
          </div>
          <p className="brand-sub">
            Structured daily reasoning sets (never random) with interactive 3D step-by-step explanations
          </p>
        </div>

        <div className="header-actions no-print">
          <div className="stat-chip" title="Current daily practice streak">
            <Flame size={14} style={{ color: '#d97706' }} />
            <span className="mono">{analytics.currentStreak}d</span>
            <span style={{ color: 'var(--muted)' }}>streak</span>
          </div>
          <div className="stat-chip" title="Solved in this Daily 5 set">
            <span style={{ color: 'var(--muted)' }}>Set</span>
            <span className="mono">{solvedInCurrentSet}/5</span>
          </div>
          <button
            id="btn-switch-student"
            type="button"
            className="btn"
            onClick={() => setShowStudents(true)}
          >
            <Users size={14} />
            <span>
              {activeStudent.avatar} {activeStudent.name}
            </span>
          </button>
          <button
            id="btn-parent-portal"
            type="button"
            className={`btn ${viewMode === 'parent' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode((v) => (v === 'parent' ? 'practice' : 'parent'))}
          >
            <BarChart3 size={14} />
            Parent Report
          </button>
          <button
            id="btn-toggle-theme"
            type="button"
            className="btn btn-icon"
            title="Toggle light/dark mode"
            aria-label="Toggle theme"
            onClick={() =>
              setStore((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }))
            }
          >
            {store.theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        </div>
      </header>

      {viewMode === 'parent' ? (
        <ParentPortal
          store={store}
          student={activeStudent}
          todayKey={todayKey}
          onBack={() => setViewMode('practice')}
          onPracticeTopic={(tid) => {
            setViewMode('practice')
            handleSelectTopic(tid)
          }}
          onUpdatePin={(newPin) => setStore((prev) => ({ ...prev, parentPin: newPin }))}
          onImportStore={(imported) => setStore(imported)}
        />
      ) : (
        <>
          <div className="no-print">
            <CalendarStrip
              dateKey={dateKey}
              todayKey={todayKey}
              activeTopicId={topicId}
              progressMap={activeStudent.progress}
              onChangeDate={handleDateChange}
              onSelectTopic={handleSelectTopic}
            />
          </div>

          <main className="workspace-grid no-print">
            <QuestionPanel
              key={`${activeStudent.id}-${activeQuestion.id}`}
              dailySet={activeSet}
              qIdx={qIdx}
              practiceMode={practiceMode}
              drillTier={drillTier}
              drillRound={drillRound}
              skillTypes={skillTypes}
              progressMap={activeStudent.progress}
              onSelectQuestion={(idx) => setQIdx(idx)}
              onSubmitAnswer={handleSubmitAnswer}
              onOpen3D={handleUnlock3D}
              onStartDrill={handleStartDrill}
              onExitDrill={handleExitDrill}
              onNextDrillRound={handleNextDrillRound}
              onPrintSet={handlePrintSet}
            />

            <Scene3DViewer
              question={activeQuestion}
              unlocked={unlocked3D}
              theme={store.theme}
              onUnlock={handleUnlock3D}
            />
          </main>

          {/* Clean Print-Only 5-Question Worksheet + Page 2 Answer Key */}
          <section className="print-only-sheet" aria-hidden="true">
            <div className="print-ws-header">
              <div>
                <h2>
                  National Math Stars · {activeSet.topic.name}
                  {practiceMode === 'drill' ? ` · Skill Drill (${activeQuestion.subskill})` : ' · Daily 5'}
                </h2>
                <p>
                  Grade {activeStudent.grade} · Date: {dateKey}
                  {practiceMode === 'drill' ? ` · Type ${drillTier} · Set #${drillRound}` : ''}
                </p>
              </div>
              <div className="print-ws-meta">Name: ___________________ &nbsp; Score: _____ / 5</div>
            </div>

            {activeSet.questions.map((q, idx) => (
              <div key={q.id} className="print-ws-card">
                <div className="print-ws-title">
                  <span>
                    {idx + 1}. {q.title} ({q.subskill})
                  </span>
                  <span>
                    {'★'.repeat(q.tier)}
                    {'☆'.repeat(5 - q.tier)}
                  </span>
                </div>
                <p className="print-ws-prompt">{q.prompt}</p>
                {q.codeClues ? (
                  <pre className="print-ws-pre">{q.clues.join('\n')}</pre>
                ) : (
                  <ul className="print-ws-clues">
                    {q.clues.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                )}
                <p className="print-ws-ask">{q.ask}</p>
                {q.choices && (
                  <p className="print-ws-choices">Choices: {q.choices.join('   |   ')}</p>
                )}
                <div className="print-ws-answer-row">
                  <span>
                    Answer: ________________ {q.unit || ''}
                  </span>
                  <span className="print-ws-work-lbl">Work space</span>
                </div>
              </div>
            ))}

            <div className="print-ws-key">
              <h3>Answer Key · {activeSet.topic.name} ({dateKey})</h3>
              <ol>
                {activeSet.questions.map((q) => (
                  <li key={q.id}>
                    <strong>
                      {q.answer}
                      {q.unit ? ` ${q.unit}` : ''}
                    </strong>{' '}
                    — {q.title}: {q.hint}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </>
      )}

      {showStudents && (
        <StudentSwitcherModal
          students={store.students}
          activeStudentId={activeStudent.id}
          onSelect={(id) => setStore((prev) => ({ ...prev, activeStudentId: id }))}
          onCreate={(name, grade, avatar) => {
            const stu = createNewStudentProfile(name, grade, avatar)
            setStore((prev) => ({
              ...prev,
              activeStudentId: stu.id,
              students: [...prev.students, stu],
            }))
          }}
          onDelete={(id) => {
            setStore((prev) => {
              const remaining = prev.students.filter((s) => s.id !== id)
              if (remaining.length === 0) return prev
              return {
                ...prev,
                activeStudentId: prev.activeStudentId === id ? remaining[0].id : prev.activeStudentId,
                students: remaining,
              }
            })
          }}
          onClose={() => setShowStudents(false)}
        />
      )}
    </div>
  )
}
