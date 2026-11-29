import { apiRequest, requireResponseData } from './apiClient'

export const shopSlots = ['UNIFORM', 'HAT', 'ACCESSORY'] as const
export type ShopSlot = typeof shopSlots[number]

export interface ShopItem {
    code: string
    name: string
    slot: ShopSlot
    team: string | null
    price: number
}

export type Outfit = Partial<Record<ShopSlot, ShopItem>>
export interface Loadout { equipped: Outfit }
export interface ShopProduct { item: ShopItem; owned: boolean; equipped: boolean }
export interface ShopState { balance: number; items: ShopProduct[]; loadout: Loadout }

export async function getShop(signal?: AbortSignal): Promise<ShopState> {
    return requireResponseData(await apiRequest<ShopState>('/api/shop', { signal }))
}

export async function getLoadout(signal?: AbortSignal): Promise<Loadout> {
    return requireResponseData(await apiRequest<Loadout>('/api/shop/loadout', { signal }))
}

export async function purchaseItem(code: string): Promise<ShopState> {
    return requireResponseData(await apiRequest<ShopState>(
        `/api/shop/items/${encodeURIComponent(code)}/purchase`,
        { method: 'POST' },
    ))
}

export async function saveSlot(slot: ShopSlot, itemCode: string | null): Promise<Loadout> {
    return requireResponseData(await apiRequest<Loadout>(
        `/api/shop/loadout/${slot}`,
        itemCode === null
            ? { method: 'DELETE' }
            : { method: 'PUT', body: JSON.stringify({ itemCode }) },
    ))
}