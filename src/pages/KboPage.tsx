import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import TeamIdentity from '../components/TeamIdentity'
import { teams } from '../data/choices'
import { officialClubDirectory, officialStandings, officialTeamStats } from '../data/kbo'

const views = [
  { id: 'rank', label: 'KBO 순위' },
  { id: 'cheer', label: '응원가' },
  { id: 'analysis', label: '팀 분석' },
] as const

export default function KboPage() {
  const { state } = useAuth()
  const [search, setSearch] = useSearchParams()
  const favorite = state.status === 'authenticated' ? state.onboarding.supportedTeam : null
  const active = views.find(view => view.id === search.get('view'))?.id ?? 'rank'
  const clubs = teams.filter(team => team.code !== 'NONE')
  const selected = clubs.find(team => team.code === search.get('team')) ??
    clubs.find(team => team.code === favorite) ?? clubs[0]
  const club = selected?.code

  function setView(view: typeof active) {
    const next = new URLSearchParams(search)
    if (view === 'rank') next.delete('view')
    else next.set('view', view)
    setSearch(next)
  }

  return <main className="page rookie-kbo">
    <header className="rookie-intro">
      <h1>KBO 순위와 구단별 기록을 살펴보세요.</h1>
    </header>
    <div className="rookie-kbo-nav" role="group" aria-label="KBO 정보 보기">
      {views.map(view => <button key={view.id} type="button" aria-pressed={active === view.id}
        className={active === view.id ? 'button' : 'button secondary-button'}
        onClick={() => setView(view.id)}>{view.label}</button>)}
    </div>
    {active === 'rank' ? <section className="rookie-card rookie-kbo-panel">
      <div className="rookie-section-heading">
        <h2>KBO 리그 순위</h2>
        <a href={officialStandings} target="_blank" rel="noreferrer">KBO 공식 순위 ↗</a>
      </div>
      <p className="muted">현재 순위는 KBO 공식 순위에서 확인할 수 있어요.</p>
    </section> : active === 'cheer' ? <section className="rookie-card rookie-kbo-panel">
      <h2>우리 팀 응원가</h2>
      <p>KBO 구단 소개에서 우리 팀 공식 사이트로 이동해 응원 콘텐츠를 찾아보세요.</p>
      <a className="button" href={officialClubDirectory} target="_blank" rel="noreferrer">KBO 구단 소개 ↗</a>
    </section> : <section className="rookie-card rookie-kbo-panel">
      <div className="rookie-section-heading">
        <h2>우리 팀 기록</h2>
        <select aria-label="구단 선택" value={club ?? ''} onChange={event => {
          const next = new URLSearchParams(search)
          next.set('team', event.target.value)
          setSearch(next, { replace: true })
        }}>{clubs.map(team => <option key={team.code} value={team.code}>{team.displayName}</option>)}</select>
      </div>
      {selected && <div className="kbo-club-name">
        <TeamIdentity team={selected.code} name={selected.displayName} />
        {club === favorite && <span className="rookie-favorite-star" role="img" aria-label="응원팀">★</span>}
      </div>}
      <p className="muted">현재 구단별 기록은 KBO 공식 기록실에서 확인할 수 있어요.</p>
      <a className="button" href={officialTeamStats} target="_blank" rel="noreferrer">KBO 팀 기록실 ↗</a>
    </section>}
  </main>
}
