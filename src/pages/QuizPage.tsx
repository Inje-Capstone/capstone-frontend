import { currentQuizPeriod } from './quiz/quizPeriod'
import './quiz/QuizPage.css'
import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getWeeklyQuizRewardProgress } from '../api/pointApi'
import { quizService } from '../services/quizService'
import type { QuizAttemptSummary } from '../types/quiz'
import type { QuizAttempt } from '../types/quiz'
import { useResource } from '../hooks/useResource'
import { QuizHistoryPanel } from './quiz/QuizHistoryPanel'
import { QuizQuestionPanel } from './quiz/QuizQuestionPanel'
import { useQuizSession } from './quiz/useQuizSession'

export default function QuizPage() {
    const [searchParams] = useSearchParams()
    const viewedOnly = searchParams.get('viewedOnly') === 'true'
    return <QuizPageContent key={String(viewedOnly)} viewedOnly={viewedOnly} />
}

function QuizPageContent({ viewedOnly }: { viewedOnly: boolean }) {
    const [historyFilter, setHistoryFilter] = useState<'all' | 'correct' | 'incorrect'>('all')
    const history = useResource<QuizAttempt[]>(useCallback(signal => quizService.attempts({
        limit: 10,
        correct: historyFilter === 'all' ? undefined : historyFilter === 'correct',
    }, signal), [historyFilter]))
    const summary = useResource<QuizAttemptSummary>(useCallback(signal => quizService.summary(signal), []))
    const rewardProgress = useResource(getWeeklyQuizRewardProgress)
    const [period, setPeriod] = useState(currentQuizPeriod)

    function refreshQuizRecords() {
        history.retry()
        summary.retry()
        rewardProgress.retry()
    }

    const session = useQuizSession(refreshQuizRecords)

    return (
        <main className="page quiz-layout">
            <QuizQuestionPanel
                questions={session.questions}
                item={session.item}
                result={session.result}
                selected={session.selected}
                correctCount={session.correctCount}
                index={session.index}
                busy={session.busy}
                error={session.error}
                period={period}
                onPeriodChange={setPeriod}
                onLoad={() => void session.load(period, viewedOnly)}
                onAnswer={() => void session.answer()}
                onSelect={session.setChoice}
                onMove={session.moveTo}
            />
            <QuizHistoryPanel
                attempts={history}
                summary={summary}
                rewardProgress={rewardProgress}
                filter={historyFilter}
                onFilterChange={setHistoryFilter}
                onRefresh={refreshQuizRecords}
            />
        </main>
    )
}