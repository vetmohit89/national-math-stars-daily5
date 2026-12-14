import { Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import type { StudentProfile } from '../types'
import { AVATAR_CHOICES } from '../utils/storage'

interface StudentSwitcherModalProps {
  students: StudentProfile[]
  activeStudentId: string
  onSelect: (id: string) => void
  onCreate: (name: string, grade: 2 | 3 | 4, avatar: string) => void
  onDelete: (id: string) => void
  onClose: () => void
}

export function StudentSwitcherModal({
  students,
  activeStudentId,
  onSelect,
  onCreate,
  onDelete,
  onClose,
}: StudentSwitcherModalProps) {
  const [name, setName] = useState('')
  const [grade, setGrade] = useState<2 | 3 | 4>(3)
  const [avatar, setAvatar] = useState(AVATAR_CHOICES[0])

  const handleAdd = () => {
    if (!name.trim()) return
    onCreate(name.trim(), grade, avatar)
    setName('')
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Student Profiles">
      <div className="modal-card">
        <div className="modal-header">
          <h2>Student Accounts</h2>
          <button type="button" className="btn btn-icon btn-sm" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="student-list">
          {students.map((s) => {
            const solvedCount = Object.values(s.progress).filter((p) => p.solved).length
            const isActive = s.id === activeStudentId
            return (
              <div key={s.id} className={`student-item ${isActive ? 'active' : ''}`}>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 0,
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    flex: 1,
                    padding: 0,
                  }}
                  onClick={() => {
                    onSelect(s.id)
                    onClose()
                  }}
                >
                  <span style={{ fontSize: '1.35rem' }}>{s.avatar}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      {s.name} {isActive ? '· Active' : ''}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      Grade {s.grade} · {solvedCount} solved
                    </div>
                  </div>
                </button>
                {students.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-icon btn-sm"
                    title="Delete profile"
                    onClick={() => onDelete(s.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <hr className="divider" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>Add New Student</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="new-student-name"
              type="text"
              placeholder="Student name..."
              className="answer-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd()
              }}
            />
            <select
              aria-label="Grade"
              className="date-input"
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as 2 | 3 | 4)}
            >
              <option value={2}>Grade 2</option>
              <option value={3}>Grade 3</option>
              <option value={4}>Grade 4</option>
            </select>
          </div>

          <div className="avatar-picker">
            {AVATAR_CHOICES.map((av) => (
              <button
                key={av}
                type="button"
                className={`avatar-btn ${avatar === av ? 'selected' : ''}`}
                onClick={() => setAvatar(av)}
              >
                {av}
              </button>
            ))}
          </div>

          <button id="btn-add-student" type="button" className="btn btn-primary" onClick={handleAdd}>
            <Plus size={14} />
            Create Student Profile
          </button>
        </div>
      </div>
    </div>
  )
}
