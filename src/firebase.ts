import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyADTSwlJRBWDRbO8e9vLguKVx5Ug1TzQFY',
  authDomain: 'my-journey-e81a7.firebaseapp.com',
  projectId: 'my-journey-e81a7',
  storageBucket: 'my-journey-e81a7.firebasestorage.app',
  messagingSenderId: '766079282747',
  appId: '1:766079282747:web:1b3284cceb63cf535ab61e',
  measurementId: 'G-KWTK631GLE',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logOut = () => signOut(auth);
