import { apiRequest, requireResponseData } from './apiClient'

export interface WeeklyQuizRewardProgress {
    weekStart: string
    weekEndsAt: string
    attemptCount: number
    estimatedPoints: number
    nextTargetAttempts: number | null
}

export async function getWeeklyQuizRewardProgress(signal: AbortSignal): Promise<WeeklyQuizRewardProgress> {
    return requireResponseData(await apiRequest<WeeklyQuizRewardProgress>(
        '/api/users/me/points/weekly-quiz/progress', { signal },
    ))
}

interface PointHistoryEntry {
    amount: number
    type: 'VIDEO_CLICK' | 'VIDEO_INNING' | 'WEEKLY_QUIZ' | 'SHOP_PURCHASE' | 'WEEKLY_TICKET' | 'OTHER'
    recordedAt: string
}

export type PointHistoryDirection = 'EARNED' | 'SPENT'

export async function getRecentPointHistory(
    signal: AbortSignal,
    direction?: PointHistoryDirection,
): Promise<PointHistoryEntry[]> {
    const params = new URLSearchParams({ page: '0', size: '10' })
    if (direction) params.set('direction', direction)
    const result = requireResponseData(await apiRequest<{ items: PointHistoryEntry[] }>(
        `/api/users/me/points/history?${params}`, { signal },
    ))
    return result.items
}