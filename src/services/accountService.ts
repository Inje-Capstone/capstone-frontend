import { apiRequest } from '../api/apiClient'

export async function deleteAccount(): Promise<void> {
  const { status } = await apiRequest<void>('/api/users/me', { method: 'DELETE' })

  if (status !== 204) {
    throw new Error('탈퇴가 확인되지 않았어요. 다시 시도해주세요.')
  }
}
