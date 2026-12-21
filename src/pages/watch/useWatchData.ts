import { useCallback, useState } from 'react'
import { useResource } from '../../hooks/useResource'
import * as gameService from '../../services/gameService'
import type { Card } from '../../types/mvp'
import type { LearningLevel } from '../../types/backend'
import type { PlayableGame } from '../../services/gameServiceContract'
import type { CardsOut, GameState, Matchup, Moment, TermSummary } from '../../types/mvp'

export function useWatchData(gameId: string, time: number, level: LearningLevel | null, categories: string[]) {
  const categoryKey = categories.join('|')
  const games = useResource<PlayableGame[]>(useCallback(signal => gameService.listGames(signal), []))
  const glossary = useResource<TermSummary[]>(useCallback(signal => gameService.listTerms(signal), []))
  const bucket = Math.floor(time / 5) * 5
  const cards = useResource<CardsOut>(useCallback(signal => gameService.cards(gameId, bucket, level, signal, categoryKey.split('|').filter(Boolean)), [gameId, bucket, level, categoryKey]))
  const moment = useResource<Moment>(useCallback(signal => gameService.moment(gameId, bucket, level, signal), [gameId, bucket, level]))
  const board = useResource<GameState>(useCallback(signal => gameService.state(gameId, bucket, signal), [gameId, bucket]))
  // 하이라이트는 타자가 10~20초마다 바뀐다 — 60초 단위면 패널이 앞 타자를 1분까지 보여 준다
  const matchupBucket = Math.floor(time / 10) * 10
  const matchupLive = useResource<Matchup>(useCallback(signal => gameService.matchup(gameId, matchupBucket, signal), [gameId, matchupBucket]))
  // 10초마다 새로 묻는 동안 '불러오고 있어요'로 비우지 않고 직전 매치업을 그대로 둔다(같은 경기일 때만)
  const [lastMatchup, setLastMatchup] = useState<{ gameId: string; data: Matchup } | null>(null)
  if (matchupLive.data && (lastMatchup?.data !== matchupLive.data || lastMatchup.gameId !== gameId)) {
    setLastMatchup({ gameId, data: matchupLive.data })
  }
  const matchup = matchupLive.loading && lastMatchup?.gameId === gameId
    ? { ...matchupLive, data: lastMatchup.data, loading: false }
    : matchupLive
  const keyword = useCallback((card: Card) => glossary.data?.find(term => term.id === card.term_id)?.name || card.term_id, [glossary.data])

  return { games, glossary, cards, moment, board, matchup, keyword }
}
