import type { Unsubscribe } from 'firebase/firestore';
import type { Data } from './backup';
import { DataSchema } from './backup';
import { getData, replaceData, setSaveListener } from './backend';
import { firebaseConfig, firebaseReady } from './firebase-config';
import { mergeData } from './merge';
import { useCloud, useUI } from './store';

// Sign in with Google and keep history, favorites and playlists the same on every
// device signed in with that account. The library is one Firestore document per
// user: users/{uid}. Only browser storage syncs (not the local MySQL mode).

// VITE_NO_LOGIN=1 turns sign-in off (for trying the app locally without a Google account)
export const syncAvailable = firebaseReady && import.meta.env.MODE !== 'mysql' && import.meta.env.VITE_NO_LOGIN !== '1';

const DEVICE_KEY = 'ytadblock:device';
const deviceId = (() => {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(DEVICE_KEY, id); }
  return id;
})();

type Fb = {
  auth: typeof import('firebase/auth'); fs: typeof import('firebase/firestore');
  authInst: import('firebase/auth').Auth; db: import('firebase/firestore').Firestore;
};
let fbPromise: Promise<Fb> | null = null;
function firebase(): Promise<Fb> {
  fbPromise ??= (async () => {
    const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
    const app = initializeApp(firebaseConfig);
    return { auth, fs, authInst: auth.getAuth(app), db: fs.getFirestore(app) };
  })();
  return fbPromise;
}

// what goes to the cloud: everything except this device's API key and error log
function cloudCopy(d: Data): string {
  const { youtube_api_key: _k, ...settings } = d.settings;
  return JSON.stringify({ ...d, settings, logs: [] });
}
function parseCloud(raw: unknown): Data | null {
  if (typeof raw !== 'string') return null;
  try { const r = DataSchema.safeParse(JSON.parse(raw)); return r.success ? (r.data as Data) : null; } catch { return null; }
}

let unsubDoc: Unsubscribe | null = null;
let lastSent = '';
let timer: number | undefined;
let uid: string | null = null;

async function push(now = false) {
  window.clearTimeout(timer);
  const send = async () => {
    if (!uid) return;
    const body = cloudCopy(getData());
    if (body === lastSent) return;
    const { fs, db } = await firebase();
    useCloud.setState({ sync: 'syncing' });
    try {
      await fs.setDoc(fs.doc(db, 'users', uid), { data: body, device: deviceId, updatedAt: fs.serverTimestamp() });
      lastSent = body;
      useCloud.setState({ sync: 'synced' });
    } catch (e) {
      useCloud.setState({ sync: 'error' });
      useUI.getState().show('Could not sync: ' + (e as Error).message, 'err');
    }
  };
  if (now) await send(); else timer = window.setTimeout(() => void send(), 1200);
}

async function start(userId: string) {
  const { fs, db } = await firebase();
  uid = userId;
  useCloud.setState({ sync: 'syncing' });
  const ref = fs.doc(db, 'users', userId);
  // first sign-in on this device: combine what is here with what is in the cloud
  const snap = await fs.getDoc(ref);
  const cloud = snap.exists() ? parseCloud(snap.data().data) : null;
  if (cloud) {
    replaceData(mergeData(getData(), cloud));
    useCloud.setState(s => ({ dataVersion: s.dataVersion + 1 }));
  }
  await push(true);
  setSaveListener(() => void push());
  // afterwards: changes made on another device arrive here
  unsubDoc = fs.onSnapshot(ref, s => {
    if (s.metadata.hasPendingWrites || !s.exists()) return;
    const v = s.data();
    if (v.device === deviceId || v.data === lastSent) return;
    const next = parseCloud(v.data);
    if (!next) return;
    lastSent = v.data;
    replaceData(next);
    useCloud.setState(st => ({ dataVersion: st.dataVersion + 1, sync: 'synced' }));
  }, () => useCloud.setState({ sync: 'error' }));
}

function stop() {
  unsubDoc?.(); unsubDoc = null; uid = null; lastSent = '';
  window.clearTimeout(timer);
  setSaveListener(null);
}

let started = false;
export async function initSync() {
  if (!syncAvailable || started) return;
  started = true; // React StrictMode runs effects twice in development
  let fb: Fb;
  try { fb = await firebase(); }
  catch { useCloud.setState({ authReady: true }); useUI.getState().show('Could not reach Google sign-in. Check your internet.', 'err'); return; }
  const { auth, authInst } = fb;
  auth.onAuthStateChanged(authInst, user => {
    stop();
    if (!user) { useCloud.setState({ account: null, sync: 'off', authReady: true }); return; }
    useCloud.setState({ account: { name: user.displayName, email: user.email, photo: user.photoURL }, authReady: true });
    start(user.uid).catch(e => {
      useCloud.setState({ sync: 'error' });
      useUI.getState().show('Could not load your synced library: ' + (e as Error).message, 'err');
    });
  });
}

export async function signIn() {
  const { auth, authInst } = await firebase();
  const provider = new auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  useCloud.setState({ sync: 'signing-in' });
  try {
    await auth.signInWithPopup(authInst, provider);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await auth.signInWithRedirect(authInst, provider); return; // phones that block pop-ups
    }
    useCloud.setState({ sync: 'off' });
    if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request')
      useUI.getState().show('Sign-in failed: ' + (e as Error).message, 'err');
  }
}

export async function signOutUser() {
  await push(true).catch(() => {}); // send any last change before leaving
  const { auth, authInst } = await firebase();
  await auth.signOut(authInst);
  useUI.getState().show('Signed out. This device keeps its own copy.');
}
