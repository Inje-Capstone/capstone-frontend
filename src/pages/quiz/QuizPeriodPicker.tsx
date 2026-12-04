import { useRef, useState, type FormEvent } from 'react'

import { todayInKorea, dayMs, type QuizPeriod } from './quizPeriod'

export default function QuizPeriodPicker({ period, onChange, disabled }: {
  period: QuizPeriod
  onChange: (period: QuizPeriod) => void
  disabled: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(period)
  const [error, setError] = useState('')
  const today = todayInKorea()

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const days = (Date.parse(draft.end) - Date.parse(draft.start)) / dayMs
    if (!Number.isFinite(days) || days < 0 || days >= 7 || draft.end > today) {
      setError('오늘까지 최대 7일을 선택해 주세요.')
      return
    }
    onChange(draft)
    dialog.current?.close()
  }

  return <>
    <button type="button" className="secondary-button date-range-trigger" disabled={disabled} onClick={() => {
      setDraft(period)
      setError('')
      dialog.current?.showModal()
    }}>
      <span aria-hidden="true">▦</span> 기간 선택
    </button>
    <dialog ref={dialog} className="quiz-period-dialog" aria-labelledby="quiz-period-title">
      <form onSubmit={apply} data-form-hints="off">
        <h2 id="quiz-period-title">기간 선택</h2>
        <label>시작일<input type="date" required max={today} value={draft.start}
          onChange={event => setDraft({ ...draft, start: event.target.value })} /></label>
        <label>종료일<input type="date" required min={draft.start} max={today} value={draft.end}
          onChange={event => setDraft({ ...draft, end: event.target.value })} /></label>
        {error && <p role="alert">{error}</p>}
        <div className="row">
          <button type="submit">확인</button>
          <button type="button" className="secondary-button" onClick={() => dialog.current?.close()}>취소</button>
        </div>
      </form>
    </dialog>
  </>
}
