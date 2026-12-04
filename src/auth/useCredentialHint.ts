import { useState } from 'react'

export function useCredentialHint() {
  const [hint, setHint] = useState<{ field: HTMLInputElement; text: string } | null>(null)
  function show(form: HTMLFormElement, name: string, text: string) {
    const field = form.elements.namedItem(name)
    if (!(field instanceof HTMLInputElement)) return
    field.focus()
    setHint({ field, text })
  }
  return { hint, show, clear: () => setHint(null) }
}
