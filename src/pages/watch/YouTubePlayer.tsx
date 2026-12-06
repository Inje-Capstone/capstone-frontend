import { useEffect, useEffectEvent, useRef } from 'react'
import type { RefObject } from 'react'
import { loadYouTubeApi, YT_STATE } from './youtube'
import type { MediaHandle, YTPlayer } from './youtube'

interface Props {
  videoId: string
  handleRef: RefObject<MediaHandle | null>
  onMetadata: () => void
  onTimeUpdate: () => void
  onPlay: () => void
  onPause: () => void
  onEnd: () => void
  onError: () => void
}

const POLL_MS = 250 // <video>의 timeupdate와 비슷한 간격

/** 유튜브 영상을 <video>와 같은 방식(MediaHandle·같은 이벤트)으로 다룬다. */
export function YouTubePlayer({ videoId, handleRef, onMetadata, onTimeUpdate, onPlay, onPause, onEnd, onError }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const emitMetadata = useEffectEvent(onMetadata)
  const emitTime = useEffectEvent(onTimeUpdate)
  const emitPlay = useEffectEvent(onPlay)
  const emitPause = useEffectEvent(onPause)
  const emitEnd = useEffectEvent(onEnd)
  const emitError = useEffectEvent(onError)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let player: YTPlayer | null = null
    let ready = false
    let metadataSent = false
    let timer = 0
    let cancelled = false

    const state = () => (ready && player ? player.getPlayerState() : YT_STATE.UNSTARTED)
    const handle: MediaHandle = {
      get currentTime() { return ready && player ? player.getCurrentTime() : 0 },
      set currentTime(seconds: number) {
        if (!ready || !player) return
        const current = player.getPlayerState()
        // 재생 전에 seekTo를 부르면 재생이 시작된다 — 시작 위치만 바꿔 대기시킨다
        if (current === YT_STATE.UNSTARTED || current === YT_STATE.CUED) player.cueVideoById({ videoId, startSeconds: seconds })
        else player.seekTo(seconds, true)
      },
      get duration() { return ready && player ? player.getDuration() || Number.NaN : Number.NaN },
      get paused() { const s = state(); return s !== YT_STATE.PLAYING && s !== YT_STATE.BUFFERING },
      get seeking() { return false },
      get readyState() { return state() === YT_STATE.PLAYING ? 4 : 2 },
      pause() { if (ready) player?.pauseVideo() },
    }

    const sendMetadata = () => {
      if (metadataSent || !(handle.duration > 0)) return
      metadataSent = true
      emitMetadata()
    }
    const stopPolling = () => { window.clearInterval(timer); timer = 0 }
    const startPolling = () => {
      if (timer) return
      timer = window.setInterval(() => { sendMetadata(); emitTime() }, POLL_MS)
    }

    loadYouTubeApi().then(YT => {
      if (cancelled) return
      const mount = document.createElement('div') // iframe으로 바뀌는 자리 — React가 그리지 않는다
      host.replaceChildren(mount)
      player = new YT.Player(mount, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            ready = true
            handleRef.current = handle
            sendMetadata()
          },
          onStateChange: ({ data }) => {
            sendMetadata()
            if (data === YT_STATE.PLAYING) { startPolling(); emitPlay() }
            else if (data === YT_STATE.PAUSED) { stopPolling(); emitTime(); emitPause() }
            else if (data === YT_STATE.ENDED) { stopPolling(); emitTime(); emitEnd() }
          },
          onError: () => { stopPolling(); emitError() },
        },
      })
    }).catch(() => { if (!cancelled) emitError() })

    return () => {
      cancelled = true
      stopPolling()
      if (handleRef.current === handle) handleRef.current = null
      player?.destroy()
      host.replaceChildren()
    }
  }, [videoId, handleRef])

  return <div ref={hostRef} className="video-player youtube-player" />
}
