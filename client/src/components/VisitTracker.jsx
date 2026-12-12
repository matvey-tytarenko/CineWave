import{useEffect}from'react';
import{useLocation}from'react-router-dom';
import{addDoc,collection,serverTimestamp}from'firebase/firestore';
import{db}from'../firebase/client';

export default function VisitTracker(){
 const{pathname}=useLocation();
 useEffect(()=>{if(!db)return;addDoc(collection(db,'siteVisits'),{path:pathname,createdAt:serverTimestamp()}).catch(()=>{})},[pathname]);
 return null;
}
