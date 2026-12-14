import { CheckCircle2, Eye, HelpCircle } from 'lucide-react'
import { useState } from 'react'
import type { DailySet, Question, QuestionProgress } from '../types'

interface QuestionPanelProps {
  dailySet: DailySet
  qIdx: number
  progressMap: Record<string, QuestionProgress>
  onSelectQuestion: (idx: number) => void
  onSubmitAnswer: (question: Question, answerValue: string, usedHint: boolean) => boolean
  onOpen3D: () => void
}

export function QuestionPanel({
  dailySet,
  qIdx,
  progressMap,
  onSelectQuestion,
  onSubmitAnswer,
  onOpen3D,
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

      <div className="q-pills" role="tablist" aria-label="Daily 5 Questions">
        {dailySet.questions.map((item, idx) => {
          const solved = Boolean(progressMap[item.id]?.solved)
          const active = idx === qIdx
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`q-pill ${active ? 'active' : solved ? 'solved' : ''}`}
              onClick={() => onSelectQuestion(idx)}
            >
              {solved ? `Q${idx + 1} ✓` : `Q${idx + 1}`}
            </button>
          )
        })}
      </div>

      <hr className="divider" />

      <div className="q-meta-row">
        <span>
          Question {qIdx + 1} of 5 · {question.subskill}
        </span>
        {isSolved && (
          <span className="solved-tag">
            <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
            Solved
          </span>
        )}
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
          {question.unit && <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{question.unit}</span>}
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
