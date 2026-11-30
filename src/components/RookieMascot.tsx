import type { Outfit } from '../api/shopApi'
import { mascotArt, mascotLayers, useMascotGender } from '../state/mascot'
import type { MascotGender } from '../types/mvp'
import '../styles/lookie.css'

export default function RookieMascot({ className, outfit, label, gender }: {
  className?: string
  outfit?: Outfit
  label?: string
  gender?: MascotGender
}) {
  const chosen = useMascotGender()
  const layers = mascotLayers(gender ?? chosen, outfit)
  return <span className={'lookie-mascot' + (className ? ' ' + className : '')}
               role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    {layers.map(name => <img key={name} src={mascotArt(name)} alt="" draggable={false} />)}
  </span>
}
