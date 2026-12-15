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