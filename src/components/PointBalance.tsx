import { useState } from 'react'
import { getRecentPointHistory } from '../api/pointApi'
import { useResource } from '../hooks/useResource'
import Modal from './Modal'
import ResourceState from './ResourceState'
import './PointBalance.css'

const historyLabels = {
  VIDEO_CLICK: '영상 보상',
  VIDEO_INNING: '이닝 시청 보상',
  WEEKLY_QUIZ: '주간 퀴즈 보상',
  SHOP_PURCHASE: '상점 구매',
  WEEKLY_TICKET: '주간 티켓 보상',
  OTHER: '기타',
}

const signedPoints = new Intl.NumberFormat('ko-KR', { signDisplay: 'exceptZero' })
const historyDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul',
})

function PointHistory({ onClose }: { onClose: () => void }) {
  const history = useResource(getRecentPointHistory)

  return <Modal title="최근 포인트 내역" onClose={onClose}>
    <ResourceState {...history} />
    {history.data && (history.data.length === 0
        ? <p className="muted">포인트 적립·사용 내역이 없어요.</p>
        : <ul>{history.data.map((entry, index) => <li className="between" key={`${entry.recordedAt}-${index}`}>
          <p>{historyLabels[entry.type] ?? historyLabels.OTHER}<br />
            <time className="muted small" dateTime={entry.recordedAt}>{historyDate.format(new Date(entry.recordedAt))}</time>
          </p>
          <strong>{signedPoints.format(entry.amount)}P</strong>
        </li>)}</ul>)}
  </Modal>
}

export default function PointBalance({ balance, showHistory = false }: { balance: number; showHistory?: boolean }) {
  const [historyOpen, setHistoryOpen] = useState(false)
  const amount = balance.toLocaleString('ko-KR')
  const content = <>
    <span className="point-coin" aria-hidden="true">P</span>
    <span>{amount}P</span>
  </>

  if (!showHistory) return <strong className="point-balance" aria-label={`보유 포인트 ${amount}P`}>{content}</strong>

  return <>
    <button type="button" className="point-balance" aria-label={`보유 포인트 ${amount}P, 포인트 내역 보기`}
            aria-haspopup="dialog" onClick={() => setHistoryOpen(true)}>{content}</button>
    {historyOpen && <PointHistory onClose={() => setHistoryOpen(false)} />}
  </>
}