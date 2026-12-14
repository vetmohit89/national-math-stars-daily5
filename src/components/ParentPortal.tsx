import { ArrowLeft, Download, Lock, Printer, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { getTopicById } from '../generators'
import type { AppStore, StudentProfile, TopicId } from '../types'
import { computeStudentAnalytics, exportStudentCSV } from '../utils/storage'

interface ParentPortalProps {
  store: AppStore
  student: StudentProfile
  todayKey: string
  onBack: () => void
  onPracticeTopic: (topicId: TopicId) => void
  onUpdatePin: (newPin: string) => void
  onImportStore: (imported: AppStore) => void
}

export function ParentPortal({
  store,
  student,
  todayKey,
  onBack,
  onPracticeTopic,
  onUpdatePin,
  onImportStore,
}: ParentPortalProps) {
  const [unlocked, setUnlocked] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinSavedMsg, setPinSavedMsg] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const analytics = computeStudentAnalytics(student, todayKey)

  const handlePinSubmit = () => {
    if (pinInput.trim() === store.parentPin) {
      setUnlocked(true)
      setPinError(false)
    } else {
      setPinError(true)
    }
  }

  const downloadText = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadCSV = () => {
    const csv = exportStudentCSV(student)
    downloadText(`${student.name.toLowerCase().replace(/\s+/g, '_')}_nms_report_${todayKey}.csv`, csv, 'text/csv')
  }

  const handleExportJSON = () => {
    downloadText(
      `national_math_stars_backup_${todayKey}.json`,
      JSON.stringify(store, null, 2),
      'application/json',
    )
  }

  const handleImportJSON = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppStore
        if (parsed && Array.isArray(parsed.students) && parsed.students.length > 0) {
          onImportStore(parsed)
          setPinSavedMsg('Backup restored successfully!')
        } else {
          setPinSavedMsg('Invalid backup file format.')
        }
      } catch {
        setPinSavedMsg('Could not parse JSON backup file.')
      }
    }
    reader.readAsText(file)
  }

  if (!unlocked) {
    return (
      <div className="panel-card section-pad" style={{ maxWidth: 440, margin: '24px auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Lock size={18} style={{ color: 'var(--primary)' }} />
          <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Parent Progress Portal</h2>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: '0.84rem', color: 'var(--muted)' }}>
          Enter your 4-digit Parent PIN to view mastery reports, printable summaries, and data backups. (Default PIN:{' '}
          <code>{store.parentPin}</code>)
        </p>
        <div className="answer-row">
          <input
            id="parent-pin-input"
            type="password"
            inputMode="numeric"
            placeholder="Enter PIN (default 1234)"
            className="answer-input"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handlePinSubmit()
            }}
          />
          <button id="btn-unlock-parent" type="button" className="btn btn-primary" onClick={handlePinSubmit}>
            Unlock
          </button>
        </div>
        {pinError && (
          <div className="feedback-banner err" style={{ marginTop: 10 }}>
            Incorrect PIN. Try again (default is 1234).
          </div>
        )}
        <div style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-sm" onClick={onBack}>
            <ArrowLeft size={14} />
            Back to Practice
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="parent-wrap">
      <div className="date-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="btn btn-sm no-print" onClick={onBack}>
            <ArrowLeft size={14} />
            Back to Practice
          </button>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>
              {student.avatar} {student.name} — Parent Progress Report (Grade {student.grade})
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Generated on {todayKey}</div>
          </div>
        </div>

        <div className="btn-group no-print" style={{ flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => window.print()}>
            <Printer size={14} />
            Print Report
          </button>
          <button type="button" className="btn btn-sm" onClick={handleDownloadCSV}>
            <Download size={14} />
            CSV Report
          </button>
          <button type="button" className="btn btn-sm" onClick={handleExportJSON}>
            <Download size={14} />
            JSON Backup
          </button>
          <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} />
            Restore Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleImportJSON(f)
            }}
          />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Solved</div>
          <div className="kpi-value">{analytics.totalSolved}</div>
          <div className="kpi-sub">{analytics.totalAttempted} attempted across all dates</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">First-Try Accuracy</div>
          <div className="kpi-value">{analytics.firstTryRate}%</div>
          <div className="kpi-sub">Solved on attempt #1 without hints</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Daily Streak</div>
          <div className="kpi-value">{analytics.currentStreak}d</div>
          <div className="kpi-sub">Longest streak: {analytics.longestStreak} days</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Full Daily 5 Days</div>
          <div className="kpi-value">{analytics.completedDays}</div>
          <div className="kpi-sub">Days with 5+ solved questions</div>
        </div>
      </div>

      {/* Recommended Next Focus */}
      <div className="panel-card section-pad" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div className="kicker">Recommended Focus Category</div>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: 2 }}>
            {analytics.recommendedTopic.topicName} ({analytics.recommendedTopic.shortName})
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            {analytics.recommendedTopic.attempted === 0
              ? 'Not yet practiced — great next categorized topic to introduce!'
              : `${analytics.recommendedTopic.solved}/${analytics.recommendedTopic.attempted} solved (${analytics.recommendedTopic.masteryPct}% accuracy).`}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm no-print"
          onClick={() => onPracticeTopic(analytics.recommendedTopic.topicId)}
        >
          Practice {analytics.recommendedTopic.shortName} →
        </button>
      </div>

      {/* Topic Mastery + 28-Day Heatmap */}
      <div className="parent-two-col">
        <section className="panel-card section-pad">
          <h3 className="section-title">Mastery by Categorized Topic (8 Pillars)</h3>
          <div className="mastery-list">
            {analytics.topicStats.map((st) => (
              <div key={st.topicId} className="mastery-row">
                <div className="mastery-meta">
                  <span>
                    <span className="topic-dot" style={{ background: st.accentHex }} />
                    <strong>{st.topicName}</strong>
                  </span>
                  <span style={{ fontFamily: 'ui-monospace, monospace', color: 'var(--muted)' }}>
                    {st.solved}/{st.attempted} ({st.masteryPct}%)
                    {st.avgTimeSec > 0 ? ` · ${st.avgTimeSec}s avg` : ''}
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${st.masteryPct}%`, background: st.accentHex }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card section-pad">
          <h3 className="section-title">Last 28 Days Activity</h3>
          <div className="heatmap-grid">
            {analytics.last28Days.map((d) => {
              const lv = d.solvedCount >= 5 ? 'lv3' : d.solvedCount >= 3 ? 'lv2' : d.solvedCount >= 1 ? 'lv1' : ''
              const dayNum = d.dateKey.slice(8)
              return (
                <div
                  key={d.dateKey}
                  className={`heat-cell ${lv}`}
                  title={`${d.dateKey}: ${d.solvedCount} solved`}
                >
                  <span>{dayNum}</span>
                  <span style={{ fontSize: '0.62rem', opacity: 0.85 }}>{d.solvedCount > 0 ? `${d.solvedCount}/5` : ''}</span>
                </div>
              )
            })}
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '0.75rem', color: 'var(--muted)' }}>
            Dark green = completed Daily 5 (5+ questions). Light green = partial practice.
          </p>
        </section>
      </div>

      {/* Recent Question Log */}
      <section className="panel-card section-pad">
        <h3 className="section-title">Recent Session Log</h3>
        {analytics.recentActivity.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>
            No questions attempted yet for {student.name}. Complete today&apos;s Daily 5 to populate the report!
          </p>
        ) : (
          <div className="log-table-wrap">
            <table className="log-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Tier</th>
                  <th>Status</th>
                  <th>Attempts</th>
                  <th>Hint</th>
                  <th>3D Proof</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {analytics.recentActivity.map((item) => {
                  const topic = getTopicById(item.topicId)
                  return (
                    <tr key={item.questionId}>
                      <td style={{ fontFamily: 'ui-monospace, monospace' }}>{item.dateKey}</td>
                      <td>{topic.shortName}</td>
                      <td>{'★'.repeat(item.tier)}</td>
                      <td style={{ color: item.solved ? 'var(--success)' : 'var(--warning)', fontWeight: 700 }}>
                        {item.solved ? (item.firstTry ? 'Solved (1st try)' : 'Solved') : 'In Progress'}
                      </td>
                      <td>{item.attempts}</td>
                      <td>{item.usedHint ? 'Yes' : 'No'}</td>
                      <td>{item.viewed3D ? 'Viewed' : '—'}</td>
                      <td style={{ fontFamily: 'ui-monospace, monospace' }}>{item.timeSpentSec}s</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Parent PIN Setting */}
      <section className="panel-card section-pad no-print" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Change Parent PIN</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            Update the PIN used to open this Parent Portal.
          </div>
        </div>
        <div className="btn-group">
          <input
            type="password"
            inputMode="numeric"
            placeholder="New PIN (4+ digits)"
            className="date-input"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              if (newPin.trim().length >= 4) {
                onUpdatePin(newPin.trim())
                setNewPin('')
                setPinSavedMsg('Parent PIN updated!')
              } else {
                setPinSavedMsg('PIN must be at least 4 characters.')
              }
            }}
          >
            Save PIN
          </button>
        </div>
        {pinSavedMsg && <div style={{ width: '100%', fontSize: '0.8rem', color: 'var(--success)' }}>{pinSavedMsg}</div>}
      </section>
    </div>
  )
}
