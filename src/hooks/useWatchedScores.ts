import { useEffect, useState } from 'react'
import type { PlayableGame } from '../services/gameServiceContract'
import { state as gameState } from '../services/gameService'

export interface WatchedScore {
  away: number
  home: number
  /** 이 점수를 계산한 재생 위치(초). */
  t: number
  gameOver: boolean
}

/** 사용자가 마지막으로 본 위치까지의 점수. 안 본 경기는 결과를 미리 보여 주지 않도록 비워 둔다. */
export function useWatchedScores(games: readonly PlayableGame[], playback: Record<string, number>) {
  const [scores, setScores] = useState<Record<string, WatchedScore>>({})
  const key = games
    .filter(game => game.playback && playback[game.id] > 0)
    .map(game => `${game.id}@${Math.floor(playback[game.id])}`)
    .join('|')

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    for (const item of key.split('|')) {
      const at = item.lastIndexOf('@')
      const id = item.slice(0, at)
      const t = Number(item.slice(at + 1))
      gameState(id, t, controller.signal)
        .then(s => setScores(prev => ({
          ...prev,
          [id]: { away: s.away_score, home: s.home_score, t, gameOver: s.game_over },
        })))
        .catch(() => { /* 점수는 보조 정보다. 실패하면 기존 표시(최종 점수 또는 없음)를 쓴다. */ })
    }
    return () => controller.abort()
  }, [key])

  return scores
}

export function watchedScoreLabel(score: WatchedScore): string {
  if (score.gameOver) return '경기 종료'
  const s = Math.floor(score.t)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}까지 본 점수`
}
