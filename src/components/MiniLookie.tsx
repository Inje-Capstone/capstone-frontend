import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getLoadout } from '../api/shopApi'
import type { Outfit } from '../api/shopApi'
import { useProgress } from '../state/ProgressContext'
import RookieMascot from './RookieMascot'

// 이미 루키가 있거나(홈 라커룸·용어 사전 보상 띠) 영상에 집중하는 화면(경기 시청)에서는 걷지 않는다 —
// 아래 버튼·채팅 입력을 가리지 않게
function ownLookie(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/dictionary') || pathname.startsWith('/watch/')
}

const tips = ['궁금한 장면은 루키 채팅에 물어봐!', '오늘의 퀴즈 풀어 봤어?', '모르는 단어는 용어 사전에 있어!']

/** 화면 아래 바닥선만 걸어 다니는 작은 루키 — 바탕화면이 아니라 이 사이트 안에서만(ownLookie 화면 제외).
 * 움직임 줄이기 설정이면 오른쪽 아래에 서 있고, 누르면 멈춰 말풍선, 닫으면 마이페이지 설정에서 다시 켠다. */
export default function MiniLookie() {
  const { progress, setMiniLookieHidden } = useProgress()
  const { pathname } = useLocation()
  const [outfit, setOutfit] = useState<Outfit | undefined>()
  const [tip, setTip] = useState<string | null>(null)
  const hidden = progress.miniLookieHidden || ownLookie(pathname)

  useEffect(() => {
    if (hidden) return
    const controller = new AbortController()
    getLoadout(controller.signal).then(l => setOutfit(l.equipped)).catch(() => { /* 기본 옷차림으로 걷는다. */ })
    return () => controller.abort()
  }, [hidden, pathname])  // 상점에서 갈아입고 나오면 바뀐 옷으로

  useEffect(() => {
    if (!tip) return
    const timer = window.setTimeout(() => setTip(null), 3200)
    return () => window.clearTimeout(timer)
  }, [tip])

  if (hidden) return null
  return <div className={'mini-lookie-track' + (tip ? ' paused' : '')}>
    <div className="mini-lookie-walker">
      {tip && <p className="mini-lookie-bubble" role="status">{tip}</p>}
      <button type="button" className="mini-lookie-body" aria-label="작은 루키 — 누르면 한마디 해요"
              onClick={() => setTip(tips[Math.floor(Math.random() * tips.length)])}>
        <RookieMascot outfit={outfit} />
      </button>
      <button type="button" className="mini-lookie-close" aria-label="작은 루키 숨기기"
              onClick={() => setMiniLookieHidden(true)}>×</button>
    </div>
  </div>
}
