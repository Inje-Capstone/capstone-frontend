import { useCredentialHint } from '../auth/useCredentialHint'
import CredentialHint from '../components/CredentialHint'
import { validateEmail, validateNewPassword, validatePassword } from '../auth/validateCredentials'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link,Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { signUp } from '../api/authApi'
import { getErrorMessage } from '../api/apiClient'
import SessionStatus from '../auth/SessionStatus'
import './LoginPage.css'
export default function SignupPage() {
 const {state,signIn}=useAuth()
 const [values,setValues]=useState({email:'',password:'',confirm:'',nickname:''})
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[created,setCreated]=useState(false)
 const fieldHint = useCredentialHint()
 if(state.status==='checking'||state.status==='error')return <SessionStatus/>
 if(state.status==='authenticated')return <Navigate to={state.onboarding.onboardingCompleted?'/':'/onboarding'} replace/>
 async function submit(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();if(busy)return;setError('')
  const nickname=values.nickname.trim()
  fieldHint.clear()
  const emailError = validateEmail(values.email)
  const passwordError = validateNewPassword(values.password, values.confirm)
  const validation = emailError || passwordError
    || (!nickname ? '닉네임을 입력해 주세요.' : '')
    || (nickname.length < 2 || nickname.length > 8 ? '닉네임은 2~8자로 입력해주세요.' : '')
  if (validation) {
   fieldHint.show(event.currentTarget, emailError ? 'email' : validatePassword(values.password) ? 'password' : passwordError ? 'confirm' : 'nickname', validation)
   return
  }
  setBusy(true)
  try{
   if(!created){await signUp({email:values.email.trim(),password:values.password,nickname});setCreated(true)}
   await signIn({email:values.email.trim(),password:values.password})
  }catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}
 }
 return <main className="login-page signup-page"><section className="login-panel">
  <Link className="auth-back" to="/login" aria-label="로그인으로 돌아가기">←</Link>
  <header className="login-heading"><h1 className="wordmark">L<span>OO</span>KIE</h1></header>
  {created&&<p className="inline-notice">가입이 완료됐어요. 로그인만 다시 시도해주세요.</p>}
  <form className="login-form" noValidate data-form-hints="off" onInput={fieldHint.clear} onSubmit={submit}>
   {([['email','이메일','email'],['password','비밀번호 (8~20자)','password'],['confirm','비밀번호 확인','password'],['nickname','닉네임 (2~8자)','text']] as const).map(([key,label,type])=><label key={key} className="form-label"><span className="sr-only">{label}</span><input name={key} type={type} required placeholder={label} aria-label={label}
    autoComplete={type==='password'?'new-password':key==='email'?'email':'nickname'} minLength={type==='password'?8:key==='nickname'?2:undefined} maxLength={key==='email'?254:key==='nickname'?8:20}
    disabled={busy||created} value={values[key]} onChange={e => { setValues({...values,[key]:e.target.value}); setError('') }}/></label>)}
   {error&&<p role="alert" className="login-error"><span className="hint-warning" aria-hidden="true">!</span> {error}</p>}
   <button className="login-submit" disabled={busy}>{busy?'처리 중…':created?'로그인 다시 시도':'가입하기'}</button>
  </form>
 {fieldHint.hint && <CredentialHint {...fieldHint.hint} />}
  <p className="auth-return-label">이미 계정이 있어요</p>
  <Link className="center-link auth-return" to="/login">로그인</Link>
 </section></main>
}

