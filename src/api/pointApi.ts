import { apiRequest, requireResponseData } from './apiClient'

export const VIDEO_CLICK_REWARD_EVENT = 'lookie:video-click-reward'

interface VideoClickReward {
    awarded: boolean
    balance: number
}

export async function claimVideoClickReward(gameId: string): Promise<VideoClickReward> {
    return requireResponseData(await apiRequest<VideoClickReward>('/api/users/me/points/video-click', {
        method: 'POST',
        body: JSON.stringify({ gameId }),
    }))
}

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

interface VideoInningRewardStatus {
    dailyLimit: number
    earnedToday: number
    remainingToday: number
    resetsAt: string
}

export async function getVideoInningRewardStatus(signal: AbortSignal): Promise<VideoInningRewardStatus> {
    return requireResponseData(await apiRequest<VideoInningRewardStatus>(
        '/api/users/me/points/video-inning/status', { signal },
    ))
}

interface PointHistoryEntry {
    amount: number
    type: 'VIDEO_CLICK' | 'VIDEO_INNING' | 'WEEKLY_QUIZ' | 'SHOP_PURCHASE' | 'WEEKLY_TICKET' | 'OTHER'
    recordedAt: string
}

export type PointHistoryDirection = 'EARNED' | 'SPENT'

interface PointHistoryPage {
    items: PointHistoryEntry[]
    page: number
    size: number
    hasNext: boolean
}

export async function getPointHistory(
    signal: AbortSignal,
    page: number,
    direction?: PointHistoryDirection,
): Promise<PointHistoryPage> {
    const params = new URLSearchParams({ page: String(page), size: '10' })
    if (direction) params.set('direction', direction)
    return requireResponseData(await apiRequest<PointHistoryPage>(
        `/api/users/me/points/history?${params}`, { signal },
    ))
}