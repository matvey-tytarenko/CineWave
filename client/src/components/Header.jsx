import{Link,NavLink,useNavigate}from'react-router-dom';
import{Search,UserRound,LogOut,Menu,X}from'lucide-react';
import{useState}from'react';
import{useAuth}from'../context/AuthContext';
import{isAdminUser}from'../utils/admin';
export default function Header(){
 const[q,setQ]=useState(''),[open,setOpen]=useState(false);const{user,logout}=useAuth();const navigate=useNavigate();
 const submit=e=>{e.preventDefault();if(q.trim())navigate(`/search?q=${encodeURIComponent(q.trim())}`);setOpen(false)};
 return <header className="topbar"><Link className="wordmark" to="/">Cine<span>Wave</span><i>✦</i></Link><button className="mobile-toggle icon-button" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button><nav className={open?'nav-links is-open':'nav-links'}><NavLink to="/" end>Home</NavLink><NavLink to="/movies">Movies</NavLink><NavLink to="/tv">TV Series</NavLink><a href="/#genres">Genres</a><NavLink to="/my-list">My List</NavLink>{isAdminUser(user)&&<NavLink to="/admin">Админ</NavLink>}</nav><form className="nav-search" onSubmit={submit}><Search size={17}/><input aria-label="Search movies and series" value={q} onChange={e=>setQ(e.target.value)} placeholder="Titles, people, genres..."/><kbd>↵</kbd></form><div className="profile-area">{user?<><button className="avatar-button" title={user.displayName||'Profile'} onClick={()=>navigate('/profile')}>{user.photoURL?<img src={user.photoURL} alt=""/>:<UserRound/>}</button><button className="icon-button logout" onClick={logout} title="Sign out"><LogOut size={17}/></button></>:<Link className="signin-button" to="/auth"><UserRound size={16}/> <span>Войти</span></Link>}</div></header>
}
