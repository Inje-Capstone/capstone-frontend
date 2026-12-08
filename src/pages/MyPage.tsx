import { useCredentialHint } from '../auth/useCredentialHint'
import CredentialHint from '../components/CredentialHint'
import './MyPage.css'
import { validateNewPassword, validatePassword } from '../auth/validateCredentials'
import { useCallback,useState } from 'react'
import { deleteAccount } from '../services/accountService'
import { useAuth } from '../auth/AuthContext'
import { useProgress } from '../state/ProgressContext'
import { getProfile,getTeams,getLevels,updateProfile } from '../api/userApi'
import { apiRequest, getErrorMessage } from '../api/apiClient'
import { useResource } from '../hooks/useResource'
import { categories,levels,teams } from '../data/choices'
import { prepareProfilePhoto } from '../data/profilePhoto'
import ResourceState from '../components/ResourceState'
import Modal from '../components/Modal'
import ProfileAvatar from '../components/ProfileAvatar'
import TeamIdentity from '../components/TeamIdentity'
import type { LearningLevel,SupportedTeam } from '../types/backend'
type Panel='photo'|'nickname'|'level'|'team'|'categories'|'settings'|'password'|'delete'|'logout'|''
function PencilIcon() {
 return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
  <path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z" />
 </svg>
}

