import { CheckCircle2, Eye, HelpCircle, Layers, Printer, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import type { DailySet, Question, QuestionProgress } from '../types'

export interface SkillTypeOption {
  tier: 1 | 2 | 3 | 4 | 5
  subskill: string
  title: string
}

interface QuestionPanelProps {
  dailySet: DailySet
  qIdx: number
  practiceMode: 'daily' | 'drill'
  drillTier: 1 | 2 | 3 | 4 | 5
  drillRound: number
  skillTypes: SkillTypeOption[]
  progressMap: Record<string, QuestionProgress>
  onSelectQuestion: (idx: number) => void
  onSubmitAnswer: (question: Question, answerValue: string, usedHint: boolean) => boolean
  onOpen3D: () => void
  onStartDrill: (tier: 1 | 2 | 3 | 4 | 5) => void
  onExitDrill: () => void
  onNextDrillRound: () => void
  onPrintSet: () => void
}

export function QuestionPanel({
  dailySet,
  qIdx,
  practiceMode,
  drillTier,
  drillRound,
  skillTypes,
  progressMap,
  onSelectQuestion,
  onSubmitAnswer,
  onOpen3D,
  onStartDrill,
  onExitDrill,
  onNextDrillRound,
  onPrintSet,
}: QuestionPanelProps) {
  const question = dailySet.questions[qIdx]
  const prog = progressMap[question.id]
  const isSolved = Boolean(prog?.solved)

  const [inputVal, setInputVal] = useState(isSolved && question.inputType === 'number' ? question.answer : '')
  const [hintOpen, setHintOpen] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const handleCheck = (overrideVal?: string) => {
    const val = (overrideVal ?? inputVal).trim()
    if (!val) return
    const correct = onSubmitAnswer(question, val, hintOpen)
    if (correct) {
      setFeedback({
        ok: true,
        text: `Spot on! ${question.answer}${question.unit ? ' ' + question.unit : ''} is correct. Explore the step-by-step 3D proof on the right!`,
      })
    } else {
      setFeedback({
        ok: false,
        text: 'Not quite yet — try another answer, check the Hint, or walk through the 3D Solution.',
      })
    }
  }

  return (
    <section className="panel-card question-panel" aria-label="Question Workspace">
      <div className="panel-top">
        <div>
          <div className="kicker">
            {dailySet.topic.dayTag} · {dailySet.topic.name}
          </div>
          <p className="topic-desc">{dailySet.topic.description}</p>
        </div>
        <span className="diff-pill" title={`Difficulty ${question.tier} of 5`}>
          {'★'.repeat(question.tier)}
          {'☆'.repeat(5 - question.tier)}
        </span>
      </div>

      {/* Mode Switcher: Daily 5 Mix vs Practice 1 Type (5 Similar) */}
      <div className="mode-switch-row">
        <div className="mode-tabs" role="group" aria-label="Practice Mode">
          <button
            id="btn-mode-daily"
            type="button"
            className={`mode-tab ${practiceMode === 'daily' ? 'active' : ''}`}
            onClick={onExitDrill}
          >
            Daily 5 (Mix)
          </button>
          <button
            id="btn-mode-drill"
            type="button"
            className={`mode-tab ${practiceMode === 'drill' ? 'active' : ''}`}
            onClick={() => onStartDrill(question.tier)}
          >
            <Layers size={12} />
            Skill Drill (5 Similar)
          </button>
        </div>

        <button
          id="btn-print-worksheet"
          type="button"
          className="btn btn-sm"
          title="Print these 5 questions as a worksheet"
          onClick={onPrintSet}
        >
          <Printer size={13} />
          Print 5
        </button>
      </div>

      {practiceMode === 'drill' && (
        <div className="skill-picker" role="group" aria-label="Choose Problem Type to Drill">
          {skillTypes.map((st) => (
            <button
              key={st.tier}
              type="button"
              className={`skill-chip ${drillTier === st.tier ? 'active' : ''}`}
              onClick={() => onStartDrill(st.tier)}
            >
              <span className="skill-chip-tier">Type {st.tier}</span>
              <span>{st.subskill}</span>
            </button>
          ))}
        </div>
      )}

      <div className="q-pills" role="tablist" aria-label={practiceMode === 'drill' ? 'Skill Drill Problems' : 'Daily 5 Questions'}>
        {dailySet.questions.map((item, idx) => {
          const solved = Boolean(progressMap[item.id]?.solved)
          const active = idx === qIdx
          const prefix = practiceMode === 'drill' ? `#${idx + 1}` : `Q${idx + 1}`
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`q-pill ${active ? 'active' : solved ? 'solved' : ''}`}
              onClick={() => onSelectQuestion(idx)}
            >
              {solved ? `${prefix} ✓` : prefix}
            </button>
          )
        })}
      </div>

      <hr className="divider" />

      <div className="q-meta-row">
        <span>
          {practiceMode === 'drill'
            ? `Drill Set #${drillRound} · Problem ${qIdx + 1} of ${dailySet.questions.length} · ${question.subskill}`
            : `Question ${qIdx + 1} of 5 · ${question.subskill}`}
        </span>
        <div className="btn-group">
          {isSolved && (
            <span className="solved-tag">
              <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              Solved
            </span>
          )}
          {practiceMode === 'daily' ? (
            <button
              id="btn-drill-this-type"
              type="button"
              className="inline-action-btn"
              onClick={() => onStartDrill(question.tier)}
            >
              Practice 5 like this →
            </button>
          ) : (
            <button
              id="btn-fresh-drill-set"
              type="button"
              className="inline-action-btn"
              onClick={onNextDrillRound}
            >
              <RefreshCw size={11} />
              New 5
            </button>
          )}
        </div>
      </div>

      <h2 className="q-title">{question.title}</h2>
      <p className="q-prompt">{question.prompt}</p>

      {question.codeClues ? (
        <pre className="clue-pre">{question.clues.join('\n')}</pre>
      ) : (
        <div className="clues-list">
          {question.clues.map((c, i) => (
            <div key={i} className="clue-item">
              <span style={{ color: 'var(--muted)', fontWeight: 700 }}>•</span>
              <span>{c}</span>
            </div>
          ))}
        </div>
      )}

      <p className="q-ask">{question.ask}</p>

      {question.inputType === 'number' ? (
        <div className="answer-row">
          <input
            id="answer-number-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Type your answer..."
            className="answer-input"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCheck()
            }}
          />
          {question.unit && <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--muted)' }}>{question.unit}</span>}
          <button id="btn-check-answer" type="button" className="btn btn-primary" onClick={() => handleCheck()}>
            Check
          </button>
        </div>
      ) : (
        <div className="choice-grid">
          {(question.choices || []).map((choice) => {
            const isCorrectShown = isSolved && choice === question.answer
            return (
              <button
                key={choice}
                type="button"
                className={`choice-btn ${isCorrectShown ? 'correct' : ''}`}
                onClick={() => handleCheck(choice)}
              >
                {choice}
              </button>
            )
          })}
        </div>
      )}

      {feedback && (
        <div className={`feedback-banner ${feedback.ok ? 'ok' : 'err'}`} role="status">
          {feedback.text}
        </div>
      )}

      {hintOpen && (
        <div className="hint-banner">
          <strong>Hint:</strong> {question.hint}
        </div>
      )}

      <div className="action-footer">
        <div className="btn-group">
          <button
            id="btn-toggle-hint"
            type="button"
            className="btn btn-sm"
            onClick={() => setHintOpen((o) => !o)}
          >
            <HelpCircle size={13} />
            {hintOpen ? 'Hide Hint' : 'Hint'}
          </button>
          <button id="btn-open-3d" type="button" className="btn btn-sm" onClick={onOpen3D}>
            <Eye size={13} />
            3D Solution
          </button>
        </div>

        <div className="btn-group">
          <button
            id="btn-prev-question"
            type="button"
            className="btn btn-sm"
            disabled={qIdx === 0}
            onClick={() => onSelectQuestion(qIdx - 1)}
          >
            ← Prev
          </button>
          <button
            id="btn-next-question"
            type="button"
            className="btn btn-sm"
            disabled={qIdx === dailySet.questions.length - 1}
            onClick={() => onSelectQuestion(qIdx + 1)}
          >
            Next →
          </button>
        </div>
      </div>
    </section>
  )
}
