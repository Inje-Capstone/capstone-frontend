import HomeLearningLinks from '../components/HomeLearningLinks'
import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getLoadout } from '../api/shopApi'
import { useAuth } from '../auth/AuthContext'
import ResourceState from '../components/ResourceState'
import TicketSubmission from '../components/TicketSubmission'
import LockerRoom from '../components/LockerRoom'
import TeamIdentity from '../components/TeamIdentity'
import './HomePage.css'
import { teamForGameName } from '../data/kbo'
import { isFavoriteReplay, orderReplays, watchGamePath } from '../data/replayGames'
import { useResource } from '../hooks/useResource'
import { useWatchedScores, watchedScoreLabel } from '../hooks/useWatchedScores'
import { listGames } from '../services/gameService'
import { useProgress } from '../state/ProgressContext'

function replayScores(scoreText: string | null, awayTeam: string, homeTeam: string) {
  const match = scoreText?.match(/^\s*(.*?)\s*(\d+)\s*:\s*(\d+)\s*(.*?)\s*$/)
  if (!match) return null

  const [, leftTeam, leftScore, rightScore, rightTeam] = match
  if (!leftTeam && !rightTeam) return { away: leftScore, home: rightScore }

  const teamKey = (name: string) => teamForGameName(name)?.code ?? name.trim().toUpperCase()
  const left = teamKey(leftTeam)
  const right = teamKey(rightTeam)
  const away = teamKey(awayTeam)
  const home = teamKey(homeTeam)
  if (left === away && right === home) return { away: leftScore, home: rightScore }
  if (left === home && right === away) return { away: rightScore, home: leftScore }
  return null
}

export default function HomePage() {
  const { state } = useAuth()
  const { progress } = useProgress()
  const { hash } = useLocation()
  const games = useResource(useCallback((signal: AbortSignal) => listGames(signal), []))
  const outfit = useResource(getLoadout)
  const [expanded, setExpanded] = useState(false)
  const team = state.status === 'authenticated' ? state.onboarding.supportedTeam : null
  // 영상이 없는 경기는 볼 수 없어 홈 목록에 두지 않는다(점수만 있는 빈 카드가 됨).
  const ordered = orderReplays((games.data ?? []).filter(game => game.playback), team)
  const featured = ordered.find(game => game.playback)
  const visible = ordered.slice(0, expanded ? undefined : 6)
  const watched = useWatchedScores(featured && !visible.includes(featured) ? [featured, ...visible] : visible, progress.playback)
  const featuredWatched = featured ? watched[featured.id] : undefined

  useEffect(() => {
    if (hash === '#replays') document.getElementById('replays')?.scrollIntoView()
  }, [hash])

  return <main className="page rookie-home">
    <header className="rookie-intro">
      <h1>야구, 오늘 처음 봐도 괜찮아요.</h1>
      <p>좋아하는 팀의 경기부터 가볍게 시작해 볼까요?</p>
    </header>

    <div className="rookie-home-grid">
      <section className="rookie-feature">
        <p className="rookie-kicker">{featured && isFavoriteReplay(featured, team) ? '응원팀 추천 경기' : '경기 리플레이'}</p>
        <h2>좋아하는 팀과<br />첫 번째 플레이!</h2>
        {featured && <p>{featured.home_team} vs {featured.away_team} · {featured.date} · {featured.stadium}</p>}
        {featured ? <Link className="button" to={watchGamePath(featured)}>
          {progress.playback[featured.id] > 0 ? '이어보기' : '경기 보러 가기'}
        </Link> : <a className="button" href="#replays">경기 목록 보기</a>}
        {featured && featuredWatched
          ? <p className="rookie-feature-score">{featured.away_team} {featuredWatched.away} : {featuredWatched.home} {featured.home_team} <small>{watchedScoreLabel(featuredWatched)}</small></p>
          : featured?.score_text && <p className="rookie-feature-score">{featured.score_text}</p>}
      </section>

      <aside className="rookie-coach" aria-label="나의 루키 라커룸">
        <LockerRoom outfit={outfit.data?.equipped} label="나의 루키 라커룸" />
        <TicketSubmission />
      </aside>
    </div>

    <section id="replays" className="rookie-home-section" aria-labelledby="replays-title">
      <div className="rookie-section-heading">
        <h2 id="replays-title">지난 경기, 다시 보기</h2>

      </div>
      <ResourceState {...games} />
      {games.data && ordered.length === 0 && <p className="muted">아직 볼 수 있는 경기가 없어요.</p>}
      <ul className="rookie-replay-list">{visible.map(game => {
        const seen = watched[game.id]
        const scores = seen ? { away: String(seen.away), home: String(seen.home) }
          : replayScores(game.score_text, game.away_team, game.home_team)
        const sides = [
          { side: 'away', name: game.away_team, score: scores?.away },
          { side: 'home', name: game.home_team, score: scores?.home },
        ]
        return <li key={game.id} className="rookie-card rookie-replay">
          <div className="rookie-replay-teams">
            <div className="replay-center">
              <span className="replay-versus" aria-hidden="true">vs</span>
              {seen && <small className="replay-seen">{watchedScoreLabel(seen)}</small>}
              {game.playback && <Link to={watchGamePath(game)} className="button secondary-button small-button"
                aria-label={game.away_team + ' 대 ' + game.home_team + ' 경기 보기'}>경기 보기</Link>}
            </div>
            {sides.map(({ side, name, score }) => (
              <div className={`replay-team replay-team-${side}`} key={side}>
                <TeamIdentity team={teamForGameName(name)?.code ?? null} name={name} />
                {score !== undefined && <strong className="replay-score">{score}</strong>}
              </div>
            ))}
          </div>
        </li>
      })}</ul>
      {!expanded && ordered.length > visible.length &&
          <button className="secondary-button" onClick={() => setExpanded(true)}>더 보기</button>}
    </section>

    <section className="rookie-home-section" aria-labelledby="learning-title">
      <h2 id="learning-title">보는 재미에서, 아는 재미로.</h2>
      <HomeLearningLinks />
    </section>

  </main>
}
