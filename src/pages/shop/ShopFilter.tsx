import { useId, useRef, useState } from 'react'

interface Props<T extends string> {
  label: string
  value: T[]
  options: { value: T; label: string; image?: string }[]
  onApply: (value: T[]) => void
  allLast?: boolean
}

export default function ShopFilter<T extends string>({ label, value, options, onApply, allLast }: Props<T>) {
  const panelId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<T[]>([])
  const all = <button type="button" className={allLast ? 'secondary-button shop-club-option' : 'secondary-button'}
    aria-pressed={!draft.length} onClick={() => setDraft([])}>전체</button>

  return <div className="shop-filter">
    <button type="button" className="secondary-button" popoverTarget={panelId} onClick={() => setDraft(value)}>{label}</button>
    <div id={panelId} ref={panel} popover="auto" className="shop-filter-panel" role="group" aria-label={label}>
      <h3>{label} 선택</h3>
      <div className="shop-filter-options">
        {!allLast && all}
        {options.map(option => <button key={option.value} type="button"
          aria-pressed={draft.includes(option.value)}
          className={allLast ? 'secondary-button shop-club-option' : 'secondary-button'}
          onClick={() => setDraft(current => current.includes(option.value)
            ? current.filter(entry => entry !== option.value) : [...current, option.value])}>
          {option.image && <img src={option.image} alt="" />}
          <span>{option.label}</span>
        </button>)}
        {allLast && all}
      </div>
      <div className="shop-filter-actions">
        <button type="button" onClick={() => { onApply(draft); panel.current?.hidePopover() }}>확인</button>
        <button type="button" className="secondary-button" onClick={() => panel.current?.hidePopover()}>취소</button>
      </div>
    </div>
  </div>
}
