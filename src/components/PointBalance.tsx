import { useCallback, useState } from 'react'
import { getPointHistory, type PointHistoryDirection } from '../api/pointApi'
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

const historyFilters = [[undefined, '전체'], ['EARNED', '적립'], ['SPENT', '사용']] as const

const signedPoints = new Intl.NumberFormat('ko-KR', { signDisplay: 'exceptZero' })
const historyDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul',
})

function PointHistoryList({ direction }: { direction?: PointHistoryDirection }) {
  const [page, setPage] = useState(0)
  const history = useResource(useCallback(
      (signal: AbortSignal) => getPointHistory(signal, page, direction), [page, direction],
  ))
  const currentPage = history.data?.page === page ? history.data : null

  return <>
    <div aria-live="polite" aria-busy={history.loading}>
      <ResourceState {...history} />
      {currentPage && (currentPage.items.length === 0
          ? <p className="muted">표시할 포인트 내역이 없어요.</p>
          : <ul>{currentPage.items.map((entry, index) => <li className="between" key={`${entry.recordedAt}-${index}`}>
            <p>{historyLabels[entry.type] ?? historyLabels.OTHER}<br />
              <time className="muted small" dateTime={entry.recordedAt}>{historyDate.format(new Date(entry.recordedAt))}</time>
            </p>
            <strong>{signedPoints.format(entry.amount)}P</strong>
          </li>)}</ul>)}
    </div>
    <div className="between" role="group" aria-label="포인트 내역 페이지">
      <button type="button" className="secondary-button small-button" disabled={page === 0 || history.loading}
              onClick={() => setPage(page - 1)}>이전</button>
      <span aria-live="polite">{page + 1}페이지</span>
      <button type="button" className="secondary-button small-button" disabled={!currentPage?.hasNext}
              onClick={() => setPage(page + 1)}>다음</button>
    </div>
  </>
}

function PointHistory({ onClose }: { onClose: () => void }) {
  const [direction, setDirection] = useState<PointHistoryDirection>()

  return <Modal title="포인트 내역" onClose={onClose}>
    <div className="chips" role="group" aria-label="포인트 내역 필터">
      {historyFilters.map(([value, label]) => <button type="button" key={value ?? 'all'}
                                                      className={'chip' + (direction === value ? ' active' : '')}
                                                      aria-pressed={direction === value} onClick={() => setDirection(value)}>{label}</button>)}
    </div>
    <PointHistoryList key={direction ?? 'all'} direction={direction} />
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