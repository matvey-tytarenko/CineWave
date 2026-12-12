import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID||'cinewave-f0b60',appId:import.meta.env.VITE_FIREBASE_APP_ID,databaseURL:import.meta.env.VITE_FIREBASE_DATABASE_URL||'https://cinewave-f0b60-default-rtdb.firebaseio.com'};
export const firebaseConfigured=Object.values(config).every(Boolean);
const app=firebaseConfigured?(getApps()[0]||initializeApp(config)):null;
export const auth=app?getAuth(app):null; export const db=app?getFirestore(app):null; export const realtimeDb=app?getDatabase(app):null;
export const googleProvider=new GoogleAuthProvider(); googleProvider.setCustomParameters({prompt:'select_account'});