export default function MyPage() {
 const {signOutToSplash,refreshSession}=useAuth(),{progress,setCategories,setReview,setProfilePhoto,setMiniLookieHidden,clearLocalData}=useProgress()
 const profile=useResource(useCallback(()=>getProfile(),[]))
 const teamOptions=useResource(useCallback(()=>getTeams(),[])),levelOptions=useResource(useCallback(()=>getLevels(),[]))
 const [panel,setPanel]=useState<Panel>(''),[value,setValue]=useState(''),[interest,setInterest]=useState(progress.categories)
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState('')
 const [photoPreview,setPhotoPreview]=useState('')
 const fieldHint = useCredentialHint()
 function open(next:Panel,initial='') {setPanel(next);setValue(initial);setError('');fieldHint.clear()}
 async function previewPhoto(file: File | undefined) {
  if (!file || busy) return
  setBusy(true)
  setError('')
  setPhotoPreview('')
  try { setPhotoPreview(await prepareProfilePhoto(file)) }
  catch (error) { setError(getErrorMessage(error)) }
  finally { setBusy(false) }
 }
 async function save(field:'nickname'|'supported-team'|'learning-level'|'game-notification',next:unknown,refresh=true) {
  if(busy)return;setBusy(true);setError('')
  try{await updateProfile(field,next);if(field!=='game-notification')setPanel('');profile.retry();if(refresh)await refreshSession();setNotice('변경 내용을 저장했어요.')}
  catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}
 }
 async function withdraw() {
  if(busy)return;setBusy(true);setError('')
  try {await deleteAccount();clearLocalData();signOutToSplash()}
  catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}
 }
 const user=profile.data
 return <main className="page profile-page"><div className="profile-content"><ResourceState {...profile}/>
  {user&&<><header className="profile-heading">
   <div className="profile-photo-actions">
    <ProfileAvatar team={user.supportedTeam} large image={progress.profilePhoto ? {src: progress.profilePhoto, alt: '프로필 사진'} : null}/>
    <button type="button" className="icon-button profile-photo-edit" aria-label="프로필 사진 변경"
            onClick={() => { setPhotoPreview(''); open('photo') }}><PencilIcon /></button>
   </div>
   <div>
    <div className="profile-name"><strong>{user.nickname}</strong>
     <button type="button" className="icon-button profile-name-edit" aria-label="닉네임 변경"
             onClick={() => open('nickname', user.nickname)}><PencilIcon /></button>
    </div>
    <p className="muted small">{user.email || '이메일 미제공'}</p>
   </div>
  </header>
   <div className="profile-rows">
    <button className="profile-row" onClick={()=>open('level',user.learningLevel||'INTRODUCTORY')}><span>야구 지식 수준</span><span>{user.learningLevelDisplayName||levels.find(l=>l.code===user.learningLevel)?.displayName||'미설정'} <b>변경 ›</b></span></button>
    <button className="profile-row" onClick={()=>{setInterest(progress.categories);open('categories')}}><span>관심 카테고리</span><span>{progress.categories.join(', ')||'전체'} <b>변경 ›</b></span></button>
    <button className="profile-row" onClick={()=>open('team',user.supportedTeam||'NONE')}><span>응원팀</span><span>{user.supportedTeamDisplayName||teams.find(t=>t.code===user.supportedTeam)?.displayName||'미선택'} <b>변경 ›</b></span></button>
    <button className="profile-row" onClick={()=>open('settings')}><span>설정</span><span>›</span></button>
    <button className="profile-row" onClick={()=>open('logout')}><span>로그아웃</span><span>›</span></button>
   </div>
   {notice&&<p role="status" className="inline-notice">{notice}</p>}
  </>}
 </div>
  {panel&&<Modal className={panel==='settings'?'settings-modal':panel==='delete'?'withdrawal-modal':panel==='team'?'profile-team-modal':''} title={{photo:'프로필 사진 변경',nickname:'닉네임 변경',level:'야구 지식 수준',team:'응원팀 선택',categories:'관심 카테고리',settings:'설정',password:'비밀번호 변경',delete:'정말 탈퇴하시겠어요?',logout:'로그아웃'}[panel]} onClose={()=>{if (!busy) { setPanel(''); fieldHint.clear() }}}>
   {panel==='photo'&&<div className="rookie-profile-editor">
    <label htmlFor="profile-photo">사진 선택</label>
    <input id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
           onChange={event=>void previewPhoto(event.target.files?.[0])}/>
    <div className="rookie-photo-preview">
     <ProfileAvatar team={user?.supportedTeam ?? null} large image={photoPreview ? {src: photoPreview, alt: '큰 프로필 사진 미리보기'} : null}/>
     <ProfileAvatar team={user?.supportedTeam ?? null} image={photoPreview ? {src: photoPreview, alt: '작은 프로필 사진 미리보기'} : null}/>
    </div>
    <div className="row">
     <button type="button" disabled={busy || !photoPreview} onClick={()=>{setProfilePhoto(photoPreview);setPanel('');setNotice('프로필 사진을 저장했어요.')}}>사진 적용</button>
     {progress.profilePhoto && <button type="button" className="secondary-button" disabled={busy}
                                       onClick={()=>{setProfilePhoto(undefined);setPanel('');setNotice('기본 프로필로 변경했어요.')}}>기본 프로필 사용</button>}
     <button type="button" className="secondary-button" disabled={busy} onClick={()=>setPanel('')}>취소</button>
    </div>
   </div>}
   {panel==='nickname'&&<form onSubmit={e=>{e.preventDefault();if(value.trim().length<2 || value.trim().length>8){setError('닉네임은 2~8자로 입력해주세요.');return}void save('nickname',value.trim(),false)}}><label>닉네임<input required minLength={2} maxLength={8} value={value} onChange={e=>setValue(e.target.value)}/></label><button disabled={busy}>저장</button></form>}
   {panel==='level'&&<><ResourceState {...levelOptions}/><div className="answer-options">{levelOptions.data?.map(l=><button key={l.code} className={'option '+(value===l.code?'selected':'')} onClick={()=>setValue(l.code)}>{l.displayName}</button>)}</div><button disabled={busy} onClick={()=>void save('learning-level',value as LearningLevel)}>저장</button></>}
   {panel==='team'&&<><ResourceState {...teamOptions}/><div className="team-grid">{teamOptions.data?.filter(t=>t.code&&t.code!=='NONE').map(t=><button key={t.code} className={'team-option '+(value===t.code?'selected':'')} aria-pressed={value===t.code} disabled={busy} onClick={()=>setValue(t.code||'NONE')}><TeamIdentity team={t.code} name={t.displayName}/></button>)}</div>{teamOptions.data?.some(t=>t.code==='NONE')&&<button className={'option '+(value==='NONE'?'selected':'')} aria-pressed={value==='NONE'} disabled={busy} onClick={()=>setValue('NONE')}>아직 없어요</button>}<button disabled={busy||!value} onClick={()=>void save('supported-team',value as SupportedTeam)}>저장</button></>}
   {panel==='categories'&&<><div className="chips">{categories.map(c=><button key={c} className={'chip '+(interest.includes(c)?'active':'')} aria-pressed={interest.includes(c)} onClick={()=>setInterest(interest.includes(c)?interest.filter(x=>x!==c):[...interest,c])}>{c}</button>)}</div><button onClick={()=>{setCategories(interest);setPanel('')}}>저장</button></>}
   {panel==='settings'&&<div className="settings-list">
    <button className={'setting-button '+(progress.reviewEnabled?'enabled':'')} role="switch" aria-checked={progress.reviewEnabled} onClick={()=>setReview(!progress.reviewEnabled)}>시청 후 룰 복습 <strong>{progress.reviewEnabled?'ON':'OFF'}</strong></button>
    <button className={'setting-button '+(progress.miniLookieHidden?'':'enabled')} role="switch" aria-checked={!progress.miniLookieHidden} onClick={()=>setMiniLookieHidden(!progress.miniLookieHidden)}>화면 아래 걷는 루키 <strong>{progress.miniLookieHidden?'OFF':'ON'}</strong></button>
    <button className={'setting-button '+(user?.gameNotificationEnabled?'enabled':'')} role="switch" aria-checked={user?.gameNotificationEnabled||false} disabled={busy} onClick={()=>void save('game-notification',!user?.gameNotificationEnabled,false)}>새 경기 알림 <strong>{user?.gameNotificationEnabled?'ON':'OFF'}</strong></button>
    <button className="setting-button" onClick={()=>open('password')}>비밀번호 변경</button>
    <button className="text-button withdrawal-link" onClick={()=>open('delete')}>회원 탈퇴</button>
   </div>}
   {panel==='password'&&<form noValidate data-form-hints="off" onSubmit={async event => {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    const currentPassword = String(fields.get('currentPassword') ?? '')
    if (!currentPassword.trim()) {
     setError('현재 비밀번호를 입력해 주세요.')
     return
    }
    const password = String(fields.get('password') ?? '')
    const message = validateNewPassword(password, String(fields.get('confirmation') ?? ''))
    if (message) {
     fieldHint.show(event.currentTarget, validatePassword(password) ? 'password' : 'confirmation', message)
     return
    }
    fieldHint.clear()
    setError('')
    setBusy(true)
    try {
     const { status } = await apiRequest<void>('/api/users/me/password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword: password }),
     })
     if (status !== 204) throw new Error('비밀번호 변경을 확인하지 못했어요.')
     setPanel('')
     setNotice('비밀번호를 변경했어요.')
    } catch (cause) {
     setError(getErrorMessage(cause))
    } finally {
     setBusy(false)
    }
   }} onInput={() => { setError(''); fieldHint.clear() }}>
    <label>현재 비밀번호<input name="currentPassword" type="password" required autoComplete="current-password"/></label>
    <label>새 비밀번호<input name="password" type="password" required autoComplete="new-password"/></label>
    <label>새 비밀번호 확인<input name="confirmation" type="password" required autoComplete="new-password"/></label>
    <button type="submit" disabled={busy}>비밀번호 변경하기</button>
   </form>}
   {panel==='delete'&&<><p className="withdrawal-copy">탈퇴하면 계정과 학습 기록이 삭제돼요.<br/>삭제된 정보는 복구할 수 없어요.</p><div className="withdrawal-actions"><button className="secondary-button" disabled={busy} onClick={()=>setPanel('')}>취소</button><button className="withdrawal-confirm" disabled={busy} onClick={()=>void withdraw()}>{busy?'처리 중…':'탈퇴하기'}</button></div></>}
   {panel==='logout'&&<><p>로그아웃할까요? 저장된 학습 기록은 유지돼요.</p><div className="row"><button onClick={signOutToSplash}>로그아웃</button><button className="secondary-button" onClick={()=>setPanel('')}>취소</button></div></>}
   {fieldHint.hint && <CredentialHint {...fieldHint.hint} />}
   {error&&<p role="alert" className="login-error">{error}</p>}
  </Modal>}
 </main>
}