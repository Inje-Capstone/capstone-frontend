import { useState } from 'react'
import type { WeeklyQuizRewardProgress } from '../../api/pointApi'
import type { ResourceResult } from '../../hooks/useResource'
import ResourceState from '../../components/ResourceState'
import type { QuizAttempt, QuizAttemptSummary } from '../../types/quiz'
import QuizAttemptEntry from '../../components/QuizAttemptEntry'

interface Props {
    attempts: ResourceResult<QuizAttempt[]>
    summary: ResourceResult<QuizAttemptSummary>
    rewardProgress: ResourceResult<WeeklyQuizRewardProgress>
    filter: 'all' | 'correct' | 'incorrect'
    onFilterChange: (filter: 'all' | 'correct' | 'incorrect') => void
    onRefresh: () => void
}

const filters = [['all', '전체'], ['correct', '정답'], ['incorrect', '오답']] as const

export function QuizHistoryPanel({ attempts, summary, rewardProgress, filter, onFilterChange, onRefresh }: Props) {
    const [order, setOrder] = useState('latest')
    const ordered = order === 'oldest' ? attempts.data?.slice().reverse() : attempts.data
    const progress = rewardProgress.data

    return (
        <aside className="rookie-card quiz-history" aria-label="풀이 기록">
            <div className="rookie-section-heading"><h2>풀이 기록</h2>
            </div>
            <section className="quiz-attempt-summary" aria-label="전체 풀이 통계" aria-busy={summary.loading}>
                <ResourceState {...summary} />
                {summary.data && <dl>{([
                    ['전체', summary.data.totalCount], ['정답', summary.data.correctCount], ['오답', summary.data.incorrectCount],
                ] as [string, number][]).map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count.toLocaleString()}<span>회</span></dd></div>)}</dl>}
            </section>
            <section className="quiz-attempt-summary" aria-label="이번 주 퀴즈 보상" aria-busy={rewardProgress.loading}>
                <h3>이번 주 퀴즈 보상</h3>
                <ResourceState {...rewardProgress} />
                {progress && <>
                    <dl>
                        <div><dt>제출 횟수</dt><dd>{progress.attemptCount.toLocaleString('ko-KR')}<span>회</span></dd></div>
                        <div><dt>다음 목표</dt><dd>{progress.nextTargetAttempts === null
                            ? '최대 달성'
                            : <>{progress.nextTargetAttempts.toLocaleString('ko-KR')}<span>회</span></>}</dd></div>
                        <div><dt>예상 보상</dt><dd>{progress.estimatedPoints.toLocaleString('ko-KR')}<span>P</span></dd></div>
                    </dl>
                    <p className="muted small">보상은 주간 정산 때 지급돼요.</p>
                </>}
            </section>
            <div className="quiz-history-filters" role="group" aria-label="풀이 결과 필터">
                {filters.map(([value, label]) => <button key={value} className={'chip ' + (filter === value ? 'active' : '')}
                                                         aria-pressed={filter === value} onClick={() => onFilterChange(value)}>{label}</button>)}
            </div>
            <div className="quiz-history-limit">
                <select aria-label="풀이 기록 정렬" value={order} onChange={event => setOrder(event.target.value)}>
                    <option value="latest">최신순</option><option value="oldest">오래된순</option>
                </select>
            </div>
            <div className="quiz-attempt-list" aria-live="polite" aria-busy={attempts.loading}>
                <ResourceState {...attempts} />
                {attempts.data?.length === 0 && <p className="muted small">{filter === 'all' ? '아직 풀이 기록이 없어요.' : filter === 'correct' ? '정답 기록이 없어요.' : '오답 기록이 없어요.'}</p>}
                {ordered?.slice(0, 10).map((attempt, index) => <QuizAttemptEntry
                    key={attempt.attemptId ?? `${attempt.questionId}-${attempt.submittedAt}-${index}`} attempt={attempt} />)}
            </div>
            <button className="secondary-button small-button" disabled={attempts.loading || summary.loading || rewardProgress.loading} onClick={onRefresh}>기록 새로고침</button>
        </aside>
    )
}