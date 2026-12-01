import { useEffect, useRef, useState } from 'react'
import type { FocusEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { getLoadout } from '../api/shopApi'
import type { Outfit } from '../api/shopApi'
import { OUTFIT_CHANGED_EVENT } from '../state/mascot'
import { useProgress } from '../state/ProgressContext'
import RookieMascot from './RookieMascot'

// 이미 루키가 있거나(홈 라커룸·용어 사전 보상 띠) 영상에 집중하는 화면(경기 시청)에서는 걷지 않는다 —
// 아래 버튼·채팅 입력을 가리지 않게
function ownLookie(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/dictionary') || pathname.startsWith('/watch/')
}

const tips = [
  '궁금한 장면은 루키 채팅에 물어봐!',
  '오늘의 퀴즈 풀어 봤어?',
  '모르는 단어는 용어 사전에 있어!',
  '상점에서 우리 팀 유니폼 골라 볼래?',
]

type PatrolMode = 'walk' | 'rest'
type Facing = 'right' | 'left'
type BubbleAlign = 'center' | 'left' | 'right'

const EDGE_PAD = 18
const WALK_SPEED = 78 // px/sec — 도트 보폭과 1:1로 맞는 경쾌한 걷기 속도
const REST_MIN_MS = 1800
const REST_MAX_MS = 3200
const HOP_MS = 520

/** 화면 아래 바닥선만 걸어 다니는 작은 루키 — 걷기(4박자 프레임) → 휴식(숨쉬기+깜빡임) → 자연스러운 방향 전환.
 * 움직임 줄이기 설정이면 오른쪽 아래에 서 있고, 누르면 반갑게 뛰며 말풍선을 띄운다. */
export default function MiniLookie() {
  const { progress, setMiniLookieHidden } = useProgress()
  const { pathname } = useLocation()
  const [outfit, setOutfit] = useState<Outfit | undefined>()
  const [tip, setTip] = useState<{ id: number; text: string } | null>(null)
  const [bubbleAlign, setBubbleAlign] = useState<BubbleAlign>('center')
  const [mode, setMode] = useState<PatrolMode>('walk')
  const [facing, setFacing] = useState<Facing>('right')
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hopping, setHopping] = useState(false)
  const [hopSeq, setHopSeq] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const walkerRef = useRef<HTMLDivElement | null>(null)
  const xRef = useRef(EDGE_PAD)
  const facingRef = useRef<Facing>('right')
  const modeRef = useRef<PatrolMode>('walk')
  const restUntilRef = useRef(0)
  const hopTimerRef = useRef<number | null>(null)
  const tipIdRef = useRef(0)

  const hidden = progress.miniLookieHidden || ownLookie(pathname)
  const isPaused = hovered || focused || Boolean(tip) || hopping || reducedMotion

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // 숨김 전환 시 DOM이 제거되어 mouseLeave/blur가 못 날아오므로 일시정지·말풍선·점프 상태를 즉시 초기화한다.
  useEffect(() => {
    if (!hidden) return
    if (hopTimerRef.current !== null) {
      window.clearTimeout(hopTimerRef.current)
      hopTimerRef.current = null
    }
    queueMicrotask(() => {
      setHovered(false)
      setFocused(false)
      setTip(null)
      setHopping(false)
    })
  }, [hidden])

  useEffect(() => {
    if (hidden) return
    const controller = new AbortController()
    getLoadout(controller.signal).then(l => setOutfit(l.equipped)).catch(() => { /* 기본 옷차림으로 걷는다. */ })
    return () => controller.abort()
  }, [hidden, pathname])

  // 상점에서 옷을 착용·해제하면 같은 화면에서도 루치(MiniLookie)가 즉시 갈아입고 반갑게 점프한다.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onOutfitChanged = (e: Event) => {
      const nextOutfit = (e as CustomEvent<Outfit>).detail
      if (!nextOutfit) return
      setOutfit(nextOutfit)
      setHopping(true)
      setHopSeq(n => n + 1)
      if (hopTimerRef.current !== null) window.clearTimeout(hopTimerRef.current)
      hopTimerRef.current = window.setTimeout(() => {
        setHopping(false)
        hopTimerRef.current = null
      }, HOP_MS)
    }
    window.addEventListener(OUTFIT_CHANGED_EVENT, onOutfitChanged)
    return () => window.removeEventListener(OUTFIT_CHANGED_EVENT, onOutfitChanged)
  }, [])

  useEffect(() => {
    if (!tip) return
    const timer = window.setTimeout(() => setTip(null), 3200)
    return () => window.clearTimeout(timer)
  }, [tip])

  useEffect(() => () => {
    if (hopTimerRef.current !== null) window.clearTimeout(hopTimerRef.current)
  }, [])

  // 초기 마운트 및 리사이즈 시 현재 xRef 위치를 DOM에 유지
  useEffect(() => {
    if (hidden || reducedMotion || !walkerRef.current) return
    const sync = () => {
      if (!walkerRef.current) return
      const walkerW = walkerRef.current.offsetWidth || 56
      const maxX = Math.max(EDGE_PAD, window.innerWidth - walkerW - EDGE_PAD)
      xRef.current = Math.min(Math.max(EDGE_PAD, xRef.current), maxX)
      walkerRef.current.style.transform = `translate3d(${Math.round(xRef.current)}px, 0, 0)`
    }
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [hidden, reducedMotion])

  // 실제 프레임 동기 순찰 루프: 이동 중엔 walk 4박자, 끝점 휴식 중엔 idle(숨쉬기+깜빡임)로 전환
  useEffect(() => {
    if (hidden || isPaused) return
    let rafId = 0
    let lastTs = 0

    const step = (ts: number) => {
      if (lastTs === 0) {
        lastTs = ts
        rafId = window.requestAnimationFrame(step)
        return
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts

      const walkerW = walkerRef.current?.offsetWidth ?? 56
      const maxX = Math.max(EDGE_PAD, window.innerWidth - walkerW - EDGE_PAD)

      if (modeRef.current === 'rest') {
        if (ts >= restUntilRef.current) {
          modeRef.current = 'walk'
          setMode('walk')
        }
      } else {
        const dir = facingRef.current === 'right' ? 1 : -1
        let nextX = xRef.current + dir * WALK_SPEED * dt
        let hitEdge = false

        if (dir > 0 && nextX >= maxX) {
          nextX = maxX
          hitEdge = true
          facingRef.current = 'left'
          setFacing('left')
        } else if (dir < 0 && nextX <= EDGE_PAD) {
          nextX = EDGE_PAD
          hitEdge = true
          facingRef.current = 'right'
          setFacing('right')
        }

        xRef.current = nextX
        if (walkerRef.current) {
          walkerRef.current.style.transform = `translate3d(${Math.round(nextX)}px, 0, 0)`
        }

        if (hitEdge) {
          modeRef.current = 'rest'
          restUntilRef.current = ts + REST_MIN_MS + Math.random() * (REST_MAX_MS - REST_MIN_MS)
          setMode('rest')
        }
      }

      rafId = window.requestAnimationFrame(step)
    }

    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [hidden, isPaused])

  const handleTap = () => {
    const x = xRef.current
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024
    setBubbleAlign(reducedMotion || x > vw - 180 ? 'right' : x < 140 ? 'left' : 'center')

    const candidates = tips.filter(t => t !== tip?.text)
    const nextText = candidates[Math.floor(Math.random() * candidates.length)] ?? tips[0]
    tipIdRef.current += 1
    setTip({ id: tipIdRef.current, text: nextText })

    setHopping(true)
    setHopSeq(n => n + 1)
    if (hopTimerRef.current !== null) window.clearTimeout(hopTimerRef.current)
    hopTimerRef.current = window.setTimeout(() => {
      setHopping(false)
      hopTimerRef.current = null
    }, HOP_MS)
  }

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setFocused(false)
    }
  }

  if (hidden) return null

  const walkingNow = !isPaused && mode === 'walk'
  const activeMotion = hopping ? 'hop' : walkingNow ? 'walk' : 'idle'
  // 움직임 줄이기 모드에서는 오른쪽 끝에 고정되므로 화면 안쪽(왼쪽)을 바라본다.
  const shownFacing: Facing = reducedMotion ? 'left' : facing

  return (
    <div className="mini-lookie-track">
      <div
        ref={walkerRef}
        className={`mini-lookie-walker${walkingNow ? ' is-walking' : ''}${tip ? ' has-bubble' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
      >
        {tip && <p key={tip.id} className={`mini-lookie-bubble align-${bubbleAlign}`} role="status">{tip.text}</p>}
        <button
          type="button"
          className={`mini-lookie-body facing-${shownFacing}`}
          aria-label="작은 루키 — 누르면 한마디 해요"
          onClick={handleTap}
        >
          <RookieMascot outfit={outfit} motion={activeMotion} hopSeq={hopSeq} shadow />
          {walkingNow && (
            <span className="mini-lookie-dust" aria-hidden="true">
              <i />
              <i />
            </span>
          )}
        </button>
        <button
          type="button"
          className="mini-lookie-close"
          aria-label="작은 루키 숨기기"
          onClick={() => setMiniLookieHidden(true)}
        >
          ×
        </button>
      </div>
    </div>
  )
}
