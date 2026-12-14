import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { getDailySet, getScheduledTopicForDate, TOPICS } from '../generators'
import type { QuestionProgress, TopicId } from '../types'
import { addDays } from '../utils/seededRng'

interface CalendarStripProps {
  dateKey: string
  todayKey: string
  activeTopicId: TopicId
  progressMap: Record<string, QuestionProgress>
  onChangeDate: (newDate: string) => void
  onSelectTopic: (topicId: TopicId) => void
}

export function CalendarStrip({
  dateKey,
  todayKey,
  activeTopicId,
  progressMap,
  onChangeDate,
  onSelectTopic,
}: CalendarStripProps) {
  const scheduled = getScheduledTopicForDate(dateKey)
  const isToday = dateKey === todayKey

  return (
    <div className="schedule-bar no-print">
      <div className="date-controls">
        <div className="date-nav-group">
          <Calendar size={16} style={{ color: 'var(--primary)' }} />
          <button
            id="btn-prev-day"
            type="button"
            className="btn btn-icon btn-sm"
            title="Previous calendar day"
            onClick={() => onChangeDate(addDays(dateKey, -1))}
          >
            <ChevronLeft size={14} />
          </button>
          <input
            id="daily-date-picker"
            type="date"
            aria-label="Choose calendar date"
            className="date-input"
            value={dateKey}
            onChange={(e) => {
              if (e.target.value) onChangeDate(e.target.value)
            }}
          />
          <button
            id="btn-next-day"
            type="button"
            className="btn btn-icon btn-sm"
            title="Next calendar day"
            onClick={() => onChangeDate(addDays(dateKey, 1))}
          >
            <ChevronRight size={14} />
          </button>
          {!isToday && (
            <button id="btn-jump-today" type="button" className="btn btn-sm" onClick={() => onChangeDate(todayKey)}>
              Jump to Today
            </button>
          )}
        </div>

        <div className="schedule-summary">
          Scheduled {isToday ? "Today's" : `${dateKey}`} Category:{' '}
          <strong>
            {scheduled.dayTag} — {scheduled.name}
          </strong>{' '}
          (Fresh deterministic 5-question set)
        </div>
      </div>

      <nav className="topic-strip" aria-label="Categorized Topic Tracks">
        {TOPICS.map((t) => {
          const isActive = t.id === activeTopicId
          const isScheduled = t.id === scheduled.id
          const setForDate = getDailySet(dateKey, t.id)
          const solvedCount = setForDate.questions.filter((q) => progressMap[q.id]?.solved).length

          return (
            <button
              key={t.id}
              type="button"
              className={`topic-tab ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTopic(t.id)}
            >
              <div className="topic-tab-top">
                <span>
                  <span
                    className="topic-dot"
                    style={{ background: isActive ? '#ffffff' : t.accentHex }}
                  />
                  {t.dayTag}
                  {isScheduled ? ' · Day Pick' : ''}
                </span>
                <span style={{ fontFamily: 'ui-monospace, monospace' }}>{solvedCount}/5</span>
              </div>
              <div className="topic-tab-name">{t.shortName}</div>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
