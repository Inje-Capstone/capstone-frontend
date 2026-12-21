import PointBalance from './PointBalance'
import { apiRequest, requireResponseData } from '../api/apiClient'
import { VIDEO_CLICK_REWARD_EVENT } from '../api/pointApi'
import { useResource } from '../hooks/useResource'
import { useEffect } from 'react'
import { clearReconnect } from '../state/reconnect'
import { Link,NavLink,Outlet,useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ProgressProvider from '../state/ProgressProvider'
import { useProgress } from '../state/ProgressContext'
import ProfileAvatar from './ProfileAvatar'
import MiniLookie from './MiniLookie'

async function getPointBalance(signal: AbortSignal) {
 return requireResponseData(await apiRequest<{ balance: number }>('/api/users/me/points', { signal }))
}

function Layout() {
 const {progress,storageWarning}=useProgress()
 const {state}=useAuth()
 const location=useLocation()
 const points = useResource(getPointBalance)
 const retryPoints = points.retry
 useEffect(() => {
  const refresh = () => retryPoints()
  window.addEventListener('lookie:shop-purchase', refresh)
  window.addEventListener('lookie:ticket-reward', refresh)
  window.addEventListener(VIDEO_CLICK_REWARD_EVENT, refresh)
  return () => {
   window.removeEventListener('lookie:shop-purchase', refresh)
   window.removeEventListener('lookie:ticket-reward', refresh)
   window.removeEventListener(VIDEO_CLICK_REWARD_EVENT, refresh)
  }
 }, [retryPoints])
 useEffect(()=>{clearReconnect()},[location.pathname,location.search])
 return <div className="rookie-app">
  {storageWarning&&<p className="storage-warning" role="status">브라우저 저장 공간을 사용할 수 없어 새로고침하면 기록이 사라질 수 있어요.</p>}
  <a href="#main-content" className="skip-link">본문으로 이동</a>
  <header className="app-nav"><Link to="/" className="wordmark">L<span>OO</span>KIE</Link>
   <nav aria-label="주요 메뉴">
    <Link to="/" className={location.pathname==='/'&&location.hash!=='#replays'?'active':''}>홈</Link>
    <NavLink to="/watch">경기 시청</NavLink>
    {[['/dictionary','용어 사전'],['/quiz','퀴즈'],['/kbo','KBO 정보'],['/shop','상점']].map(([to,label])=>
        <NavLink key={to} to={to}>{label}</NavLink>)}
   </nav>
   <div className="nav-right">{points.data && <PointBalance balance={points.data.balance} showHistory />}<NavLink to="/mypage" className="profile-link">
    <ProfileAvatar team={state.status==='authenticated'?state.onboarding.supportedTeam:null}
                   image={progress.profilePhoto ? { src: progress.profilePhoto, alt: '프로필 사진' } : null}/><span>마이페이지</span>
   </NavLink></div>
  </header>
  <div id="main-content"><Outlet/></div>
  <MiniLookie/>
 </div>
}

export default function AppLayout() {
 const {state}=useAuth()
 if(state.status!=='authenticated')return null
 let id='user'
 try{id=String(JSON.parse(atob(state.token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||'user')}catch{/* Server authentication remains authoritative. */}
 return <ProgressProvider key={id} accountKey={id}><Layout/></ProgressProvider>
}