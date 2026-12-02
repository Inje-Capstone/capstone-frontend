import { useContext } from 'react'
import type { Outfit, ShopItem } from '../api/shopApi'
import type { SupportedTeam } from '../types/backend'
import type { MascotGender } from '../types/mvp'
import { ProgressContext } from './ProgressContext'

// 도트 루키 층 그림(같은 288×360 캔버스) — 몸 위에 유니폼·모자·소품 층을 겹친다.
// 원본 4장(소년·소녀 × 모자 씀·벗음)에서 만든다: lookie_mascot_concepts/tools/build_lookie_assets.py
const art = import.meta.glob('../assets/lookie/*.png', { eager: true, import: 'default' }) as Record<string, string>

export type MascotPose = 'idle' | 'walk-a1' | 'walk-a' | 'walk-b1' | 'walk-b'
export type MascotMotion = 'none' | 'idle' | 'walk' | 'run' | 'hop'

/** 8박자 부드러운 보행 사이클에 쓰이는 5포즈(CSS steps(1)로 0°→11°→22°→11°→0°→-11°→-22°→-11° 순환). */
export const WALK_POSES: readonly MascotPose[] = ['idle', 'walk-a1', 'walk-a', 'walk-b1', 'walk-b']

const teams = new Set(['lg', 'hanwha', 'ssg', 'samsung', 'nc', 'kt', 'lotte', 'kia', 'doosan', 'kiwoom'])

const specialHats: Record<string, { asset: string; useCapBase: boolean }> = {
  'hat-helmet': { asset: 'helmet', useCapBase: true },
  'hat-beanie': { asset: 'beanie', useCapBase: false },
  'hat-visor': { asset: 'visor', useCapBase: false },
  'hat-gold-crown': { asset: 'gold-crown', useCapBase: true },
}

const specialUniforms: Record<string, string> = {
  'uniform-korea': 'korea',
  'uniform-retro': 'retro',
  'uniform-allstar': 'allstar',
  'uniform-city': 'city',
}

const accessories: Record<string, string> = {
  'cheer-towel': 'towel',
  'baseball-glove': 'glove',
  'baseball-bat': 'bat',
  'cheer-stick': 'cheer-stick',
  'baseball-ball': 'ball',
  'thunder-sticks': 'thunder-sticks',
  'stadium-chicken': 'chicken',
  'foam-finger': 'foam-finger',
}

export interface TeamVisual {
  code: SupportedTeam | null
  shortName: string
  /** 주 컬러 (카드 포인트·라커 모자 크라운·유니폼 핵심색) */
  primary: string
  /** 흰 텍스트 위 WCAG AA(4.5:1+) 대비를 보장하는 배지 배경색 (생략 시 primary 사용) */
  badgeBg?: string
  /** 보조 컬러 (챙 투톤·어깨/칼라 포인트) */
  secondary: string
  /** 라커 유니폼 바탕색 */
  jerseyBg: string
  /** 라커 유니폼 줄무늬 유무 */
  striped?: boolean
  /** 상점 카드 스테이지 배경(아주 은은한 틴트) */
  surface: string
  /** 상점 카드 짧은 디자인 특징 힌트 */
  motif: string
}

export const BASIC_VISUAL: TeamVisual = {
  code: null,
  shortName: '루키 기본',
  primary: '#315bdc',
  secondary: '#1e3a8a',
  jerseyBg: '#f7f4ec',
  surface: '#eef3ff',
  motif: '루키 블루',
}

