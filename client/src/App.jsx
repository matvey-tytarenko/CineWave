import{BrowserRouter,Routes,Route}from'react-router-dom';
import Header from'./components/Header';
import VisitTracker from'./components/VisitTracker';
import ProblemReport from'./components/ProblemReport';
import AdminRoute from'./components/AdminRoute';
import Home from'./pages/Home';
import SearchPage from'./pages/Search';
import Details from'./pages/Details';
import Person from'./pages/Person';
import Watch from'./pages/Watch';
import Auth from'./pages/Auth';
import Admin from'./pages/Admin';
import{Browse,MyList,Profile}from'./pages/Utility';
import{AuthProvider}from'./context/AuthContext';
function Footer(){return <footer className="footer"><a className="wordmark" href="/">Cine<span>Wave</span><i>✦</i></a><span>Stories worth staying in for.</span><span>© {new Date().getFullYear()} CINEWAVE</span></footer>}
export default function App(){return <BrowserRouter><AuthProvider><VisitTracker/><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/auth" element={<Auth/>}/><Route path="/search" element={<SearchPage/>}/><Route path="/movie/:id" element={<Details type="movie"/>}/><Route path="/tv/:id" element={<Details type="tv"/>}/><Route path="/person/:id" element={<Person/>}/><Route path="/watch/:type/:id" element={<Watch/>}/><Route path="/movies" element={<Browse type="movie"/>}/><Route path="/tv" element={<Browse type="tv"/>}/><Route path="/my-list" element={<MyList/>}/><Route path="/profile" element={<Profile/>}/><Route path="/admin" element={<AdminRoute><Admin/></AdminRoute>}/><Route path="*" element={<Home/>}/></Routes><ProblemReport/><Footer/></AuthProvider></BrowserRouter>}
