import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "laww-aecab.firebaseapp.com",
  projectId: "laww-aecab",
  storageBucket: "laww-aecab.firebasestorage.app",
  messagingSenderId: "53635916170",
  appId: "1:53635916170:web:fbffa19b358fc6cd40e873"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
