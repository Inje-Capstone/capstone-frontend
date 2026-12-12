import { useRef, useState } from 'react'
import { submitTicket, type TicketReceipt } from '../api/ticketApi'
import { getErrorMessage } from '../api/apiClient'
import './TicketSubmission.css'

const statusLabels = { PENDING: '심사 대기', APPROVED: '승인', REJECTED: '반려' }

export default function TicketSubmission() {
  const picker = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [receipt, setReceipt] = useState<TicketReceipt | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!file || busy) return
    setBusy(true)
    setError('')
    try {
      const result = await submitTicket(file)
      setReceipt(result)
      if (result.awardedPoints > 0) {
        window.dispatchEvent(new Event('lookie:ticket-reward'))
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return <>
    <button className="ticket-entry" onClick={() => dialog.current?.showModal()}>티켓인증</button>
    <dialog ref={dialog} className="ticket-dialog" aria-labelledby="ticket-title">
      <h2 id="ticket-title">티켓인증</h2>
      <button type="button" className="ticket-upload" disabled={busy}
              aria-label="티켓 이미지 선택" aria-describedby="ticket-format" onClick={() => picker.current?.click()}>
        <svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor"
             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 5H6a3 3 0 0 0-3 3v17a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3v-8M4 23l7-7 6 6 4-4 7 7" />
          <circle cx="10" cy="11" r="2" /><path d="M24 14V3m-4 4 4-4 4 4" />
        </svg>
      </button>
      <p id="ticket-format">JPEG·PNG · 최대 5MiB · 2,400만 화소</p>
      <input ref={picker} hidden type="file" accept="image/jpeg,image/png" disabled={busy} onChange={event => {
        const selected = event.target.files?.[0] ?? null
        const oversized = selected && selected.size > 5 * 1024 * 1024
        setFile(oversized ? null : selected)
        setReceipt(null)
        setError(oversized ? '5MB 이하의 이미지를 선택해 주세요.' : '')
      }} />
      {file && <p className="ticket-file" role="status">{file.name}</p>}
      {error && <p role="alert">{error}</p>}
      {receipt && <p role="status">
        접수 번호 {receipt.id} · {statusLabels[receipt.status]}<br />
        해당 주 시작일 {receipt.weekStart}
        {receipt.awardedPoints > 0 && <><br />보상 {receipt.awardedPoints.toLocaleString('ko-KR')}P 적립</>}
      </p>}
      <div className="ticket-actions"><button disabled={!file || busy || !!receipt} onClick={() => void submit()}>{busy ? '제출 중…' : '제출'}</button>
        <button className="secondary-button" onClick={() => dialog.current?.close()}>닫기</button></div>
    </dialog>
  </>
}