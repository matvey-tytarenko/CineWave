import{createContext,useContext,useEffect,useState}from'react';
import{createUserWithEmailAndPassword,getRedirectResult,onAuthStateChanged,sendEmailVerification,sendPasswordResetEmail,signInWithEmailAndPassword,signInWithRedirect,signOut,updateProfile}from'firebase/auth';
import{auth,firebaseConfigured,googleProvider}from'../firebase/client';
const Context=createContext(null);
export function AuthProvider({children}){
 const[user,setUser]=useState(null),[loading,setLoading]=useState(Boolean(auth)),[googleError,setGoogleError]=useState(null);
 useEffect(()=>{if(!auth){setLoading(false);return}const unsubscribe=onAuthStateChanged(auth,u=>{setUser(u);setLoading(false)});getRedirectResult(auth).catch(error=>{setGoogleError(error);setLoading(false)});return unsubscribe},[]);
 const ensureAuth=()=>{if(!auth)throw new Error('Добавьте Firebase API key, Auth domain и App ID в .env.');return auth};
 const signIn=()=>{setGoogleError(null);return signInWithRedirect(ensureAuth(),googleProvider)};
 const signInWithEmail=(email,password)=>signInWithEmailAndPassword(ensureAuth(),email,password);
 const register=async(email,password,name)=>{const credential=await createUserWithEmailAndPassword(ensureAuth(),email,password);if(name.trim())await updateProfile(credential.user,{displayName:name.trim()});await sendEmailVerification(credential.user);return credential};
 const resetPassword=email=>sendPasswordResetEmail(ensureAuth(),email);
 const logout=()=>auth?signOut(auth):Promise.resolve();
 return <Context.Provider value={{user,loading,signIn,signInWithEmail,register,resetPassword,logout,configured:firebaseConfigured,googleError}}>{children}</Context.Provider>;
}
export const useAuth=()=>useContext(Context);
