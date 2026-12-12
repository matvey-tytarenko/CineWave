import{createContext,useContext,useEffect,useState}from'react';
import{createUserWithEmailAndPassword,onAuthStateChanged,sendEmailVerification,sendPasswordResetEmail,signInWithEmailAndPassword,signInWithPopup,signOut,updateProfile}from'firebase/auth';
import{auth,firebaseConfigured,googleProvider}from'../firebase/client';
const Context=createContext(null);
export function AuthProvider({children}){
 const[user,setUser]=useState(null),[loading,setLoading]=useState(Boolean(auth));
 useEffect(()=>auth?onAuthStateChanged(auth,u=>{setUser(u);setLoading(false)}):setLoading(false),[]);
 const ensureAuth=()=>{if(!auth)throw new Error('Добавьте Firebase API key, Auth domain и App ID в .env.');return auth};
 const signIn=()=>signInWithPopup(ensureAuth(),googleProvider);
 const signInWithEmail=(email,password)=>signInWithEmailAndPassword(ensureAuth(),email,password);
 const register=async(email,password,name)=>{const credential=await createUserWithEmailAndPassword(ensureAuth(),email,password);if(name.trim())await updateProfile(credential.user,{displayName:name.trim()});await sendEmailVerification(credential.user);return credential};
 const resetPassword=email=>sendPasswordResetEmail(ensureAuth(),email);
 const logout=()=>auth?signOut(auth):Promise.resolve();
 return <Context.Provider value={{user,loading,signIn,signInWithEmail,register,resetPassword,logout,configured:firebaseConfigured}}>{children}</Context.Provider>;
}
export const useAuth=()=>useContext(Context);
