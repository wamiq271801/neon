
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAcYo1p8aPX9Rcrzv_hg0xpw1u5h5uAC0I",
  authDomain: "neonspark-ai.firebaseapp.com",
  projectId: "neonspark-ai",
  storageBucket: "neonspark-ai.firebasestorage.app",
  messagingSenderId: "435849031833",
  appId: "1:435849031833:web:3484e82ec6f99a577f0808",
  measurementId: "G-TR46C2CNZK"
};

// Initialize Firebase only if no apps exist
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);

// Configure providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');

export const githubProvider = new GithubAuthProvider();
githubProvider.addScope('user:email');

// Configure auth settings for production
auth.useDeviceLanguage();

// Only connect to emulators in development
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    try {
      // Check if already connected to avoid re-connection errors
      const authUrl = (auth as any)._config?.emulator?.url;
      if (!authUrl) {
        connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      }
      
      // Connect Firestore emulator if not already connected
      const firestoreSettings = (db as any)._delegate?._databaseId;
      if (!firestoreSettings || !firestoreSettings.host.includes('localhost')) {
        connectFirestoreEmulator(db, 'localhost', 8080);
      }
    } catch (error) {
      // Emulators might already be connected, ignore errors
      console.log('Firebase emulators connection info:', error);
    }
  }
}

export default app;
