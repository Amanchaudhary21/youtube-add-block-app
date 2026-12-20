// Firebase settings for "Sign in with Google" and syncing between devices.
// These values are public by design (every Firebase web app ships them to the
// browser); the Firestore rules in /firestore.rules keep each user's data private.
// VITE_FIREBASE_* variables at build time override them (for a different Firebase project).
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyCfmcvYvk8jvGhkXQzbOUgx_fmdkKX8pZU',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'ad-block-app-2f25b.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'ad-block-app-2f25b',
  appId: env.VITE_FIREBASE_APP_ID || '1:376085335954:web:d521fcbc01d93591337b4b'
};

export const firebaseReady = Object.values(firebaseConfig).every(Boolean);
