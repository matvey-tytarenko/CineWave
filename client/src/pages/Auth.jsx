import{useEffect,useState}from'react';
import{Link,useNavigate,useSearchParams}from'react-router-dom';
import{ArrowLeft,CheckCircle2,Mail,ShieldCheck}from'lucide-react';
import{useAuth}from'../context/AuthContext';
import'../styles/auth.scss';

const messages={
 'auth/email-already-in-use':'Этот email уже зарегистрирован. Войдите в аккаунт.',
 'auth/invalid-email':'Проверьте правильность email.',
 'auth/invalid-credential':'Неверный email или пароль.',
 'auth/weak-password':'Пароль должен содержать не менее 6 символов.',
 'auth/too-many-requests':'Слишком много попыток. Попробуйте позже.',
 'auth/network-request-failed':'Нет соединения. Проверьте интернет и повторите попытку.',
 'auth/user-not-found':'Аккаунт с таким email не найден.',
 'auth/wrong-password':'Неверный email или пароль.',
 'auth/popup-blocked':'Браузер заблокировал окно входа. Попробуйте снова или разрешите переадресацию Google.',
 'auth/unauthorized-domain':'Домен сайта не разрешён в настройках Firebase Authentication.',
 'auth/operation-not-allowed':'В Firebase Console не включён вход через Google.'
};
export default function Auth(){
 const{user,configured,signIn,signInWithEmail,register,resetPassword,googleError}=useAuth();
 const navigate=useNavigate();const[searchParams]=useSearchParams();const requested=searchParams.get('returnTo');const destination=requested?.startsWith('/')&&!requested.startsWith('//')&&requested!=='/auth'?requested:'/';
 const[mode,setMode]=useState('login'),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{if(user&&mode!=='register')navigate(destination,{replace:true})},[user,mode,navigate,destination]);
 useEffect(()=>{if(googleError)setError(messages[googleError.code]||googleError.message||'Не удалось войти через Google. Попробуйте ещё раз.')},[googleError]);
 const run=async action=>{setBusy(true);setError('');setNotice('');try{await action()}catch(e){setError(messages[e.code]||e.message||'Не удалось выполнить запрос. Попробуйте ещё раз.')}finally{setBusy(false)}};
 const submit=e=>{e.preventDefault();if(mode==='register'){run(async()=>{await register(email,password,name);setNotice('Аккаунт создан. Подтвердите адрес по ссылке из письма, чтобы получить доступ администратора.')});return}run(()=>signInWithEmail(email,password))};
 const reset=()=>{if(!email.trim()){setError('Сначала укажите email.');return}run(async()=>{await resetPassword(email);setNotice('Ссылка для сброса пароля отправлена на email.')})};
 return <main className="auth-page"><Link className="auth-back" to="/"><ArrowLeft size={16}/> На главную</Link><section className="auth-card"><div className="auth-brand">Cine<span>Wave</span><i>✦</i></div><div className="auth-kicker"><ShieldCheck size={14}/> ВАШ КИНОМИР</div><h1>{mode==='register'?'Создать аккаунт':'С возвращением'}</h1><p className="auth-intro">{mode==='register'?'Сохраните любимые истории и продолжайте знакомство с CineWave.':'Войдите в CineWave и продолжайте открывать новые истории.'}</p>
 <button className="google-auth" type="button" disabled={!configured||busy} onClick={()=>run(signIn)}><span className="google-g">G</span> Продолжить с Google</button>
 <div className="auth-divider"><span/> или по email <span/></div>
 {!configured&&<div className="auth-config-note">Для подключения добавьте Firebase API key, Auth domain и App ID в файл <code>.env</code>.</div>}
 <form onSubmit={submit}>
 {mode==='register'&&<label>Имя<input autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Как к вам обращаться" maxLength={80}/></label>}
 <label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
 <label>Пароль<input type="password" autoComplete={mode==='register'?'new-password':'current-password'} required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Не менее 6 символов"/></label>
 {error&&<div role="alert" className="auth-message auth-error">{error}</div>}{notice&&<div role="status" className="auth-message auth-success"><CheckCircle2 size={16}/>{notice}</div>}
 <button className="primary-button auth-submit" type="submit" disabled={!configured||busy}>{busy?'Подождите…':mode==='register'?'Создать аккаунт':'Войти'}</button>
 </form>
 {mode==='login'&&<button className="forgot-password" type="button" disabled={!configured||busy} onClick={reset}><Mail size={14}/> Забыли пароль?</button>}
 <p className="auth-switch">{mode==='register'?'Уже есть аккаунт?':'Впервые на CineWave?'} <button type="button" onClick={()=>{setMode(mode==='register'?'login':'register');setError('');setNotice('')}}>{mode==='register'?'Войти':'Создать аккаунт'}</button></p>
 <p className="auth-terms">Продолжая, вы соглашаетесь с правилами использования CineWave.</p>
 </section></main>
}
