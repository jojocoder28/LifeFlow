// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore, memoryLocalCache } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB4VN-HciATGH-Y_uF4ym3l9TMFAy-GFe4",
  authDomain: "studio-4803035115-4fc90.firebaseapp.com",
  projectId: "studio-4803035115-4fc90",
  storageBucket: "studio-4803035115-4fc90.firebasestorage.app",
  messagingSenderId: "358456756320",
  appId: "1:358456756320:web:34ad053b499335fdaadb05"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// To avoid "client is offline" errors during server-side rendering,
// we initialize Firestore with memory-only cache, as file-system-based
// persistence is not available in server environments.
const db = typeof window === 'undefined' 
  ? initializeFirestore(app, { localCache: memoryLocalCache() })
  : getFirestore(app);


export { app, db, auth };
