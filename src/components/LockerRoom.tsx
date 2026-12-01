import { useEffect, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Outfit } from '../api/shopApi'
import { mascotArt, mascotLayers, useMascotGender } from '../state/mascot'
import { useProgress } from '../state/ProgressContext'
import RookieMascot from './RookieMascot'

// 루키의 라커룸 — 카드 전체를 채우는 도트풍 장면(가로 200 × 세로 150칸). 카드 비율이 화면마다 달라
// 가운데를 기준으로 잘라 채우고(slice), 루키도 장면 안에 그려 위치가 어긋나지 않게 한다.
// 가운데 라커가 열려 지금 착용한 모자·유니폼이 걸리고, 성별 바꾸기는 바닥의 '선수 교체' 명패.
const teamColor: Record<string, string> = {
  lg: '#a50034', hanwha: '#ed5f13', ssg: '#c3223b', samsung: '#1752a0', nc: '#264264',
  kt: '#272629', lotte: '#20314c', kia: '#b72032', doosan: '#21365c', kiwoom: '#65182b',
}
const basicColor = '#2f5fd0'
const TOP = 22, H = 86  // 라커 위 끝·높이
const WALK_MS = 1100    // 걸어 나가기·들어오기 한 번(라커룸 CSS와 같다)

function colorOf(team: string | null | undefined): string {
  return teamColor[team?.toLowerCase() ?? ''] ?? basicColor
}

function Locker({ x }: { x: number }) {
  return <g>
    <rect x={x} y={TOP} width={28} height={H} fill="#3d5d95" />
    <rect x={x} y={TOP} width={28} height={1} fill="#5a7cb4" />
    <rect x={x} y={TOP} width={1} height={H} fill="#5a7cb4" />
    <rect x={x + 27} y={TOP} width={1} height={H} fill="#2b4573" />
    {[7, 10, 13].map(d => <rect key={d} x={x + 7} y={TOP + d} width={14} height={1} fill="#2a3f69" />)}
    <rect x={x + 8} y={TOP + 20} width={12} height={3} fill="#f1ead6" />
    <rect x={x + 22} y={TOP + 40} width={2} height={8} fill="#dfe6f2" />
    {[66, 69, 72].map(d => <rect key={d} x={x + 7} y={TOP + d} width={14} height={1} fill="#2a3f69" />)}
  </g>
}

/** 열린 라커 — 선반의 모자(착용했을 때만)와 옷걸이의 유니폼(가슴 로고 자리까지). */
function OpenLocker({ x, hat, uniform }: { x: number; hat: string | null; uniform: string }) {
  const y = TOP
  return <g>
    <rect x={x} y={y} width={28} height={H} fill="#3d5d95" />
    <rect x={x + 2} y={y + 2} width={24} height={H - 4} fill="#1f3258" />
    <rect x={x + 2} y={y + 18} width={24} height={2} fill="#4a6aa3" />
    {hat && <g>
      <rect x={x + 9} y={y + 12} width={10} height={6} fill={hat} />
      <rect x={x + 8} y={y + 14} width={1} height={4} fill={hat} />
      <rect x={x + 7} y={y + 17} width={14} height={1} fill="#1d2d52" opacity={0.55} />
      <rect x={x + 12} y={y + 13} width={2} height={1} fill="#ffffff" opacity={0.5} />
    </g>}
    <rect x={x + 13} y={y + 23} width={2} height={2} fill="#c9d2e2" />
    <rect x={x + 9} y={y + 25} width={10} height={1} fill="#c9d2e2" />
    <rect x={x + 8} y={y + 26} width={12} height={22} fill="#f7f4ec" />
    <rect x={x + 5} y={y + 26} width={3} height={8} fill={uniform} />
    <rect x={x + 20} y={y + 26} width={3} height={8} fill={uniform} />
    <rect x={x + 13} y={y + 26} width={2} height={22} fill={uniform} opacity={0.85} />
    <rect x={x + 11} y={y + 26} width={6} height={2} fill={uniform} />
    <rect x={x + 10} y={y + 31} width={3} height={2} fill={uniform} />
    <rect x={x + 8} y={y + 47} width={12} height={1} fill="#d9d2c0" />
    <polygon points={`${x},${y} ${x - 10},${y + 5} ${x - 10},${y + H - 5} ${x},${y + H}`} fill="#4b6da3" />
    {[12, 15, 18].map(d => <rect key={d} x={x - 8} y={y + d} width={6} height={1} fill="#2a3f69" />)}
  </g>
}

type Phase = 'idle' | 'out' | 'in'

