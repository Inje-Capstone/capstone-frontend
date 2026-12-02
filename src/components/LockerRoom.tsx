import { useEffect, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { Outfit } from '../api/shopApi'
import { itemVisualOf, mascotArt, mascotBlinkArt, mascotLayers, useMascotGender, WALK_POSES } from '../state/mascot'
import type { TeamVisual } from '../state/mascot'
import { useProgress } from '../state/ProgressContext'
import RookieMascot from './RookieMascot'

// 루키의 라커룸 — 카드 전체를 채우는 도트풍 장면(가로 200 × 세로 150칸).
// 가운데 라커가 열려 지금 착용한 구단/스페셜 모자·유니폼이 걸리고, 선수 교체 시
// 방향 전환 → 8박자 부드러운 스윙 보행 퇴장 → 새 선수 스윙 보행 입장 → 자연 정지 순으로 교대한다.
const TOP = 22
const H = 86

const PHASE_MS = {
  prep: 100,
  out: 820,
  in: 780,
  land: 150,
} as const

type Phase = 'idle' | 'prep' | 'out' | 'in' | 'land'

function Locker({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y={TOP} width={28} height={H} fill="#3d5d95" />
      <rect x={x} y={TOP} width={28} height={1} fill="#5a7cb4" />
      <rect x={x} y={TOP} width={1} height={H} fill="#5a7cb4" />
      <rect x={x + 27} y={TOP} width={1} height={H} fill="#2b4573" />
      {[7, 10, 13].map(d => <rect key={d} x={x + 7} y={TOP + d} width={14} height={1} fill="#2a3f69" />)}
      <rect x={x + 8} y={TOP + 20} width={12} height={3} fill="#f1ead6" />
      <rect x={x + 22} y={TOP + 40} width={2} height={8} fill="#dfe6f2" />
      {[66, 69, 72].map(d => <rect key={d} x={x + 7} y={TOP + d} width={14} height={1} fill="#2a3f69" />)}
    </g>
  )
}

/** 열린 라커 — 구단 투톤 모자와 패턴 유니폼까지 반영해 착용 아이템과 시각적으로 이어진다. */
function OpenLocker({ x, hatVisual, uniVisual }: { x: number; hatVisual: TeamVisual | null; uniVisual: TeamVisual }) {
  const y = TOP
  return (
    <g>
      <rect x={x} y={y} width={28} height={H} fill="#3d5d95" />
      <rect x={x + 2} y={y + 2} width={24} height={H - 4} fill="#1f3258" />
      <rect x={x + 2} y={y + 18} width={24} height={2} fill="#4a6aa3" />
      {hatVisual && (
        <g>
          <rect x={x + 9} y={y + 12} width={10} height={5} fill={hatVisual.primary} />
          <rect x={x + 8} y={y + 14} width={1} height={3} fill={hatVisual.primary} />
          <rect x={x + 7} y={y + 16} width={14} height={2} fill={hatVisual.secondary} />
          <rect x={x + 12} y={y + 13} width={2} height={1} fill="#ffffff" opacity={0.8} />
        </g>
      )}
      <rect x={x + 13} y={y + 23} width={2} height={2} fill="#c9d2e2" />
      <rect x={x + 9} y={y + 25} width={10} height={1} fill="#c9d2e2" />
      <rect x={x + 8} y={y + 26} width={12} height={22} fill={uniVisual.jerseyBg} />
      {uniVisual.striped && [10, 14, 18].map(dx => (
        <rect key={dx} x={x + dx} y={y + 26} width={1} height={22} fill={uniVisual.secondary} opacity={0.55} />
      ))}
      <rect x={x + 5} y={y + 26} width={3} height={8} fill={uniVisual.primary} />
      <rect x={x + 20} y={y + 26} width={3} height={8} fill={uniVisual.primary} />
      <rect x={x + 11} y={y + 26} width={6} height={2} fill={uniVisual.secondary} />
      <rect x={x + 11} y={y + 32} width={6} height={2} fill={uniVisual.primary} />
      <rect x={x + 8} y={y + 47} width={12} height={1} fill="#d9d2c0" opacity={0.65} />
      <polygon points={`${x},${y} ${x - 10},${y + 5} ${x - 10},${y + H - 5} ${x},${y + H}`} fill="#4b6da3" />
      {[12, 15, 18].map(d => <rect key={d} x={x - 8} y={y + d} width={6} height={1} fill="#2a3f69" />)}
    </g>
  )
}

export default function LockerRoom({ outfit, label = '루키의 라커룸' }: { outfit?: Outfit; label?: string }) {
  const gender = useMascotGender()
  const { setMascot } = useProgress()
  const [phase, setPhase] = useState<Phase>('idle')
  const [hop, setHop] = useState(0)
  const [said, setSaid] = useState('')
  const next = gender === 'boy' ? 'girl' : 'boy'
  const hatVisual = outfit?.HAT ? itemVisualOf(outfit.HAT) : null
  const uniVisual = itemVisualOf(outfit?.UNIFORM)
  const blinkSrc = mascotBlinkArt(gender)

  // 선수 교체 4단계 시퀀스: prep(예비 웅크림+턴) → out(4박자 뛰어 퇴장) → in(새 선수 뛰어 입장) → land(브레이크 안착)
  // 움직임 줄이기 설정이면 즉시 교체하고 짧은 안내만 남긴다.
  useEffect(() => {
    if (phase === 'idle') return
    const ms = PHASE_MS[phase]
    const timer = window.setTimeout(() => {
      if (phase === 'prep') {
        setPhase('out')
      } else if (phase === 'out') {
        setMascot(next)
        setPhase('in')
      } else if (phase === 'in') {
        setPhase('land')
      } else {
        setPhase('idle')
        setSaid(`${gender === 'girl' ? '여자' : '남자'} 루키가 들어왔어요`)
      }
    }, ms)
    return () => window.clearTimeout(timer)
  }, [phase, next, gender, setMascot])

  const busy = phase !== 'idle'
  const running = phase === 'out' || phase === 'in'
  const facingRight = phase === 'prep' || phase === 'out'
  const showDust = phase === 'prep' || phase === 'land'
  const jump = () => { if (!busy) setHop(n => n + 1) }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump() } }

  const startSwap = () => {
    if (busy) return
    setSaid('')
    // 사용자가 직접 버튼을 눌러 요청한 선수 교체는 OS 모션 줄이기 설정과 무관하게 나갔다가 들어오는 동작을 보여준다.
    setPhase('prep')
  }

  const phaseClass = phase === 'idle' ? '' : ` phase-${phase}`
  const bounceClass = busy ? '' : hop % 2 ? ' hop-a' : hop ? ' hop-b' : ''

  return (
    <div className="lookie-locker-room">
      <svg
        viewBox="0 0 200 150"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        role="group"
        aria-label={label}
      >
        <rect width={200} height={150} fill="#dfe6ef" />
        {[25, 50, 75, 100, 125, 150, 175].map(x => <rect key={x} x={x} y={8} width={1} height={14} fill="#d2dae6" />)}
        <rect width={200} height={8} fill="#c4cfdd" />
        <rect y={8} width={200} height={1} fill="#b3c0d1" />
        {[60, 140].map(x => (
          <g key={x}>
            <rect x={x - 9} y={8} width={18} height={3} fill="#fffbe6" />
            <polygon points={`${x - 9},11 ${x + 9},11 ${x + 30},108 ${x - 30},108`} fill="#fff8dc" opacity={0.18} />
          </g>
        ))}
        {[-6, 24, 84, 114, 144, 174].map(x => <Locker key={x} x={x} />)}
        <OpenLocker x={54} hatVisual={hatVisual} uniVisual={uniVisual} />
        <rect y={108} width={200} height={42} fill="#c99158" />
        <rect y={108} width={200} height={1} fill="#a8733f" />
        {[118, 130, 142].map(y => <rect key={y} y={y} width={200} height={1} fill="#b67e48" />)}
        {[[30, 108], [90, 108], [150, 108], [60, 118], [120, 118], [180, 118], [30, 130], [100, 130], [160, 130],
          [70, 142], [140, 142]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={y === 142 ? 8 : 10} fill="#b67e48" />
        ))}
        <rect x={10} y={113} width={180} height={5} fill="#9c6332" />
        <rect x={10} y={113} width={180} height={1} fill="#b97b45" />
        <rect x={20} y={118} width={3} height={14} fill="#6f4421" />
        <rect x={177} y={118} width={3} height={14} fill="#6f4421" />

        {/* 캐릭터 + 따라다니는 바닥 그림자 + 출발/착지 먼지 */}
        <g transform="translate(88 66)">
          <g
            className={`lookie-scene-walk${phaseClass}`}
            role="button"
            tabIndex={busy ? -1 : 0}
            aria-label="루키 — 누르면 뛰어요"
            onClick={jump}
            onKeyDown={onKey}
          >
            <ellipse
              cx={32}
              cy={79}
              rx={19}
              ry={3}
              fill="#3b2a14"
              className={`lookie-scene-shadow${bounceClass}`}
            />
            {showDust && (
              <g className={`lookie-scene-dust dust-${phase}`} aria-hidden="true">
                <rect x={phase === 'prep' ? 12 : 44} y={74} width={4} height={4} fill="#f7eed9" />
                <rect x={phase === 'prep' ? 7 : 50} y={71} width={3} height={3} fill="#fff9ea" />
                <rect x={phase === 'prep' ? 16 : 41} y={70} width={2} height={2} fill="#f0dfc0" />
              </g>
            )}
            <g transform={facingRight ? 'translate(64 0) scale(-1 1)' : undefined}>
              <g className={`lookie-scene-sprite${bounceClass}`}>
                {running ? (
                  WALK_POSES.map(frame => (
                    <g key={frame} className={`lookie-svg-frame lookie-svg-frame-${frame}`}>
                      {mascotLayers(gender, outfit, frame).map(name => (
                        <image
                          key={name}
                          href={mascotArt(name)}
                          width={64}
                          height={80}
                          preserveAspectRatio="xMidYMax meet"
                        />
                      ))}
                    </g>
                  ))
                ) : (
                  <>
                    {mascotLayers(gender, outfit, 'idle').map(name => (
                      <image
                        key={name}
                        href={mascotArt(name)}
                        width={64}
                        height={80}
                        preserveAspectRatio="xMidYMax meet"
                      />
                    ))}
                    {phase === 'idle' && blinkSrc && (
                      <image
                        href={blinkSrc}
                        width={64}
                        height={80}
                        preserveAspectRatio="xMidYMax meet"
                        className="lookie-svg-blink"
                      />
                    )}
                  </>
                )}
              </g>
            </g>
          </g>
        </g>
      </svg>

      <button
        type="button"
        className="lookie-swap"
        aria-disabled={busy}
        onClick={startSwap}
        aria-label={busy ? '선수 교체 중' : `선수 교체 — ${next === 'girl' ? '여자' : '남자'} 루키로 바꾸기`}
      >
        <RookieMascot gender={next} className="lookie-swap-face" />
        <span>{busy ? '교체 중…' : '선수 교체'}</span>
      </button>
      <span className="sr-only" role="status">{said}</span>
    </div>
  )
}
