import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../api/apiClient'
import { getShop, purchaseItem, saveSlot, shopSlots } from '../api/shopApi'
import type { Outfit, ShopItem, ShopSlot, ShopState } from '../api/shopApi'
import ResourceState from '../components/ResourceState'
import RookieMascot from '../components/RookieMascot'
import { useResource } from '../hooks/useResource'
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
  const [filter, setFilter] = useState<ShopSlot | 'ALL' | 'OWNED'>('ALL')
  const [preview, setPreview] = useState<ShopItem | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const shop = update && update.source === resource.data ? update.result : resource.data
  const equipped = shop?.loadout.equipped ?? {}
  const shown: Outfit = preview ? { ...equipped, [preview.slot]: preview } : equipped

  async function change(work: () => Promise<ShopState>, message: string) {
    if (busy || !resource.data) return
    const source = resource.data
    setBusy(true)
    setNotice('')
    setError('')
    try {
      setUpdate({ source, result: await work() })
      setPreview(null)
      setNotice(message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function changeSlot(slot: ShopSlot, item: ShopItem | null) {
    if (!shop) return
    await change(async () => {
      const loadout = await saveSlot(slot, item?.code ?? null)
      return {
        ...shop,
        loadout,
        items: shop.items.map(product => ({
          ...product, equipped: loadout.equipped[product.item.slot]?.code === product.item.code,
        })),
      }
    }, item ? `${item.name} 착용 완료! 홈에서도 확인할 수 있어요.` : `${slotLabels[slot]} 착용을 해제했어요.`)
  }

  const products = shop?.items.filter(({ item, owned }) =>
    filter === 'ALL' || (filter === 'OWNED' ? owned : item.slot === filter),
  ) ?? []

  return <main className="page rookie-shop">
    <header className="rookie-section-heading">
      <div><h1>루키 꾸미기</h1><p>포인트로 아이템을 모아 홈의 루키를 꾸며요.</p></div>
      {shop && <strong className="rookie-shop-balance">보유 포인트 {shop.balance.toLocaleString('ko-KR')}P</strong>}
    </header>
    <ResourceState {...resource} />
    {shop && <div className="rookie-shop-layout">
      <section className="rookie-card rookie-shop-avatar" aria-labelledby="outfit-title">
        <h2 id="outfit-title">나의 루키</h2>
        <RookieMascot className="rookie-shop-character" outfit={shown} label="루키 캐릭터 착용 모습" />
        {preview && <div className="rookie-shop-preview">
          <span role="status">{preview.name} 미리보기</span>
          <button type="button" className="secondary-button small-button" onClick={() => setPreview(null)}>미리보기 닫기</button>
        </div>}
        <ul className="rookie-shop-outfit">
          {shopSlots.map(slot => <li key={slot}>
            <span><strong>{slotLabels[slot]}</strong><br />{equipped[slot]?.name ?? '기본'}</span>
            {equipped[slot] && <button type="button" className="secondary-button small-button" disabled={busy}
              aria-label={`${slotLabels[slot]} 착용 해제`} onClick={() => void changeSlot(slot, null)}>해제</button>}
          </li>)}
        </ul>
        <Link to="/" className="button secondary-button">홈에서 보기 ↗</Link>
      </section>
      <section className="rookie-shop-products" aria-labelledby="shop-items-title">
        <h2 id="shop-items-title">아이템</h2>
        <div className="rookie-shop-filters" role="group" aria-label="아이템 분류">
          {(['ALL', ...shopSlots, 'OWNED'] as const).map(key =>
            <button key={key} type="button" className="secondary-button small-button" aria-pressed={filter === key}
              onClick={() => setFilter(key)}>{key === 'ALL' ? '전체' : key === 'OWNED' ? '보유함' : slotLabels[key]}</button>,
          )}
        </div>
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {error && <p className="login-error" role="alert">{error}</p>}
        {products.length === 0 && <p className="muted">이 분류에 표시할 아이템이 없어요.</p>}
        <ul className="rookie-shop-grid">
          {products.map(({ item, owned, equipped: wearing }) => <li key={item.code} className="rookie-card rookie-shop-product">
            <RookieMascot className="rookie-shop-thumbnail" outfit={{ [item.slot]: item }} />
            <h3>{item.name}</h3>
            <p>{wearing ? '착용 중' : owned ? '보유함' : `${item.price}P`}</p>
            <div className="rookie-shop-actions">
              <button type="button" className="secondary-button small-button" onClick={() => setPreview(item)}
                aria-label={`${item.name} 미리보기`}>미리보기</button>
              {owned ? <button type="button" disabled={busy || wearing} aria-label={`${item.name} 착용`}
                onClick={() => void changeSlot(item.slot, item)}>{wearing ? '착용 중' : '착용'}</button>
                : <button type="button" disabled={busy || shop.balance < item.price} aria-label={`${item.name} 구매`}
                  onClick={() => void change(() => purchaseItem(item.code), `${item.name}을 구매했어요. 착용 버튼으로 루키에게 입혀 보세요.`)}>
                  {shop.balance < item.price ? '포인트 부족' : '구매'}
                </button>}
            </div>
          </li>)}
        </ul>
      </section>
    </div>}
  </main>
}
