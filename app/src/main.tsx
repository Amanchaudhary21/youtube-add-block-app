import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { videoFromText } from './clipboard';
import './styles.css';

// Shared from the YouTube app (Share -> Ad Block App) or sent by the browser extension:
// ?text=...&url=... arrives on the start page. Turn it into the player page.
const q = new URLSearchParams(location.search);
const shared = [q.get('url'), q.get('text'), q.get('title')].map(videoFromText).find(Boolean);
if (q.has('url') || q.has('text') || q.has('title')) {
  history.replaceState(null, '', location.pathname + (shared ? `#/watch?v=${shared}` : location.hash));
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* install-as-app just won't be offered */ });
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><HashRouter><App /></HashRouter></React.StrictMode>);
