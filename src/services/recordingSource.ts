import type { Game } from '../types/mvp'
import type { PlaybackSource } from './gameServiceContract'

// Current recording configuration is kept at the data boundary, outside page components.
// The game API sends `video_url` (an official-channel upload) for games whose
// recording it can point to. Otherwise fall back to the build-time replay settings.
export function recordingSource(game: Game): PlaybackSource | null {
 if (game.video_url) return { url: game.video_url }
 const url = import.meta.env.VITE_REPLAY_VIDEO_URL
 return url && game.id === import.meta.env.VITE_REPLAY_GAME_ID
  ? { url }
  : null
}
