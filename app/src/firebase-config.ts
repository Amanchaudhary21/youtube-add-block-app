// Firebase settings for "Sign in with Google" and syncing between devices.
// These values are public by design (every Firebase web app ships them to the
// browser); the Firestore rules in /firestore.rules keep each user's data private.
// Fill them from Firebase console -> Project settings -> Your apps -> Web app -> SDK setup,
// or set the VITE_FIREBASE_* variables at build time.
const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? ''
};

export const firebaseReady = Object.values(firebaseConfig).every(Boolean);
