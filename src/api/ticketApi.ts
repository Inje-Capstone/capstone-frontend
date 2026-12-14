import { apiRequest, requireResponseData } from './apiClient'

export interface TicketSubmissionSummary {
  id: number
  weekStart: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
}

export interface TicketReceipt extends TicketSubmissionSummary {
  awardedPoints: number
}

export async function getRecentTickets(signal: AbortSignal): Promise<TicketSubmissionSummary[]> {
  return requireResponseData(await apiRequest<TicketSubmissionSummary[]>('/api/users/me/tickets', { signal }))
}

export async function submitTicket(image: File) {
  const body = new FormData()
  body.append('image', image)
  return requireResponseData(await apiRequest<TicketReceipt>('/api/users/me/tickets', { method: 'POST', body }))
}