import { useId, useRef, useState } from 'react'
import { todayInKorea, dayMs, type QuizPeriod } from './quizPeriod'

const iso = (date: Date) => date.toISOString().slice(0, 10)
const monthOf = (date: string) => new Date(date.slice(0, 7) + '-01T00:00:00Z')

export default function QuizPeriodPicker({ period, onChange, disabled }: {
  period: QuizPeriod
  onChange: (period: QuizPeriod) => void
  disabled: boolean
}) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState(period)
  const [month, setMonth] = useState(() => monthOf(period.start))
  const [choosingEnd, setChoosingEnd] = useState(false)
  const [error, setError] = useState('')
  const today = todayInKorea()
  const firstDay = month.getUTCDay()
  const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate()
  const monthLabel = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(month)

  function moveMonth(offset: number) {
    setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1)))
  }

  function select(date: string) {
    if (!choosingEnd) {
      setDraft({ start: date, end: date })
      setChoosingEnd(true)
      setError('')
      return
    }
    const endpoints = [draft.start, date].sort()
    if ((Date.parse(endpoints[1]) - Date.parse(endpoints[0])) / dayMs >= 7) {
      setError('최대 7일을 선택해 주세요.')
      return
    }
    setDraft({ start: endpoints[0], end: endpoints[1] })
    setChoosingEnd(false)
    setError('')
  }

  return <div className="quiz-period-picker">
    <button type="button" className="secondary-button date-range-trigger" disabled={disabled}
      popoverTarget={id} onClick={() => {
        setDraft(period)
        setMonth(monthOf(period.start))
        setChoosingEnd(false)
        setError('')
      }}>
      기간 선택
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2m4 0h2" />
      </svg>
    </button>
    <div id={id} ref={panel} popover="auto" className="quiz-period-panel" aria-label="퀴즈 기간 선택">
      <div className="quiz-calendar-heading">
        <button type="button" className="secondary-button" aria-label="이전 달" onClick={() => moveMonth(-1)}>‹</button>
        <strong>{monthLabel}</strong>
        <button type="button" className="secondary-button" aria-label="다음 달"
          disabled={iso(month).slice(0, 7) >= today.slice(0, 7)} onClick={() => moveMonth(1)}>›</button>
      </div>
      <div className="quiz-calendar-grid">
        {['일', '월', '화', '수', '목', '금', '토'].map(day => <span key={day}>{day}</span>)}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1
          const date = iso(new Date(month.getTime() + index * dayMs))
          return <button key={date} type="button" className="secondary-button" disabled={date > today}
            style={index === 0 ? { gridColumnStart: firstDay + 1 } : undefined} aria-label={date}
            aria-pressed={date >= draft.start && date <= draft.end} onClick={() => select(date)}>{day}</button>
        })}
      </div>
      <p aria-live="polite">{draft.start} ~ {draft.end}</p>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <button type="button" onClick={() => { onChange(draft); panel.current?.hidePopover() }}>확인</button>
        <button type="button" className="secondary-button" onClick={() => panel.current?.hidePopover()}>취소</button>
      </div>
    </div>
  </div>
}
