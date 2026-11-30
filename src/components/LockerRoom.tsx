import { useState } from 'react'
import type { Outfit } from '../api/shopApi'
import { useProgress } from '../state/ProgressContext'
import { useMascotGender } from '../state/mascot'
import RookieMascot from './RookieMascot'

// 루키의 라커룸 — 도트풍(가로 160칸 격자). 가운데 라커가 열려 있고, 그 안에 지금 착용한 모자·유니폼이 걸린다.
const teamColor: Record<string, string> = {
  lg: '#a50034', hanwha: '#ed5f13', ssg: '#c3223b', samsung: '#1752a0', nc: '#264264',
  kt: '#272629', lotte: '#20314c', kia: '#b72032', doosan: '#21365c', kiwoom: '#65182b',
}
const basicColor = '#2f5fd0'

function colorOf(team: string | null | undefined): string {
  return teamColor[team?.toLowerCase() ?? ''] ?? basicColor
}

function Locker({ x }: { x: number }) {
  return <g>
    <rect x={x} y={14} width={28} height={70} fill="#3d5d95" />
    <rect x={x} y={14} width={28} height={1} fill="#5a7cb4" />
    <rect x={x} y={14} width={1} height={70} fill="#5a7cb4" />
    <rect x={x + 27} y={14} width={1} height={70} fill="#2b4573" />
    {[20, 23, 26].map(y => <rect key={y} x={x + 7} y={y} width={14} height={1} fill="#2a3f69" />)}
    <rect x={x + 8} y={32} width={12} height={3} fill="#f1ead6" />
    <rect x={x + 22} y={46} width={2} height={7} fill="#dfe6f2" />
  </g>
}

/** 열린 라커 — 선반의 모자(착용했을 때만)와 옷걸이의 유니폼. */
function OpenLocker({ x, hat, uniform }: { x: number; hat: string | null; uniform: string }) {
  return <g>
    <rect x={x} y={14} width={28} height={70} fill="#3d5d95" />
    <rect x={x + 2} y={16} width={24} height={66} fill="#1f3258" />
    <rect x={x + 2} y={31} width={24} height={2} fill="#4a6aa3" />
    {hat && <g>
      <rect x={x + 9} y={25} width={10} height={6} fill={hat} />
      <rect x={x + 8} y={27} width={1} height={4} fill={hat} />
      <rect x={x + 7} y={30} width={14} height={1} fill="#1d2d52" opacity={0.55} />
      <rect x={x + 12} y={26} width={2} height={1} fill="#ffffff" opacity={0.5} />
    </g>}
    <rect x={x + 13} y={35} width={2} height={2} fill="#c9d2e2" />
    <rect x={x + 9} y={37} width={10} height={1} fill="#c9d2e2" />
    <rect x={x + 8} y={38} width={12} height={19} fill="#f7f4ec" />
    <rect x={x + 5} y={38} width={3} height={7} fill={uniform} />
    <rect x={x + 20} y={38} width={3} height={7} fill={uniform} />
    <rect x={x + 13} y={38} width={2} height={19} fill={uniform} opacity={0.85} />
    <rect x={x + 11} y={38} width={6} height={2} fill={uniform} />
    <rect x={x + 8} y={56} width={12} height={1} fill="#d9d2c0" />
    <polygon points={`${x},14 ${x - 9},19 ${x - 9},79 ${x},84`} fill="#4b6da3" />
    {[26, 29, 32].map(y => <rect key={y} x={x - 7} y={y} width={5} height={1} fill="#2a3f69" />)}
  </g>
}

export default function LockerRoom({ outfit, label = '루키의 라커룸' }: { outfit?: Outfit; label?: string }) {
  const [hop, setHop] = useState(0)
  const hat = outfit?.HAT ? colorOf(outfit.HAT.team) : null
  const uniform = outfit?.UNIFORM ? colorOf(outfit.UNIFORM.team) : basicColor
  return <div className="lookie-locker-room">
    <svg viewBox="0 0 160 120" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <rect width={160} height={120} fill="#f3cd6e" />
      <rect width={160} height={10} fill="#e6b856" />
      <rect x={70} y={0} width={20} height={3} fill="#fff4cf" />
      <polygon points="70,3 90,3 124,84 36,84" fill="#fff6d6" opacity={0.22} />
      {[4, 34, 94, 124].map(x => <Locker key={x} x={x} />)}
      <OpenLocker x={64} hat={hat} uniform={uniform} />
      <rect y={84} width={160} height={36} fill="#e3b057" />
      <rect y={84} width={160} height={1} fill="#c9963f" />
      <rect y={100} width={160} height={1} fill="#d6a44b" />
      {[20, 60, 100, 140].map(x => <rect key={x} x={x} y={84} width={1} height={36} fill="#d6a44b" />)}
      <rect x={8} y={90} width={144} height={5} fill="#c07d3d" />
      <rect x={8} y={90} width={144} height={1} fill="#d99a55" />
      <rect x={16} y={95} width={3} height={13} fill="#8a5a2b" />
      <rect x={141} y={95} width={3} height={13} fill="#8a5a2b" />
      <ellipse cx={122} cy={114} rx={17} ry={3} fill="#7a5a12" opacity={0.2} />
    </svg>
    <button type="button" className={'lookie-locker-character' + (hop % 2 ? ' hop-a' : hop ? ' hop-b' : '')}
            aria-label={label + ' — 누르면 루키가 뛰어요'} onClick={() => setHop(n => n + 1)}>
      <RookieMascot outfit={outfit} />
    </button>
  </div>
}

/** 라커룸 아래 성별 변환 버튼 — 바꾸면 캐릭터가 나오는 모든 화면(홈·상점·채팅·작은 루키)이 같이 바뀐다. */
export function MascotGenderButton() {
  const gender = useMascotGender()
  const { setMascot } = useProgress()
  const next = gender === 'boy' ? 'girl' : 'boy'
  return <button type="button" className="secondary-button small-button lookie-gender-button"
                 onClick={() => setMascot(next)} aria-label={`루키를 ${next === 'girl' ? '여자' : '남자'} 캐릭터로 바꾸기`}>
    {next === 'girl' ? '여자 루키로 바꾸기' : '남자 루키로 바꾸기'}
  </button>
}
