import { useContext } from 'react'
import type { Outfit } from '../api/shopApi'
import type { MascotGender } from '../types/mvp'
import { ProgressContext } from './ProgressContext'

// 도트 루키 층 그림(같은 288×360 캔버스) — 몸 위에 유니폼·모자·소품 층을 겹친다.
// 원본 4장(소년·소녀 × 모자 씀·벗음)에서 만든다: lookie_mascot_concepts/tools/build_lookie_assets.py
const art = import.meta.glob('../assets/lookie/*.png', { eager: true, import: 'default' }) as Record<string, string>

const teams = new Set(['lg', 'hanwha', 'ssg', 'samsung', 'nc', 'kt', 'lotte', 'kia', 'doosan', 'kiwoom'])
const accessories: Record<string, string> = { 'cheer-towel': 'towel', 'baseball-glove': 'glove' }

export function mascotArt(name: string): string {
  return art[`../assets/lookie/${name}.png`]
}

function teamKey(team: string | null | undefined): string | null {
  const key = team?.toLowerCase() ?? null
  return key && teams.has(key) ? key : null
}

/** 선택한 루키 성별 — 홈 라커룸에서 바꾸면 캐릭터가 나오는 모든 화면이 같이 바뀐다. */
export function useMascotGender(): MascotGender {
  return useContext(ProgressContext)?.progress.mascot === 'girl' ? 'girl' : 'boy'
}

/** 착용 상태 → 겹칠 층 이름(아래부터). 모자를 쓰면 모자 쓴 몸을 밑판으로 쓴다. */
export function mascotLayers(gender: MascotGender, outfit?: Outfit): string[] {
  const hat = outfit?.HAT ? (teamKey(outfit.HAT.team) ?? 'basic') : null
  const uniform = teamKey(outfit?.UNIFORM?.team)
  const accessory = outfit?.ACCESSORY ? accessories[outfit.ACCESSORY.code] : undefined
  return [
    hat ? `${gender}-cap` : gender,
    `${gender}-uniform-${uniform ?? 'basic'}`,  // 기본 유니폼도 가슴 로고('L') 층이 있다
    ...(hat ? [`${gender}-hat-${hat}`] : []),
    ...(accessory ? [accessory] : []),
  ]
}
