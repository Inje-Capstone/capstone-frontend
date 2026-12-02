import type { Outfit } from '../api/shopApi'
import { mascotArt, mascotBlinkArt, mascotLayers, useMascotGender, WALK_POSES } from '../state/mascot'
import type { MascotMotion, MascotPose } from '../state/mascot'
import type { MascotGender } from '../types/mvp'
import '../styles/lookie.css'

export default function RookieMascot({
  className,
  outfit,
  label,
  gender,
  motion = 'none',
  pose = 'idle',
  blink,
  shadow = false,
  hopSeq = 0,
}: {
  className?: string
  outfit?: Outfit
  label?: string
  gender?: MascotGender
  motion?: MascotMotion
  pose?: MascotPose
  blink?: boolean
  shadow?: boolean
  /** 연타해도 점프 1회 애니메이션을 즉시 재시작하기 위한 교대 카운터 */
  hopSeq?: number
}) {
  const chosen = useMascotGender()
  const activeGender = gender ?? chosen
  const isStepping = motion === 'walk' || motion === 'run'
  const showBlink = (blink ?? motion === 'idle') && !isStepping
  const blinkSrc = showBlink ? mascotBlinkArt(activeGender) : undefined
  const hopVariant = motion === 'hop' ? (hopSeq % 2 ? 'lookie-hop-b' : 'lookie-hop-a') : ''

  const classes = [
    'lookie-mascot',
    motion !== 'none' ? `lookie-motion-${motion}` : '',
    hopVariant,
    shadow ? 'lookie-has-shadow' : '',
    className ?? '',
  ].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {shadow && <span className="lookie-shadow" aria-hidden="true" />}
      <span className="lookie-rig">
        {isStepping ? (
          WALK_POSES.map(frame => (
            <span key={frame} className={`lookie-frame lookie-frame-${frame}`}>
              {mascotLayers(activeGender, outfit, frame).map(name => (
                <img key={name} src={mascotArt(name)} alt="" draggable={false} />
              ))}
            </span>
          ))
        ) : (
          mascotLayers(activeGender, outfit, pose).map(name => (
            <img key={name} src={mascotArt(name)} alt="" draggable={false} />
          ))
        )}
        {blinkSrc && <img src={blinkSrc} alt="" draggable={false} className="lookie-blink-layer" />}
      </span>
    </span>
  )
}
