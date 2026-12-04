import PointBalance from '../components/PointBalance'
import ShopFilter from './shop/ShopFilter'
import { teams } from '../data/choices'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../api/apiClient'
import { getShop, purchaseItem, saveSlot, shopSlots } from '../api/shopApi'
import type { Outfit, ShopItem, ShopSlot, ShopState } from '../api/shopApi'
import ResourceState from '../components/ResourceState'
import RookieMascot from '../components/RookieMascot'
import { teamEmblems } from '../data/teamAssets'
import { useResource } from '../hooks/useResource'
import { emitOutfitChanged, itemVisualOf } from '../state/mascot'
import './ShopPage.css'

const slotLabels: Record<ShopSlot, string> = {
  UNIFORM: '유니폼',
  HAT: '모자',
  ACCESSORY: '소품',
}

export default function ShopPage() {
  const resource = useResource(getShop)
  // Mutations update only the snapshot displayed by the request that initiated them.
  const [update, setUpdate] = useState<{ source: ShopState; result: ShopState } | null>(null)
  const [slots, setSlots] = useState<ShopSlot[]>([])
  const [clubs, setClubs] = useState<string[]>([])
  const [ownedOnly, setOwnedOnly] = useState(false)
  const [preview, setPreview] = useState<Outfit>({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [tryOnHop, setTryOnHop] = useState(false)
  const [hopSeq, setHopSeq] = useState(0)
  const hopTimer = useRef<number | null>(null)
  const mountedRef = useRef(true)

  const shop = update && update.source === resource.data ? update.result : resource.data
  const equipped = shop?.loadout.equipped ?? {}
  const shown: Outfit = { ...equipped, ...preview }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (hopTimer.current !== null) window.clearTimeout(hopTimer.current)
    }
  }, [])

  function triggerTryOnHop() {
    if (!mountedRef.current) return
    setTryOnHop(true)
    setHopSeq(n => n + 1)
    if (hopTimer.current !== null) window.clearTimeout(hopTimer.current)
    hopTimer.current = window.setTimeout(() => {
      if (mountedRef.current) setTryOnHop(false)
      hopTimer.current = null
    }, 540)
  }

  async function change(work: () => Promise<ShopState>, message: string, changedSlot?: ShopSlot) {
    if (busy || !resource.data) return
    const source = resource.data
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const result = await work()
      if (!mountedRef.current) return
      setUpdate({ source, result })
      if (changedSlot) setPreview(current => {
        const next = { ...current }
        delete next[changedSlot]
        return next
      })
      setNotice(message)
      triggerTryOnHop()
    } catch (err) {
      if (mountedRef.current) setError(getErrorMessage(err))
    } finally {
      if (mountedRef.current) setBusy(false)
    }
  }

  async function changeSlot(slot: ShopSlot, item: ShopItem | null) {
    if (!shop) return
    await change(async () => {
      const loadout = await saveSlot(slot, item?.code ?? null)
      emitOutfitChanged(loadout.equipped)
      return {
        ...shop,
        loadout,
        items: shop.items.map(product => ({
          ...product, equipped: loadout.equipped[product.item.slot]?.code === product.item.code,
        })),
      }
    }, item ? `${item.name} 착용 완료! 홈에서도 확인할 수 있어요.` : `${slotLabels[slot]} 착용을 해제했어요.`, slot)
  }

  function handlePreview(item: ShopItem) {
    setPreview(current => {
      const next = { ...current }
      if (next[item.slot]?.code === item.code) delete next[item.slot]
      else next[item.slot] = item
      return next
    })
    triggerTryOnHop()
  }

  const products = shop?.items.filter(({ item, owned }) =>
    (!ownedOnly || owned) &&
    (slots.length === 0 || slots.includes(item.slot)) &&
    (clubs.length === 0 || clubs.some(code => code === itemVisualOf(item).code)),
  ) ?? []

  return (
    <main className="page rookie-shop">
      <header className="rookie-section-heading">
        <div>
          <h1>루키 꾸미기</h1>
          <p>구단별 시그니처 모자와 유니폼을 모아 나만의 루키를 꾸며요.</p>
        </div>
        {shop && <div className="shop-wallet">
          <PointBalance balance={shop.balance} />
          <button type="button" className="secondary-button shop-locker" aria-pressed={ownedOnly}
            onClick={() => setOwnedOnly(value => !value)}>보관함</button>
        </div>}
      </header>
      <ResourceState {...resource} />
      {shop && (
        <div className="rookie-shop-layout">
          <section className="rookie-card rookie-shop-avatar" aria-labelledby="outfit-title">
            <h2 id="outfit-title">나의 루키</h2>
            <div className="rookie-shop-character-wrap">
              <RookieMascot
                className="rookie-shop-character"
                outfit={shown}
                motion={tryOnHop ? 'hop' : 'idle'}
                hopSeq={hopSeq}
                shadow
                label="루키 캐릭터 착용 모습"
              />
            </div>
            <ul className="rookie-shop-outfit">
              {shopSlots.map(slot => {
                const item = equipped[slot]
                const visual = item ? itemVisualOf(item) : null
                return (
                  <li key={slot}>
                    <span className="rookie-shop-outfit-info">
                      <strong>{slotLabels[slot]}</strong>
                      <span className="rookie-shop-outfit-name">
                        {visual && (
                          <span
                            className="rookie-team-swatch"
                            style={{ background: `linear-gradient(135deg, ${visual.primary} 55%, ${visual.secondary} 55%)` }}
                            aria-hidden="true"
                          />
                        )}
                        {item?.name ?? '기본'}
                      </span>
                    </span>
                    {item && (
                      <button
                        type="button"
                        className="secondary-button small-button"
                        disabled={busy}
                        aria-label={`${slotLabels[slot]} 착용 해제`}
                        onClick={() => void changeSlot(slot, null)}
                      >
                        해제
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link to="/" className="button secondary-button">홈에서 보기 ↗</Link>
          </section>

          <section className="rookie-shop-products" aria-labelledby="shop-items-title">
            <div className="rookie-shop-filters" id="shop-items-title">
              <ShopFilter label="아이템" value={slots} onApply={setSlots}
                options={shopSlots.map(slot => ({ value: slot, label: slotLabels[slot] }))} />
              <ShopFilter label="구단" value={clubs} onApply={setClubs} allLast
                options={teams.filter(team => team.code !== 'NONE').map(team => ({
                  value: team.code, label: team.displayName, image: teamEmblems[team.code],
                }))} />
            </div>
            {notice && <p className="inline-notice" role="status">{notice}</p>}
            {error && <p className="login-error" role="alert">{error}</p>}
            {products.length === 0 && <p className="muted">이 분류에 표시할 아이템이 없어요.</p>}

            <ul className="rookie-shop-grid">
              {products.map(({ item, owned, equipped: wearing }) => {
                const visual = itemVisualOf(item)
                const emblem = visual.code ? teamEmblems[visual.code] : undefined
                const isPreviewing = preview[item.slot]?.code === item.code
                const canAfford = shop.balance >= item.price
                const cardStyle = {
                  '--team-primary': visual.primary,
                  '--team-badge': visual.badgeBg ?? visual.primary,
                  '--team-secondary': visual.secondary,
                  '--team-surface': visual.surface,
                } as CSSProperties

                return (
                  <li
                    key={item.code}
                    className={`rookie-card rookie-shop-product${isPreviewing ? ' is-previewing' : ''}${wearing ? ' is-wearing' : ''}`}
                    style={cardStyle}
                  >
                    <div className="rookie-shop-team-bar" aria-hidden="true">
                      <span className="team-bar-primary" />
                      <span className="team-bar-secondary" />
                    </div>

                    <div className="rookie-shop-product-head">
                      <span className="rookie-shop-team-chip">
                        {emblem ? (
                          <img src={emblem} alt="" className="rookie-shop-team-emblem" />
                        ) : (
                          <span className="rookie-team-swatch" aria-hidden="true" />
                        )}
                        <span>{visual.shortName}</span>
                      </span>

                    </div>

                    <button
                      type="button"
                      className={`rookie-shop-stage slot-${item.slot.toLowerCase()}`}
                      onClick={() => handlePreview(item)}
                      aria-label={`${item.name} 크게 입어보기`}
                    >
                      <RookieMascot
                        className="rookie-shop-thumbnail"
                        outfit={{ [item.slot]: item }}
                      />
                      <span className="rookie-shop-slot-pill">{slotLabels[item.slot]}</span>
                    </button>

                    <div className="rookie-shop-meta">
                      <div className="shop-price-row"><h3>{item.name}</h3><span className="rookie-shop-status">{item.price.toLocaleString('ko-KR')}P</span></div>
                      <p className="rookie-shop-motif">{visual.motif}</p>
                    </div>

                    <div className="rookie-shop-actions">
                      <button
                        type="button"
                        className="secondary-button small-button"
                        aria-pressed={isPreviewing}
                        onClick={() => handlePreview(item)}
                        aria-label={isPreviewing ? `${item.name} 벗어놓기` : `${item.name} 입어보기`}
                      >
                        {isPreviewing ? '벗어놓기' : '입어보기'}
                      </button>
                      {owned ? (
                        <button
                          type="button"
                          disabled={busy}
                          className={wearing ? 'shop-unequip' : undefined}
                          aria-label={wearing ? `${item.name} 해제` : `${item.name} 착용`}
                          onClick={() => void changeSlot(item.slot, wearing ? null : item)}
                        >
                          {wearing ? '해제' : '착용'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy || !canAfford}
                          aria-label={canAfford ? `${item.name} 구매` : `${item.name} 포인트 부족`}
                          onClick={() => void change(
                            async () => {
                              const result = await purchaseItem(item.code)
                              window.dispatchEvent(new Event('lookie:shop-purchase'))
                              return result
                            },
                            `${item.name}을 구매했어요. 착용 버튼으로 루키에게 입혀 보세요.`,
                          )}
                        >
                          {canAfford ? '구매' : '포인트 부족'}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      )}
    </main>
  )
}
