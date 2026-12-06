// 시청 화면의 재생 대상이 유튜브(공식 채널 업로드)일 때 쓰는 IFrame API 연결부.
// 영상 파일을 서버에 올리지 않고 원본 주소를 그대로 재생한다.

/** 시청 화면이 쓰는 재생기 기능만 모은 것. HTMLVideoElement도 그대로 만족한다. */
export interface MediaHandle {
  currentTime: number
  readonly duration: number
  readonly paused: boolean
  readonly seeking: boolean
  readonly readyState: number
  pause(): void
}

const VIDEO_ID = /^[\w-]{11}$/

/** 유튜브 주소에서 영상 ID를 꺼낸다. 유튜브가 아니면 null. */
export function youTubeId(url: string): string | null {
  let parsed: URL
  try { parsed = new URL(url) } catch { return null }
  const host = parsed.hostname.replace(/^(www|m)\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = parsed.pathname.split('/')[1] || null
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') id = parsed.searchParams.get('v')
    else id = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1] ?? null
  }
  return id && VIDEO_ID.test(id) ? id : null
}

// ── IFrame API (필요한 부분만 타입을 둔다) ─────────────────────────────
export const YT_STATE = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 } as const

export interface YTPlayer {
  getCurrentTime(): number
  getDuration(): number
  getPlayerState(): number
  seekTo(seconds: number, allowSeekAhead: boolean): void
  cueVideoById(options: { videoId: string; startSeconds?: number }): void
  pauseVideo(): void
  destroy(): void
}

interface YTPlayerOptions {
  videoId: string
  host?: string
  width?: string
  height?: string
  playerVars?: Record<string, number | string>
  events?: {
    onReady?: () => void
    onStateChange?: (event: { data: number }) => void
    onError?: (event: { data: number }) => void
  }
}

interface YTNamespace { Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer }

declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<YTNamespace> | null = null

/** IFrame API 스크립트를 한 번만 불러온다. */
export function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previous?.()
      if (window.YT?.Player) resolve(window.YT)
      else reject(new Error('YouTube IFrame API unavailable'))
    }
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    script.onerror = () => {
      apiPromise = null
      script.remove()
      reject(new Error('YouTube IFrame API failed to load'))
    }
    document.head.appendChild(script)
  })
  return apiPromise
}