/** KBO 10개 구단 시각 토큰 (build_lookie_assets.py TEAM_SPECS와 1:1 동기화). */
export const TEAM_VISUALS: Record<string, TeamVisual> = {
  lg: {
    code: 'LG', shortName: 'LG 트윈스',
    primary: '#c60c30', secondary: '#1c1d22', jerseyBg: '#f9f9fb', striped: true,
    surface: '#fdf1f3', motif: '핀스트라이프 · 흑/적',
  },
  doosan: {
    code: 'DOOSAN', shortName: '두산 베어스',
    primary: '#151a3a', secondary: '#ed1c24', jerseyBg: '#fafbff',
    surface: '#eef0f8', motif: '네이비 래글런 · 레드',
  },
  lotte: {
    code: 'LOTTE', shortName: '롯데 자이언츠',
    primary: '#0d254c', secondary: '#d61c38', jerseyBg: '#fbfcfe', striped: true,
    surface: '#eef4fb', motif: '스트라이프 · 동백 레드',
  },
  nc: {
    code: 'NC', shortName: 'NC 다이노스',
    primary: '#1c437e', secondary: '#20a49b', jerseyBg: '#1c437e',
    surface: '#edf8f7', motif: '마린 블루 · 민트/골드',
  },
  kia: {
    code: 'KIA', shortName: 'KIA 타이거즈',
    primary: '#e60026', secondary: '#14161a', jerseyBg: '#ffffff',
    surface: '#fff0f2', motif: '타이거 레드 · 블랙',
  },
  ssg: {
    code: 'SSG', shortName: 'SSG 랜더스',
    primary: '#ce0e2d', secondary: '#ffc425', jerseyBg: '#ce0e2d',
    surface: '#fff6ec', motif: '카민 레드 · 골드',
  },
  samsung: {
    code: 'SAMSUNG', shortName: '삼성 라이온즈',
    primary: '#0752b5', secondary: '#dce8f8', jerseyBg: '#0c5cc4',
    surface: '#edf4ff', motif: '로열 블루 · 화이트',
  },
  hanwha: {
    code: 'HANWHA', shortName: '한화 이글스',
    primary: '#fc5200', badgeBg: '#c93f00', secondary: '#222428', jerseyBg: '#fcfbf9',
    surface: '#fff3ec', motif: '오렌지 · 차콜',
  },
  kt: {
    code: 'KT', shortName: 'KT 위즈',
    primary: '#18181b', secondary: '#ef192c', jerseyBg: '#1b1c20',
    surface: '#f2f2f5', motif: '올블랙 · 네온 레드',
  },
  kiwoom: {
    code: 'KIWOOM', shortName: '키움 히어로즈',
    primary: '#6c102d', secondary: '#e6c365', jerseyBg: '#6c102d',
    surface: '#f8eef1', motif: '버건디 · 골드',
  },
}

/** 구단 외 스페셜 에디션·소품 시각 토큰 */
export const SPECIAL_VISUALS: Record<string, TeamVisual> = {
  'hat-helmet': {
    code: null, shortName: '스페셜 헤드기어',
    primary: '#13294b', secondary: '#e8c468', jerseyBg: '#13294b',
    surface: '#eef2f9', motif: '귀덮개 · 광택 네이비',
  },
  'hat-beanie': {
    code: null, shortName: '시즌 한정',
    primary: '#c83e37', secondary: '#1d3557', jerseyBg: '#faf4e4',
    surface: '#fdf2f1', motif: '방울 · 니트 줄무늬',
  },
  'hat-visor': {
    code: null, shortName: '스페셜 헤드기어',
    primary: '#1d63dc', secondary: '#93c5fd', jerseyBg: '#ffffff',
    surface: '#eef5ff', motif: '오픈 크라운 · 썬캡',
  },
  'hat-gold-crown': {
    code: null, shortName: '챔피언 에디션',
    primary: '#18181f', secondary: '#d4a024', jerseyBg: '#18181f',
    surface: '#fcf8ea', motif: '매트 블랙 · 골드 #1',
  },
  'uniform-korea': {
    code: null, shortName: '국가대표 에디션',
    primary: '#0047a0', secondary: '#cd2e3a', jerseyBg: '#ffffff',
    surface: '#eef4ff', motif: '태극 블루/레드 · KR',
  },
  'uniform-retro': {
    code: null, shortName: '레트로 에디션',
    primary: '#d95f24', badgeBg: '#b84b14', secondary: '#243b6b', jerseyBg: '#f7eed6', striped: true,
    surface: '#fcf6e8', motif: '빈티지 크림 · 핀스트라이프',
  },
  'uniform-allstar': {
    code: null, shortName: '올스타 에디션',
    primary: '#1b2b5e', secondary: '#00b4d8', jerseyBg: '#1b2b5e',
    surface: '#edf7fb', motif: '네이비 · 시안/골드 AS',
  },
  'uniform-city': {
    code: null, shortName: '시티 에디션',
    primary: '#17171c', secondary: '#d4a638', jerseyBg: '#17171c',
    surface: '#f5f3ec', motif: '블랙골드 · LK',
  },
  'baseball-glove': {
    code: null, shortName: '야구 장비',
    primary: '#9c5828', secondary: '#e8b67c', jerseyBg: '#f7f4ec',
    surface: '#fbf4ec', motif: '왼손 착용 · 가죽 글러브',
  },
  'cheer-towel': {
    code: null, shortName: '응원 아이템',
    primary: '#296cc4', secondary: '#1a284a', jerseyBg: '#f7f4ec',
    surface: '#eef4fd', motif: '오른손 착용 · 루키 타월',
  },
  'baseball-bat': {
    code: null, shortName: '야구 장비',
    primary: '#8f592c', secondary: '#e4b87c', jerseyBg: '#f7f4ec',
    surface: '#faf4ec', motif: '오른손 착용 · 내추럴 우드',
  },
  'cheer-stick': {
    code: null, shortName: '응원 아이템',
    primary: '#c98a00', secondary: '#ffe26a', jerseyBg: '#f7f4ec',
    surface: '#fffbe8', motif: '오른손 착용 · 야광 응원봉',
  },
  'baseball-ball': {
    code: null, shortName: '야구 장비',
    primary: '#c82333', secondary: '#e8edf5', jerseyBg: '#f7f4ec',
    surface: '#fdf1f2', motif: '왼손 착용 · 레드 실밥',
  },
  'thunder-sticks': {
    code: null, shortName: '응원 아이템',
    primary: '#d62839', secondary: '#2c6ce0', jerseyBg: '#f7f4ec',
    surface: '#f4f2fc', motif: '오른손 착용 · 쌍막대풍선',
  },
  'stadium-chicken': {
    code: null, shortName: '직관 먹거리',
    primary: '#c84b18', secondary: '#f4ba4e', jerseyBg: '#f7f4ec',
    surface: '#fff4ec', motif: '왼손 착용 · 야구장 치킨컵',
  },
  'foam-finger': {
    code: null, shortName: '응원 아이템',
    primary: '#d41b30', secondary: '#fff2cc', jerseyBg: '#f7f4ec',
    surface: '#fff0f2', motif: '오른손 착용 · 빅 #1 장갑',
  },
}

