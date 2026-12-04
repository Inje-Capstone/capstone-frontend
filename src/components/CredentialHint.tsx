import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export default function CredentialHint({ field, text }: { field: HTMLInputElement; text: string }) {
  const [position, setPosition] = useState({ left: 0, top: 0 })
  useLayoutEffect(() => {
    function update() {
      const rect = field.getBoundingClientRect()
      setPosition({ left: Math.max(12, Math.min(rect.left, window.innerWidth - 332)), top: rect.bottom + 8 })
    }
    field.setAttribute('aria-invalid', 'true')
    const description = field.getAttribute('aria-describedby')
    field.setAttribute('aria-describedby', 'credential-hint')
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      field.removeAttribute('aria-invalid')
      if (description) field.setAttribute('aria-describedby', description)
      else field.removeAttribute('aria-describedby')
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [field])
  return createPortal(<div id="credential-hint" className="form-tooltip" role="alert" style={position}>
    <span className="hint-warning" aria-hidden="true">!</span>{text}
  </div>, document.body)
}
