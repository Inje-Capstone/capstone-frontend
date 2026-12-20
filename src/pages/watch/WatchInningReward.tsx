import { getVideoInningRewardStatus } from '../../api/pointApi'
import ResourceState from '../../components/ResourceState'
import { useResource } from '../../hooks/useResource'

const resetTime = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
})

export function WatchInningReward() {
    const status = useResource(getVideoInningRewardStatus)
    const reward = status.data

    return <section className="analysis-panel" aria-labelledby="inning-reward-title" aria-busy={status.loading}>
    <h2 id="inning-reward-title">오늘 이닝 시청 보상</h2>
    <ResourceState {...status} />
    {reward && <>
        <dl>
            <div><dt>오늘 적립</dt><dd>{reward.earnedToday.toLocaleString('ko-KR')}P</dd></div>
    <div><dt>남은 적립 가능액</dt><dd>{reward.remainingToday.toLocaleString('ko-KR')}P</dd></div>
    <div><dt>일일 한도</dt><dd>{reward.dailyLimit.toLocaleString('ko-KR')}P</dd></div>
    </dl>
    <p className="analysis-note">초기화 <time dateTime={reward.resetsAt}>{resetTime.format(new Date(reward.resetsAt))}</time> (한국 시간)</p>
    </>}
    </section>
    }