export const OUTFIT_CHANGED_EVENT = 'lookie:outfit-changed'

/** 상점 등에서 착장이 확정(착용/해제)되었을 때 화면 아래 루치(MiniLookie) 등에 즉시 알린다. */
export function emitOutfitChanged(equipped: Outfit): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<Outfit>(OUTFIT_CHANGED_EVENT, { detail: equipped }))
}

export function mascotArt(name: string): string | undefined {
  return art[`../assets/lookie/${name}.png`]
}

export function mascotBlinkArt(gender: MascotGender): string | undefined {
  return art[`../assets/lookie/${gender}-blink.png`]
}

export function teamKey(team: string | null | undefined): string | null {
  const key = team?.toLowerCase() ?? null
  return key && teams.has(key) ? key : null
}

export function teamVisualOf(team: string | null | undefined): TeamVisual {
  const key = teamKey(team)
  return key ? TEAM_VISUALS[key] : BASIC_VISUAL
}

/** 구단 아이템 + 스페셜 에디션·소품까지 포괄해 카드·라커 시각 토큰을 반환한다. */
export function itemVisualOf(item: ShopItem | null | undefined): TeamVisual {
  if (!item) return BASIC_VISUAL
  const tKey = teamKey(item.team)
  if (tKey) return TEAM_VISUALS[tKey]
  return SPECIAL_VISUALS[item.code] ?? BASIC_VISUAL
}

/** 선택한 루키 성별 — 홈 라커룸에서 바꾸면 캐릭터가 나오는 모든 화면이 같이 바뀐다. */
export function useMascotGender(): MascotGender {
  return useContext(ProgressContext)?.progress.mascot === 'girl' ? 'girl' : 'boy'
}

/** 착용 상태 + 포즈 → 겹칠 층 이름(아래부터).
 * 스페셜 모자(비니·선바이저)는 머리카락이 자연스럽게 보이도록 nocap 밑판을 사용한다. */
export function mascotLayers(gender: MascotGender, outfit?: Outfit, pose: MascotPose = 'idle'): string[] {
  const hatItem = outfit?.HAT
  const spHat = hatItem ? specialHats[hatItem.code] : undefined
  const hatAsset = spHat ? spHat.asset : (hatItem ? (teamKey(hatItem.team) ?? 'basic') : null)
  const useCapBase = spHat ? spHat.useCapBase : Boolean(hatAsset)

  const uniItem = outfit?.UNIFORM
  const uniform = (uniItem && specialUniforms[uniItem.code]) ?? teamKey(uniItem?.team) ?? 'basic'
  const accessory = outfit?.ACCESSORY ? accessories[outfit.ACCESSORY.code] : undefined

  const suffix = pose === 'idle' ? '' : `-${pose}`
  const basePrefix = useCapBase ? `${gender}-cap` : gender
  const baseName = `${basePrefix}${suffix}`
  const uniName = `${gender}-uniform-${uniform}${suffix}`
  const accName = accessory ? `${accessory}${suffix}` : undefined

  return [
    mascotArt(baseName) ? baseName : basePrefix,
    mascotArt(uniName) ? uniName : `${gender}-uniform-${uniform}`,
    ...(hatAsset ? [`${gender}-hat-${hatAsset}`] : []),
    ...(accName ? [mascotArt(accName) ? accName : accessory!] : []),
  ].filter(name => Boolean(mascotArt(name)))
}
