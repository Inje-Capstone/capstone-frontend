import { apiRequest, requireResponseData } from './apiClient'

export interface TicketReceipt {
  id: number
  weekStart: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
}

export async function submitTicket(image: File) {
  const body = new FormData()
  body.append('image', image)
  return requireResponseData(await apiRequest<TicketReceipt>('/api/users/me/tickets', { method: 'POST', body }))
}