export default function LockerRoom({ outfit, label = '루키의 라커룸' }: { outfit?: Outfit; label?: string }) {
  const gender = useMascotGender()
  const { setMascot } = useProgress()
  const [phase, setPhase] = useState<Phase>('idle')
  const [hop, setHop] = useState(0)
  const [said, setSaid] = useState('')
  const next = gender === 'boy' ? 'girl' : 'boy'
  const hat = outfit?.HAT ? colorOf(outfit.HAT.team) : null
  const uniform = outfit?.UNIFORM ? colorOf(outfit.UNIFORM.team) : basicColor
  const layers = mascotLayers(gender, outfit)

  // 선수 교체 — 지금 루키가 오른쪽으로 걸어 나간 뒤 성별을 바꾸고(다른 화면도 같이 바뀜), 다른 루키가
  // 오른쪽에서 걸어 들어온다. 애니메이션 끝 이벤트 대신 시간으로 넘겨 움직임이 꺼져 있어도 멈추지 않는다
  useEffect(() => {
    if (phase === 'idle') return
    const timer = window.setTimeout(() => {
      if (phase === 'out') {
        setMascot(next)
        setPhase('in')
      } else {
        setPhase('idle')
        setSaid(`${gender === 'girl' ? '여자' : '남자'} 루키가 들어왔어요`)
      }
    }, WALK_MS)
    return () => window.clearTimeout(timer)
  }, [phase, next, gender, setMascot])

  const walking = phase !== 'idle'
  const jump = () => { if (!walking) setHop(n => n + 1) }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump() } }
  const walk = phase === 'out' ? ' walk-out' : phase === 'in' ? ' walk-in' : ''
  const bounce = walking ? '' : hop % 2 ? ' hop-a' : hop ? ' hop-b' : ''

  return <div className="lookie-locker-room">
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" role="img"
         aria-label={label}>
      <rect width={200} height={150} fill="#dfe6ef" />
      {[25, 50, 75, 100, 125, 150, 175].map(x => <rect key={x} x={x} y={8} width={1} height={14} fill="#d2dae6" />)}
      <rect width={200} height={8} fill="#c4cfdd" />
      <rect y={8} width={200} height={1} fill="#b3c0d1" />
      {[60, 140].map(x => <g key={x}>
        <rect x={x - 9} y={8} width={18} height={3} fill="#fffbe6" />
        <polygon points={`${x - 9},11 ${x + 9},11 ${x + 30},108 ${x - 30},108`} fill="#fff8dc" opacity={0.18} />
      </g>)}
      {[-6, 24, 84, 114, 144, 174].map(x => <Locker key={x} x={x} />)}
      <OpenLocker x={54} hat={hat} uniform={uniform} />
      <rect y={108} width={200} height={42} fill="#c99158" />
      <rect y={108} width={200} height={1} fill="#a8733f" />
      {[118, 130, 142].map(y => <rect key={y} y={y} width={200} height={1} fill="#b67e48" />)}
      {[[30, 108], [90, 108], [150, 108], [60, 118], [120, 118], [180, 118], [30, 130], [100, 130], [160, 130],
        [70, 142], [140, 142]].map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width={1} height={y === 142 ? 8 : 10}
                                                    fill="#b67e48" />)}
      <rect x={10} y={113} width={180} height={5} fill="#9c6332" />
      <rect x={10} y={113} width={180} height={1} fill="#b97b45" />
      <rect x={20} y={118} width={3} height={14} fill="#6f4421" />
      <rect x={177} y={118} width={3} height={14} fill="#6f4421" />
      <ellipse cx={120} cy={146} rx={20} ry={3} fill="#3b2a14" opacity={walking ? 0 : 0.22} />
      <g transform="translate(88 66)">
        <g className={'lookie-scene-walk' + walk} role="button" tabIndex={walking ? -1 : 0}
           aria-label="루키 — 누르면 뛰어요" onClick={jump} onKeyDown={onKey}>
          <g className={'lookie-scene-sprite' + bounce}>
            {layers.map(name => <image key={name} href={mascotArt(name)} width={64} height={80}
                                       preserveAspectRatio="xMidYMax meet" />)}
          </g>
        </g>
      </g>
    </svg>
    <button type="button" className="lookie-swap" aria-disabled={walking}
            onClick={() => { if (!walking) { setSaid(''); setPhase('out') } }}
            aria-label={`선수 교체 — ${next === 'girl' ? '여자' : '남자'} 루키로 바꾸기`}>
      <RookieMascot gender={next} className="lookie-swap-face" />
      <span>선수 교체</span>
    </button>
    <span className="sr-only" role="status">{said}</span>
  </div>
}
