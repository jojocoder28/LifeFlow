// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'studio-4803035115-4fc90',
  appId: '1:358456756320:web:34ad053b499335fdaadb05',
  apiKey: 'AIzaSyB4VN-HciATGH-Y_uF4ym3l9TMFAy-GFe4',
  authDomain: 'studio-4803035115-4fc90.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '358456756320',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
