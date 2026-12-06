import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ResourceState from '../components/ResourceState'
import TeamIdentity from '../components/TeamIdentity'
import { teams } from '../data/choices'
import { officialClubDirectory, officialStandings, officialTeamStats } from '../data/kbo'
import { useResource } from '../hooks/useResource'
import { gamesBehind, listCheerSongs, listStandings } from '../services/teamService'

/** 여러 곡을 한 영상에 이어 붙인 구단 공식 모음 영상(제목으로 가른다). */
const COLLECTION = /모음|정리|플레이리스트|전곡/

/** 구단 공식 채널 응원가 — 선수 응원가 · 팀 응원가 · 모음 영상으로 나눈다. 팀이 바뀔 때만 다시 부른다. */
function CheerSongs({ team }: { team: string }) {
  const cheer = useResource(useCallback((signal: AbortSignal) => listCheerSongs(team, signal), [team]))
  const songs = cheer.data ?? []
  const groups = [
    { title: '선수 응원가', items: songs.filter(song => song.player) },
    { title: '팀 응원가', items: songs.filter(song => !song.player && !COLLECTION.test(song.title)) },
    { title: '응원가 모음 영상', items: songs.filter(song => !song.player && COLLECTION.test(song.title)) },
  ].filter(group => group.items.length)
  return <>
    <ResourceState {...cheer} />
    {cheer.data && (songs.length ? groups.map(group => <section key={group.title} className="cheer-group">
      <h3>{group.title} <small>{group.items.length}</small></h3>
      <ul className="cheer-list">{group.items.map(song => <li key={`${song.player ?? ''}|${song.url}`}>
        <strong>{song.title}</strong>
        <a className="button secondary-button small-button" href={song.url} target="_blank" rel="noreferrer"
          aria-label={`${song.title} 구단 공식 영상 열기(새 창)`}>듣기</a>
      </li>)}</ul>
    </section>) : <p className="muted">아직 등록된 응원가가 없어요.</p>)}
  </>
}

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
  const standings = useResource(listStandings)
  const rows = standings.data ?? []
  const leader = rows[0]
  const record = rows.find(row => row.code === club)
  const basis = leader ? `${leader.season ?? ''} 정규시즌 · 출처 ${leader.source}` : ''
  const nameFor = (code: string) => clubs.find(team => team.code === code)?.displayName ?? code
  const clubSelect = <select aria-label="구단 선택" value={club ?? ''} onChange={event => {
    const next = new URLSearchParams(search)
    next.set('team', event.target.value)
    setSearch(next, { replace: true })
  }}>{clubs.map(team => <option key={team.code} value={team.code}>{team.displayName}</option>)}</select>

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
        <h2>{leader?.season ? `${leader.season} ` : ''}KBO 리그 순위</h2>
        <a href={officialStandings} target="_blank" rel="noreferrer">KBO 공식 순위 ↗</a>
      </div>
      <ResourceState {...standings} />
      {standings.error && <p className="muted">현재 순위는 KBO 공식 순위에서 확인할 수 있어요.</p>}
      {leader && <>
        <p className="muted small">{basis} · 게임차는 1위 기준</p>
        <div className="rookie-table-scroll" tabIndex={0} aria-label="KBO 리그 순위표">
          <table className="rookie-table">
            <caption className="sr-only">{basis} 10개 구단 순위</caption>
            <thead><tr>{['순위', '팀', '승', '패', '무', '승률', '게임차'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{rows.map(row =>
              <tr key={row.code} className={row.code === favorite ? 'favorite-club' : undefined}>
                <td>{row.rank}</td>
                <th scope="row"><div className="kbo-club-name"><TeamIdentity team={row.code} name={nameFor(row.code)} />
                  {row.code === favorite && <span className="rookie-favorite-star" role="img" aria-label="응원팀">★</span>}
                </div></th>
                <td>{row.wins}</td><td>{row.losses}</td><td>{row.draws}</td><td>{row.winPct.toFixed(3)}</td><td>{gamesBehind(leader, row)}</td>
              </tr>)}</tbody>
          </table>
        </div>
      </>}
    </section> : active === 'cheer' ? <section className="rookie-card rookie-kbo-panel">
      <div className="rookie-section-heading">
        <h2>우리 팀 응원가</h2>
        {clubSelect}
      </div>
      {selected && <CheerSongs team={selected.short} />}
      <p className="muted small">구단 공식 채널 영상으로 연결돼요. 가사·음원은 담지 않아요.</p>
      <a className="button" href={officialClubDirectory} target="_blank" rel="noreferrer">KBO 구단 소개</a>
    </section> : <section className="rookie-card rookie-kbo-panel">
      <div className="rookie-section-heading">
        <h2>우리 팀 기록</h2>
        {clubSelect}
      </div>
      {selected && <div className="kbo-club-name">
        <TeamIdentity team={selected.code} name={selected.displayName} />
        {club === favorite && <span className="rookie-favorite-star" role="img" aria-label="응원팀">★</span>}
      </div>}
      <ResourceState {...standings} />
      {record && <>
        <dl className="rookie-team-stats">
          <div><dt>순위</dt><dd>{record.rank}위</dd></div>
          <div><dt>시즌 성적</dt><dd>{record.wins}승 {record.draws}무 {record.losses}패</dd></div>
          <div><dt>승률</dt><dd>{record.winPct.toFixed(3)}</dd></div>
        </dl>
        <p className="muted small">{basis}</p>
      </>}
      {standings.data && !record && <p className="muted">이 구단의 시즌 기록이 아직 없어요.</p>}
      <p className="muted">현재 구단별 기록은 KBO 공식 기록실에서 확인할 수 있어요.</p>
      <a className="button" href={officialTeamStats} target="_blank" rel="noreferrer">KBO 팀 기록실</a>
    </section>}
  </main>
}
