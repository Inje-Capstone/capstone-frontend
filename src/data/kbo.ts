import { teams } from './choices'
import type { SupportedTeam } from '../types/backend'

export const officialStandings = 'https://www.koreabaseball.com/Record/TeamRank/TeamRank.aspx'
export const officialClubDirectory = 'https://www.koreabaseball.com/Kbo/League/TeamInfo.aspx'
export const officialTeamStats = 'https://www.koreabaseball.com/Record/Team/Hitter/Basic1.aspx'
type ClubCode = Exclude<SupportedTeam, 'NONE'>

const normalize = (name: string) => name.replace(/[\s._-]/g, '').toUpperCase()

export function teamForGameName(name: string) {
  const key = normalize(name)
  const aliases: Record<string, ClubCode> = { OB: 'DOOSAN', WO: 'KIWOOM', HT: 'KIA', LT: 'LOTTE', HH: 'HANWHA', SS: 'SAMSUNG', SK: 'SSG' }
  return teams.find(team => team.code !== 'NONE' &&
    (team.code === aliases[key] || [team.code, team.short, team.displayName].some(label => normalize(label) === key)))
}
