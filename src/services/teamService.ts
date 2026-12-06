import { aiRequest } from '../api/aiClient'
import { teams } from '../data/choices'
import type { SupportedTeam } from '../types/backend'

/** AI `GET /api/teams/{team}/analysis` 중 순위표에 쓰는 필드(나머지 분석 필드는 쓰지 않는다). */
interface TeamRecordOut {
  team: string
  available: boolean
  unavailable_reason: string | null
  season: number | null
  rank: number | null
  wins: number | null
  losses: number | null
  draws: number | null
  win_pct: number | null
  source: string
}

export interface StandingRow {
  code: Exclude<SupportedTeam, 'NONE'>
  rank: number
  wins: number
  losses: number
  draws: number
  winPct: number
  season: number | null
  source: string
}

/** 10개 구단 정규시즌 순위. 기록이 없는 구단은 표에서 뺀다. */
export async function listStandings(signal: AbortSignal): Promise<StandingRow[]> {
  const clubs = teams.filter((team): team is typeof team & { code: StandingRow['code'] } => team.code !== 'NONE')
  const records = await Promise.all(clubs.map(club =>
    aiRequest<TeamRecordOut>(`/api/teams/${encodeURIComponent(club.short)}/analysis`, undefined, signal)))
  const rows: StandingRow[] = []
  records.forEach((record, i) => {
    const { rank, wins, losses, draws, win_pct: winPct } = record
    if (!record.available || rank === null || wins === null || losses === null || draws === null || winPct === null) return
    rows.push({ code: clubs[i].code, rank, wins, losses, draws, winPct, season: record.season, source: record.source })
  })
  return rows.sort((a, b) => a.rank - b.rank)
}

/** 1위와의 게임차 — ((1위 승 − 승) + (패 − 1위 패)) / 2. */
export function gamesBehind(leader: StandingRow, row: StandingRow): string {
  const gap = ((leader.wins - row.wins) + (row.losses - leader.losses)) / 2
  return gap <= 0 ? '-' : String(gap)
}
