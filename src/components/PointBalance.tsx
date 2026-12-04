import './PointBalance.css'

export default function PointBalance({ balance }: { balance: number }) {
  return <strong className="point-balance" aria-label={`보유 포인트 ${balance.toLocaleString('ko-KR')}P`}>
    <span className="point-coin" aria-hidden="true">P</span>
    <span>{balance.toLocaleString('ko-KR')}P</span>
  </strong>
}
