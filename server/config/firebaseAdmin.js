import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { config } from './env.js';

export function getAdminApp() {
  if (!config.firebaseProjectId || !config.firebaseClientEmail || !config.firebasePrivateKey) return null;
  return getApps()[0] || initializeApp({ credential: cert({ projectId: config.firebaseProjectId, clientEmail: config.firebaseClientEmail, privateKey: config.firebasePrivateKey }) });
}
export function getAdminAuth() { const app = getAdminApp(); return app ? getAuth(app) : null; }
export function getAdminFirestore() { const app = getAdminApp(); return app ? getFirestore(app) : null; }
